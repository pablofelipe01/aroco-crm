import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { agruparActaPorTemas, extractActaTasks, type ActaContent } from "@/lib/ai/actas";
import { hasGmailEnv, listActaMessageIds, fetchEmail } from "@/lib/gmail";
import { serverEnv } from "@/lib/env";
import { emparejarNombre, type Candidato } from "@/lib/actas/nombres";
import { detectarParecidas } from "@/lib/tareas/parecidas";
import { prepararReunion } from "@/lib/actas/preparar";
import { conNota, miembrosPresentes, reasignarAusentes, type Asistente } from "@/lib/actas/ausentes";

export interface IngestSummary {
  configured: boolean;
  processed: { emailId: string; title: string; meetingId: string; tasks: number }[];
  skipped: number;
  errors: { emailId?: string; error: string }[];
}

/** Máximo de correos nuevos a procesar por corrida (la IA tarda por acta). */
const BATCH = 3;

/** Asuntos de prueba/ensayo del notetaker que NO deben volverse actas. */
const TEST_RE = /\b(prueba|ensayo|test)\b/i;

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

/** Limpia el asunto "📋 Notas de reunión: Título" → "Título". */
function titleFromSubject(subject: string): string {
  const t = subject
    .replace(/^\s*(📋\s*)?notas?\s+de\s+reuni[oó]n\s*[:\-–]?\s*/i, "")
    .trim();
  return t || subject.trim() || "Acta de reunión";
}

/**
 * Lee el buzón de Renata, toma las "Notas de reunión" que aún no se han
 * procesado, extrae las tareas con la IA existente y crea el acta + las tareas
 * (distribución). Idempotente: deduplica por meetings.source_email_id.
 */
export async function ingestActasFromGmail(): Promise<IngestSummary> {
  const summary: IngestSummary = {
    configured: hasGmailEnv(),
    processed: [],
    skipped: 0,
    errors: [],
  };
  if (!summary.configured) {
    summary.errors.push({
      error:
        "Gmail no configurado. Faltan GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET / GMAIL_REFRESH_TOKEN.",
    });
    return summary;
  }

  const db = createAdminClient();

  let ids: string[];
  try {
    ids = await listActaMessageIds(serverEnv.ACTAS_EMAIL_QUERY);
  } catch (e) {
    summary.errors.push({ error: e instanceof Error ? e.message : String(e) });
    return summary;
  }
  if (ids.length === 0) return summary;

  // ¿Cuáles ya se procesaron?
  const { data: existing } = await db
    .from("meetings")
    .select("source_email_id")
    .in("source_email_id", ids);
  const done = new Set((existing ?? []).map((r) => r.source_email_id));

  const { data: team } = await db
    .from("team_members")
    .select("id, name, profile_id, manager_id")
    .eq("active", true);
  const members = team ?? [];

  const fresh = ids.filter((id) => !done.has(id)).slice(0, BATCH);

  for (const emailId of fresh) {
    try {
      const email = await fetchEmail(emailId);
      if (!/notas?\s+de\s+reuni/i.test(email.subject) || TEST_RE.test(email.subject)) {
        summary.skipped++;
        continue;
      }

      const content: ActaContent = email.pdf
        ? { kind: "pdf", base64: email.pdf.base64 }
        : { kind: "text", text: email.bodyText };
      if (content.kind === "text" && content.text.trim().length < 20) {
        summary.skipped++;
        continue;
      }

      const title = titleFromSubject(email.subject);

      // Crea el acta (source_email_id dedup — unique parcial).
      //
      // El cuerpo del correo se guarda SIEMPRE que tenga sustancia, también
      // cuando viene PDF: antes se dejaba en null y, si algo fallaba con el
      // adjunto, el acta quedaba sin nada que leer.
      const cuerpo = email.bodyText.trim();
      const { data: meeting, error: meErr } = await db
        .from("meetings")
        .insert({
          title,
          meeting_date: email.date,
          notes: cuerpo.length >= 20 ? cuerpo.slice(0, 20000) : null,
          file_name: email.pdf?.filename ?? null,
          source_email_id: emailId,
        })
        .select("id")
        .single();
      if (meErr) {
        if (meErr.code === "23505") {
          summary.skipped++;
          continue;
        }
        throw new Error(meErr.message);
      }

      // Guarda el PDF adjunto. Sin esto el acta quedaba con `file_name` pero
      // sin archivo: ni el texto ni el documento estaban disponibles, y el
      // único sitio donde existía el acta era el correo.
      //
      // Va después de crear el acta para no dejar archivos huérfanos cuando el
      // correo ya se había procesado. La ruta lleva el id del mensaje, así que
      // reprocesarlo sobrescribe en vez de acumular copias.
      if (email.pdf) {
        try {
          const safe = email.pdf.filename.replace(/[^\w.\-]+/g, "_").slice(-80);
          const path = `gmail/${emailId}-${safe}`;
          const { error: upErr } = await db.storage
            .from("actas")
            .upload(path, Buffer.from(email.pdf.base64, "base64"), {
              contentType: "application/pdf",
              upsert: true,
            });
          if (upErr) throw new Error(upErr.message);
          const { error: pathErr } = await db
            .from("meetings")
            .update({ file_path: path })
            .eq("id", meeting.id);
          if (pathErr) throw new Error(pathErr.message);
        } catch (e) {
          // Que no se pueda guardar el PDF no debe tumbar el acta ni sus
          // tareas; queda registrado y el acta conserva el cuerpo del correo.
          const msg = e instanceof Error ? e.message : String(e);
          summary.errors.push({ emailId, error: `No se pudo guardar el PDF: ${msg}` });
          console.error("[actas] PDF", emailId, msg);
        }
      }

      // Extrae tareas e invitados.
      const { tasks: extracted, attendees } = await extractActaTasks(
        content,
        members.map((m) => m.name),
      );

      // Quienes estuvieron: deciden a quién se le puede dejar una tarea.
      let asistentes: Asistente[] = [];

      // Invitados: se resuelven contra los perfiles por correo y contra el
      // equipo por nombre. Alimentan quién puede leer el acta si alguien la
      // marca como restringida.
      if (attendees.length > 0) {
        const { data: profiles } = await db.from("profiles").select("id, email, full_name");
        // El notetaker escribe el nombre completo y la cuenta suele tener el
        // corto; el equipo guarda a veces el otro, así que cuentan los dos.
        const candidatos: Candidato[] = [
          ...(profiles ?? []).map((p) => ({ profileId: p.id, nombre: p.full_name })),
          ...members.flatMap((m) => (m.profile_id ? [{ profileId: m.profile_id, nombre: m.name }] : [])),
        ];
        const rows = attendees.map((raw) => {
          const isEmail = raw.includes("@");
          const value = raw.trim();
          const byEmail = isEmail
            ? (profiles ?? []).find((p) => p.email.toLowerCase() === value.toLowerCase())
            : undefined;
          const profileId = !isEmail ? emparejarNombre(value, candidatos) : null;
          const byName = (profiles ?? []).find((p) => p.id === profileId);
          const profile = byEmail ?? byName;
          return {
            meeting_id: meeting.id,
            profile_id: profile?.id ?? null,
            email: isEmail ? value.toLowerCase() : (profile?.email ?? null),
            name: isEmail ? (profile?.full_name ?? null) : value,
          };
        });
        // El acta acaba de crearse, así que no hay filas previas; basta con
        // quitar los repetidos del propio acta antes de insertar.
        const seen = new Set<string>();
        const unique = rows.filter((r) => {
          const key = (r.email ?? r.profile_id ?? r.name ?? "").toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        asistentes = unique;
        if (unique.length > 0) {
          const { error: atErr } = await db.from("meeting_attendees").insert(unique);
          // Un fallo aquí no debe tumbar la ingesta del acta completa.
          if (atErr) console.error("[actas] invitados:", atErr.message);
        }
      }
      // Quien no estuvo en la reunión no recibe tareas: pasan a su jefe de
      // sección con una nota para que se las mencione (ver ausentes.ts).
      const presentes = miembrosPresentes(asistentes, members);

      // Cada tarea puede quedar en manos de varias personas. Se resuelven
      // contra el catálogo del equipo; los nombres que no coincidan se guardan
      // como texto en `person_name` para no perderlos.
      const prepared = extracted.map((t) => {
        const matched: string[] = [];
        const unmatched: string[] = [];
        for (const raw of t.assignees) {
          const a = norm(raw);
          const m = members.find((x) => {
            const n = norm(x.name);
            return n === a || n.includes(a) || a.includes(n);
          });
          if (m) {
            if (!matched.includes(m.id)) matched.push(m.id);
          } else {
            unmatched.push(raw);
          }
        }
        const { assignees, remitidas } = reasignarAusentes(matched, presentes, members);
        return {
          row: {
            name: t.name,
            description: conNota(t.description, remitidas),
            due_date: t.due_date || null,
            // person_id / person_name los deriva el trigger a partir de los
            // responsables; aquí solo se deja el texto suelto cuando nadie
            // coincidió con el equipo.
            person_name: matched.length === 0 ? (unmatched[0] ?? null) : null,
            status: "pending" as const,
            source: "Acta (email)",
            meeting_id: meeting.id,
          },
          assignees,
        };
      });

      let idsTareas: string[] = [];

      if (prepared.length > 0) {
        const { data: inserted, error: tErr } = await db
          .from("tasks")
          .insert(prepared.map((p) => p.row))
          .select("id");
        if (tErr) throw new Error(tErr.message);
        idsTareas = (inserted ?? []).map((t) => t.id);

        // `insert` conserva el orden de entrada, así que los ids casan 1:1.
        const links = (inserted ?? []).flatMap((task, i) =>
          (prepared[i]?.assignees ?? []).map((team_member_id) => ({
            task_id: task.id,
            team_member_id,
          })),
        );
        if (links.length > 0) {
          const { error: aErr } = await db.from("task_assignees").insert(links);
          if (aErr) throw new Error(aErr.message);
        }
      }

      // ── Agrupación por tema ────────────────────────────────────────────
      //
      //  Va dentro de su propio try: si la agrupación falla, el acta y sus
      //  tareas ya están guardadas y eso es lo que no se puede perder. Sin
      //  temas el acta se lee como antes, y siempre se puede reagrupar a mano
      //  desde el CRM.
      if (cuerpo.length >= 20) {
        try {
          const temas = await agruparActaPorTemas(
            cuerpo,
            prepared.map((p) => ({ nombre: p.row.name })),
          );
          if (temas.length > 0) {
            const { data: creados } = await db
              .from("meeting_temas")
              .insert(
                temas.map((t, i) => ({
                  meeting_id: meeting.id,
                  titulo: t.titulo,
                  resumen: t.resumen || null,
                  orden: i,
                })),
              )
              .select("id");

            await Promise.all(
              (creados ?? []).map((tema, i) => {
                const ids = (temas[i]?.tareas ?? [])
                  .map((n) => idsTareas[n])
                  .filter((x): x is string => !!x);
                if (ids.length === 0) return Promise.resolve();
                return db
                  .from("tasks")
                  .update({ tema_id: tema.id })
                  .in("id", ids)
                  .then(() => undefined);
              }),
            );
          }
        } catch (e) {
          summary.errors.push({
            emailId,
            error: `acta guardada, pero no se pudo agrupar por tema: ${
              e instanceof Error ? e.message : String(e)
            }`,
          });
        }
      }

      // ── Tareas que ya venían de otra reunión ─────────────────────────
      //
      //  Solo se señalan: el equipo decide si es la misma (acta del 15-sep).
      //  Igual que los temas, un fallo aquí no puede costar el acta.
      if (idsTareas.length > 0) {
        try {
          await detectarParecidas(db, idsTareas);
        } catch (e) {
          summary.errors.push({
            emailId,
            error: `acta guardada, pero no se pudieron buscar tareas repetidas: ${
              e instanceof Error ? e.message : String(e)
            }`,
          });
        }
      }

      // ── Preparar la siguiente ────────────────────────────────────────
      //
      //  Resumen y puntos para la próxima, si la reunión se repite (0126).
      //  También aparte: si falla, en Reuniones queda el botón para rehacerlo.
      try {
        await prepararReunion(db, meeting.id, { soloSerie: true });
      } catch (e) {
        summary.errors.push({
          emailId,
          error: `acta guardada, pero no se pudo preparar la próxima reunión: ${
            e instanceof Error ? e.message : String(e)
          }`,
        });
      }

      summary.processed.push({
        emailId,
        title,
        meetingId: meeting.id,
        tasks: prepared.length,
      });
    } catch (e) {
      summary.errors.push({
        emailId,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return summary;
}
