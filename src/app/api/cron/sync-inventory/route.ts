import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/lib/env";
import { sincronizarInventario } from "@/lib/inventory/sincronizar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Sync diario del inventario (la lógica está en `sincronizarInventario`, la
 * misma que usa el botón «Actualizar ahora» de /inventario).
 *
 * Lo dispara Vercel Cron (vercel.json) con `Authorization: Bearer
 * ${CRON_SECRET}`; se puede llamar a mano con el mismo encabezado.
 */
export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${serverEnv.CRON_SECRET}`) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const r = await sincronizarInventario();
  if (r.skipped) return NextResponse.json({ ok: true, skipped: r.skipped });
  // Misma forma de respuesta de siempre: { ok, bogota: {...}, cauca: {...} }.
  return NextResponse.json({ ok: r.ok, ...r.archivos }, { status: r.ok ? 200 : 500 });
}
