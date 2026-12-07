import { createAdminClient } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/env";
import { parseInventorySheet, type Archivo } from "@/lib/inventory/sheet-sync";
import { avisarFalloSync } from "@/lib/sync-alerta";

/**
 * Sync del inventario desde los archivos de bodega en Google. Lo usan el cron
 * de las 6 am (/api/cron/sync-inventory) y el botón «Actualizar ahora» de
 * /inventario (2026-12-07): los dos corren exactamente esto.
 */

/**
 * Export CSV de «AROCO INVENTARIO CAUCA_VIGENTE» (0123). Sin gid exporta la
 * primera pestaña, que es «Inventario». Tiene que estar compartido «cualquier
 * persona con el enlace puede ver», como el de Bogotá.
 */
const CAUCA_CSV_URL =
  process.env.INVENTORY_CAUCA_CSV_URL ??
  "https://docs.google.com/spreadsheets/d/1HHJij_tSbT7x4UXEgzabQyr_4LJROJtAFpyGlBiFwJE/export?format=csv";

/** Los archivos de bodega que se leen, en orden. Bogotá primero: es el de siempre. */
const ARCHIVOS: { archivo: Archivo; url: () => string; fuente: string; etiqueta: string }[] = [
  {
    archivo: "bogota",
    url: () => serverEnv.INVENTORY_SHEET_CSV_URL,
    // La misma fuente de siempre en inventory_sync_runs y en el aviso.
    fuente: "google_sheet",
    etiqueta: "el inventario de Bogotá",
  },
  {
    archivo: "cauca",
    url: () => CAUCA_CSV_URL,
    fuente: "google_sheet_cauca",
    etiqueta: "el inventario del Cauca",
  },
];


type Db = ReturnType<typeof createAdminClient>;

export type ResultadoArchivo =
  | {
      ok: true;
      rows_read: number;
      lots_upserted: number;
      dispatches_upserted: number;
      lots_deleted: number;
      dispatches_deleted: number;
      duration_ms: number;
    }
  | { ok: false; error: string };

export type ResultadoSync =
  | { ok: boolean; skipped?: undefined; archivos: Record<Archivo, ResultadoArchivo> }
  | { ok: true; skipped: string; archivos?: undefined };

/**
 * Lee el CSV de cada archivo de bodega y hace upsert de lotes y salidas. Los
 * archivos mandan hasta que un admin pasa la carga al CRM
 * (inventario_config.fuente = 'crm'); desde ahí no hace nada.
 *
 * Cada archivo va por separado: si el del Cauca falla, el de Bogotá igual se
 * actualiza, y cada uno deja su corrida y su aviso. El RPC solo borra lo que
 * desapareció de SU archivo.
 */
export async function sincronizarInventario(db: Db = createAdminClient()): Promise<ResultadoSync> {
  // Desde que la carga pasó al CRM (0113) el Excel ya no manda: no se lee. La
  // base también lo rechazaría, pero así la corrida no queda en rojo.
  const { data: cfg } = await db.from("inventario_config").select("fuente").maybeSingle();
  if (cfg?.fuente === "crm") {
    return { ok: true, skipped: "La carga del inventario es desde el CRM." };
  }

  const archivos = {} as Record<Archivo, ResultadoArchivo>;
  let ok = true;
  for (const a of ARCHIVOS) {
    const r = await sincronizar(db, a);
    archivos[a.archivo] = r;
    if (!r.ok) ok = false;
  }
  return { ok, archivos };
}

async function sincronizar(db: Db, a: (typeof ARCHIVOS)[number]): Promise<ResultadoArchivo> {
  const startedAt = Date.now();

  // 1) El CSV.
  let csv: string;
  try {
    const res = await fetch(a.url(), { cache: "no-store", redirect: "follow" });
    if (!res.ok) {
      throw new Error(
        res.status === 401 || res.status === 403
          ? `HTTP ${res.status} al leer la hoja: no está compartida «cualquier persona con el enlace puede ver».`
          : `HTTP ${res.status} al leer la hoja`,
      );
    }
    csv = await res.text();
    // Un 200 con la página de error de Google = la hoja no está compartida.
    if (csv.trimStart().startsWith("<!DOCTYPE")) {
      throw new Error("La hoja no devolvió CSV (¿dejó de estar compartida como pública?).");
    }
  } catch (e) {
    return fallo(db, a, startedAt, 0, e);
  }

  // 2) Lotes y salidas. El parser lanza si falta una columna esperada; se
  // atrapa aquí para que la corrida quede registrada en rojo y no muera en 500
  // sin que nadie sepa por qué dejó de actualizarse.
  let lots, dispatches, rowsRead;
  try {
    ({ lots, dispatches, rowsRead } = parseInventorySheet(csv, a.archivo));
  } catch (e) {
    return fallo(db, a, startedAt, 0, e);
  }
  if (rowsRead === 0) {
    return fallo(
      db,
      a,
      startedAt,
      0,
      new Error("0 filas con código — la estructura de la hoja pudo cambiar."),
    );
  }

  // 3) Upsert en bloque con el RPC SECURITY DEFINER.
  const { data, error } = await db.rpc("import_inventory_sheet", {
    p_lots: lots,
    p_dispatches: dispatches,
    p_archivo: a.archivo,
  });
  if (error) {
    return fallo(db, a, startedAt, rowsRead, new Error(error.message));
  }

  const counts = (data ?? {}) as {
    lots?: number;
    dispatches?: number;
    lots_deleted?: number;
    dispatches_deleted?: number;
  };
  const durationMs = Date.now() - startedAt;

  await db.from("inventory_sync_runs").insert({
    source: a.fuente,
    status: "ok",
    rows_read: rowsRead,
    lots_upserted: counts.lots ?? 0,
    dispatches_upserted: counts.dispatches ?? 0,
    duration_ms: durationMs,
  });

  return {
    ok: true as const,
    rows_read: rowsRead,
    lots_upserted: counts.lots ?? 0,
    dispatches_upserted: counts.dispatches ?? 0,
    lots_deleted: counts.lots_deleted ?? 0,
    dispatches_deleted: counts.dispatches_deleted ?? 0,
    duration_ms: durationMs,
  };
}

/** Deja la corrida fallida registrada y avisa a Dirección. */
async function fallo(
  db: Db,
  a: (typeof ARCHIVOS)[number],
  startedAt: number,
  rowsRead: number,
  e: unknown,
) {
  const message = e instanceof Error ? e.message : "Error desconocido.";
  await db.from("inventory_sync_runs").insert({
    source: a.fuente,
    status: "error",
    rows_read: rowsRead,
    duration_ms: Date.now() - startedAt,
    error: message,
  });
  await avisarFalloSync(
    db,
    a.archivo === "bogota" ? "inventory_sheet" : `inventory_sheet_${a.archivo}`,
    a.etiqueta,
    message,
  );
  console.error(`[sync-inventory:${a.archivo}]`, message);
  return { ok: false as const, error: message };
}
