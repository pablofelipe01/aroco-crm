import { createClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/lib/auth";
import { todas } from "@/lib/supabase/todas";
import { InventarioClient } from "./inventario-client";
import type { InventoryLot } from "@/lib/types/database";

export const dynamic = "force-dynamic";

// Los mismos departamentos que las políticas RLS de cada tabla: lotes y
// ajustes por un lado, salidas (dispatches) por otro.
const WRITE_DEPTS = ["Bodega Central", "Administrativo", "Operaciones"];
const SALIDA_DEPTS = ["Bodega Central", "Comercial", "Operaciones"];

export default async function InventarioPage() {
  const supabase = await createClient();
  const session = await getSessionContext();
  const esAdmin = session?.profile?.role === "admin";
  const depto = session?.profile?.department ?? null;

  const [{ data: lots }, { data: cfg }, { data: proveedores }, destinos, { data: corridas }] = await Promise.all([
    supabase
      .from("inventory_lots")
      .select("*")
      .order("entry_date", { ascending: false, nullsFirst: false }),
    supabase.from("inventario_config").select("fuente").maybeSingle(),
    supabase
      .from("proveedores")
      .select("id, nombre, departamento, municipio")
      .order("nombre"),
    todas((desde, hasta) =>
      supabase.from("dispatches").select("id, destination").order("id").range(desde, hasta),
    ),
    // Última lectura de cada archivo, para «Actualizado …» junto al botón.
    supabase
      .from("inventory_sync_runs")
      .select("source, status, ran_at")
      .in("source", ["google_sheet", "google_sheet_cauca"])
      .order("ran_at", { ascending: false })
      .limit(10),
  ]);
  const ultima = (fuente: string) => {
    const c = (corridas ?? []).find((x) => x.source === fuente);
    return c ? { en: c.ran_at, ok: c.status === "ok" } : null;
  };

  return (
    <InventarioClient
      initialLots={(lots ?? []) as InventoryLot[]}
      canWrite={esAdmin || (depto != null && WRITE_DEPTS.includes(depto))}
      puedeSalida={esAdmin || (depto != null && SALIDA_DEPTS.includes(depto))}
      esAdmin={esAdmin}
      modoCrm={cfg?.fuente === "crm"}
      ultimaLectura={{ bogota: ultima("google_sheet"), cauca: ultima("google_sheet_cauca") }}
      proveedores={proveedores ?? []}
      destinos={[...new Set(destinos.map((d) => d.destination?.trim()).filter(Boolean) as string[])].sort()}
    />
  );
}
