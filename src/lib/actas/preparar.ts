import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";
import { generarPreparacion } from "@/lib/ai/preparacion";
import { claveSerie, puedeHeredar, tituloSerie } from "@/lib/actas/serie";

/** Cuántas actas anteriores de la serie aportan tareas abiertas. */
const ACTAS_ATRAS = 6;
const MAX_TAREAS = 40;

/**
 * Escribe el resumen de una reunión y los puntos para la siguiente.
 *
 * Recibe el cliente de servicio: quien llama ya comprobó que la persona puede
 * ver el acta (o es el cron). Por eso cada acta anterior pasa por
 * `puedeHeredar` antes de usarse.
 *
 * Volver a generar conserva las notas, los puntos escritos a mano y los que ya
 * se marcaron; solo se reemplazan las propuestas sin tratar.
 *
 * Devuelve false si `soloSerie` y el acta no pertenece a una serie.
 */
export async function prepararReunion(
  db: SupabaseClient<Database>,
  meetingId: string,
  { soloSerie = false }: { soloSerie?: boolean } = {},
): Promise<boolean> {
  const [{ data: actas, error }, { data: direccion, error: eDir }] = await Promise.all([
    db
      .from("meetings")
      .select(
        "id, title, meeting_date, created_at, restricted, created_by, meeting_attendees(profile_id, can_view)",
      )
      .order("meeting_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }),
    db.from("profiles").select("id").eq("active", true).eq("department", "Dirección"),
  ]);
  if (error ?? eDir) throw new Error((error ?? eDir)!.message);

  const base = (actas ?? []).find((a) => a.id === meetingId);
  if (!base) throw new Error("No encontré el acta.");
  const clave = claveSerie(base.title);
  const deLaSerie = (actas ?? []).filter((a) => claveSerie(a.title) === clave);
  if (soloSerie && deLaSerie.length < 2) return false;

  const dir = new Set((direccion ?? []).map((p) => p.id));
  const dia = (a: { meeting_date: string | null; created_at: string }) =>
    a.meeting_date ?? a.created_at.slice(0, 10);
  // Solo hacia atrás: preparar un acta vieja no debe contar lo que vino después.
  const usables = deLaSerie.filter(
    (a) => a.id === base.id || (dia(a) <= dia(base) && a.created_at <= base.created_at && puedeHeredar(base, a, dir)),
  );
  const mismoDia = usables.filter((a) => dia(a) === dia(base));
  const previas = usables.filter((a) => dia(a) < dia(base)).slice(0, ACTAS_ATRAS);
  const ids = [...mismoDia, ...previas].map((a) => a.id);
  const fechaDe = new Map(usables.map((a) => [a.id, dia(a)]));

  const [notas, temas, tareas, preps] = await Promise.all([
    db.from("meetings").select("id, notes").in("id", mismoDia.map((a) => a.id)),
    db.from("meeting_temas").select("meeting_id, titulo, resumen, orden").in("meeting_id", ids).order("orden"),
    db
      .from("tasks")
      .select("name, person_name, due_date, meeting_id")
      .in("meeting_id", ids)
      .neq("status", "done")
      .is("unida_a", null)
      .order("created_at", { ascending: false })
      .limit(MAX_TAREAS),
    db
      .from("reunion_preparaciones")
      .select("id, meeting_id, notas, reunion_puntos(id, titulo, detalle, hecho, origen, orden)")
      .in("meeting_id", ids),
  ]);
  const fallo = notas.error ?? temas.error ?? tareas.error ?? preps.error;
  if (fallo) throw new Error(fallo.message);

  const textoTemas = (id: string) =>
    (temas.data ?? []).filter((t) => t.meeting_id === id).map((t) => `${t.titulo}: ${t.resumen ?? ""}`);
  const textos = mismoDia
    .map((a) => ({
      fecha: dia(a),
      notas:
        (notas.data ?? []).find((n) => n.id === a.id)?.notes?.trim() || textoTemas(a.id).join("\n"),
    }))
    .filter((a) => a.notas.length > 0)
    .reverse();
  if (textos.length === 0) throw new Error("El acta no tiene texto para resumir.");

  // La preparación vigente antes de esta: la más reciente de otra acta.
  const previa = [...mismoDia, ...previas]
    .filter((a) => a.id !== base.id)
    .map((a) => (preps.data ?? []).find((p) => p.meeting_id === a.id))
    .find((p) => p != null);
  const anterior = previas[0];

  const generado = await generarPreparacion({
    titulo: tituloSerie(base.title),
    hoy: new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }),
    actas: textos,
    anterior: anterior ? { fecha: dia(anterior), temas: textoTemas(anterior.id) } : null,
    tareas: (tareas.data ?? []).map((t) => ({
      nombre: t.name,
      responsable: t.person_name,
      vence: t.due_date,
      acta: t.meeting_id ? (fechaDe.get(t.meeting_id) ?? null) : null,
    })),
    puntosPendientes: (previa?.reunion_puntos ?? [])
      .filter((p) => !p.hecho)
      .sort((a, b) => a.orden - b.orden)
      .map((p) => (p.detalle ? `${p.titulo}: ${p.detalle}` : p.titulo)),
    notasPrevias: previa?.notas ?? "",
  });

  const { data: prep, error: ePrep } = await db
    .from("reunion_preparaciones")
    .upsert(
      { meeting_id: base.id, resumen: generado.resumen, generado_en: new Date().toISOString() },
      { onConflict: "meeting_id" },
    )
    .select("id")
    .single();
  if (ePrep) throw new Error(ePrep.message);

  // Primero entran los nuevos y después salen los viejos: si algo falla a la
  // mitad sobran puntos, no faltan.
  const viejos = (preps.data ?? [])
    .find((p) => p.meeting_id === base.id)
    ?.reunion_puntos.filter((p) => p.origen === "ia" && !p.hecho)
    .map((p) => p.id);
  if (generado.puntos.length > 0) {
    const { error: eIns } = await db.from("reunion_puntos").insert(
      generado.puntos.map((p, i) => ({ ...p, preparacion_id: prep.id, origen: "ia", orden: i })),
    );
    if (eIns) throw new Error(eIns.message);
  }
  if (viejos?.length) {
    const { error: eDel } = await db.from("reunion_puntos").delete().in("id", viejos);
    if (eDel) throw new Error(eDel.message);
  }
  return true;
}
