import { createClient } from "@/lib/supabase/server";
import { todas } from "@/lib/supabase/todas";
import { claveSerie, tituloSerie } from "@/lib/actas/serie";
import { ReunionesClient } from "./reuniones-client";

export const dynamic = "force-dynamic";
// «Preparar» llama al asistente desde esta página.
export const maxDuration = 120;

export type Punto = {
  id: string;
  titulo: string;
  detalle: string | null;
  hecho: boolean;
  origen: string;
  orden: number;
  created_at: string;
};

export type Reunion = {
  id: string;
  titulo: string;
  fecha: string;
  temas: string[];
  preparacion: { id: string; resumen: string; notas: string; generado_en: string | null; puntos: Punto[] } | null;
};

export type Compromiso = {
  id: string;
  nombre: string;
  responsable: string | null;
  vence: string | null;
  fechaActa: string;
};

export type Serie = { clave: string; titulo: string; reuniones: Reunion[]; compromisos: Compromiso[] };

export default async function ReunionesPage({
  searchParams,
}: {
  searchParams: Promise<{ serie?: string }>;
}) {
  const { serie } = await searchParams;
  const supabase = await createClient();

  // La RLS ya deja por fuera las actas que esta persona no puede ver, y con
  // ellas su preparación. Las tareas siguen su propia regla (0048).
  const [actas, tareas] = await Promise.all([
    todas((desde, hasta) =>
      supabase
        .from("meetings")
        .select(
          "id, title, meeting_date, created_at, meeting_temas(titulo, orden), reunion_preparaciones(id, resumen, notas, generado_en, reunion_puntos(id, titulo, detalle, hecho, origen, orden, created_at))",
        )
        .order("id")
        .range(desde, hasta),
    ),
    todas((desde, hasta) =>
      supabase
        .from("tasks")
        .select("id, name, person_name, due_date, meeting_id")
        .not("meeting_id", "is", null)
        .neq("status", "done")
        .is("unida_a", null)
        .order("id")
        .range(desde, hasta),
    ),
  ]);

  const series = new Map<string, Serie>();
  const serieDe = new Map<string, { serie: Serie; fecha: string }>();
  const ordenadas = actas
    .map((a) => ({ ...a, fecha: a.meeting_date ?? a.created_at.slice(0, 10) }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.created_at.localeCompare(a.created_at));

  for (const a of ordenadas) {
    const clave = claveSerie(a.title);
    let s = series.get(clave);
    if (!s) series.set(clave, (s = { clave, titulo: tituloSerie(a.title), reuniones: [], compromisos: [] }));
    // `meeting_id` es único, así que PostgREST devuelve un objeto; se acepta
    // también la lista por si cambia la relación.
    const p = Array.isArray(a.reunion_preparaciones) ? a.reunion_preparaciones[0] : a.reunion_preparaciones;
    s.reuniones.push({
      id: a.id,
      titulo: a.title,
      fecha: a.fecha,
      temas: [...a.meeting_temas].sort((x, y) => x.orden - y.orden).map((t) => t.titulo),
      preparacion: p
        ? {
            id: p.id,
            resumen: p.resumen,
            notas: p.notas,
            generado_en: p.generado_en,
            puntos: [...p.reunion_puntos].sort(
              (x, y) => x.orden - y.orden || x.created_at.localeCompare(y.created_at),
            ),
          }
        : null,
    });
    serieDe.set(a.id, { serie: s, fecha: a.fecha });
  }

  for (const t of tareas) {
    const en = t.meeting_id ? serieDe.get(t.meeting_id) : undefined;
    en?.serie.compromisos.push({
      id: t.id,
      nombre: t.name,
      responsable: t.person_name,
      vence: t.due_date,
      fechaActa: en.fecha,
    });
  }

  // Una reunión suelta no tiene «próxima»: solo las que se repiten.
  const lista = [...series.values()].filter(
    (s) => s.reuniones.length > 1 || s.reuniones.some((r) => r.preparacion),
  );
  for (const s of lista) s.compromisos.sort((a, b) => b.fechaActa.localeCompare(a.fechaActa));

  const elegida = lista.find((s) => s.clave === serie) ?? lista[0] ?? null;

  return (
    <ReunionesClient
      series={lista.map((s) => ({ clave: s.clave, titulo: s.titulo }))}
      serie={elegida}
      hoy={new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" })}
    />
  );
}
