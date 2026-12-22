/**
 * Reuniones que se repiten: qué actas son de la misma serie y cuáles se pueden
 * usar para preparar la siguiente.
 */

const MES = "(?:ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)[a-z]*\\.?";
const FECHA = new RegExp(
  `\\s*[—–\\-:,(]?\\s*(?:\\d{1,2}\\s+(?:de\\s+)?${MES}(?:\\s+(?:de\\s+|del\\s+)?\\d{4})?|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|\\d{4}-\\d{2}-\\d{2})\\)?\\s*$`,
  "i",
);

/** «Comité Operativo — 14 de diciembre de 2026» → «Comité Operativo». */
export function tituloSerie(titulo: string): string {
  return titulo.replace(FECHA, "").trim() || titulo.trim();
}

/** Clave para agrupar: el título sin fecha, tildes ni mayúsculas. */
export function claveSerie(titulo: string): string {
  return tituloSerie(titulo)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type ActaConAcceso = {
  restricted: boolean;
  created_by: string | null;
  meeting_attendees: { profile_id: string | null; can_view: boolean }[];
};

/**
 * ¿Se puede usar `anterior` para preparar algo que leerán los de `base`?
 *
 * La preparación la ve quien ve el acta base. Si resumiera un acta reservada
 * que alguno de ellos no puede abrir, se la estaría contando. Solo pasa si
 * todos los que ven la base ven también la anterior. Dirección ve todas.
 */
export function puedeHeredar(
  base: ActaConAcceso,
  anterior: ActaConAcceso,
  direccion: ReadonlySet<string>,
): boolean {
  if (!anterior.restricted) return true;
  if (!base.restricted) return false;
  const lectores = (a: ActaConAcceso) =>
    [...a.meeting_attendees.filter((x) => x.can_view).map((x) => x.profile_id), a.created_by].filter(
      (x): x is string => x != null,
    );
  const ven = new Set(lectores(anterior));
  return lectores(base).every((p) => ven.has(p) || direccion.has(p));
}
