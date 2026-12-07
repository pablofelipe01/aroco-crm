"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sincronizarInventario } from "@/lib/inventory/sincronizar";

// Solo funciones async aquí: un archivo "use server" que exporta un valor
// tumba el módulo entero (Next 16).

export type ResultadoActualizar = {
  ok: boolean;
  /** Una línea por archivo para el aviso: «Bogotá: 153 lotes», «Cauca: no se pudo leer…». */
  detalle: string;
};

const NOMBRE = { bogota: "Bogotá", cauca: "Cauca" } as const;

/** Menos de esto desde la última corrida = no se vuelve a leer (doble clic, dos personas). */
const ESPERA_MS = 60_000;

/**
 * «Actualizar ahora» de /inventario (2026-12-07): corre el mismo sync del cron
 * de las 6 am, para ver en el momento lo que la bodega acaba de escribir en
 * los archivos. Cualquier miembro activo puede: solo vuelve a leer la fuente
 * de verdad, no cambia nada que el archivo no diga.
 */
export async function actualizarInventarioAhora(): Promise<ResultadoActualizar> {
  const session = await getSessionContext();
  if (!session) return { ok: false, detalle: "Sesión expirada." };

  const db = createAdminClient();
  const { data: ultima } = await db
    .from("inventory_sync_runs")
    .select("ran_at")
    .in("source", ["google_sheet", "google_sheet_cauca"])
    .order("ran_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (ultima && Date.now() - new Date(ultima.ran_at).getTime() < ESPERA_MS) {
    return { ok: true, detalle: "Se actualizó hace menos de un minuto." };
  }

  const r = await sincronizarInventario(db);
  if (r.archivos === undefined) return { ok: true, detalle: r.skipped };

  revalidatePath("/inventario");
  const archivos = r.archivos;
  const detalle = (Object.keys(archivos) as (keyof typeof NOMBRE)[])
    .map((a) => {
      const x = archivos[a];
      return x.ok ? `${NOMBRE[a]}: ${x.lots_upserted} lotes` : `${NOMBRE[a]}: ${x.error}`;
    })
    .join(" · ");
  return { ok: r.ok, detalle };
}
