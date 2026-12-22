"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionContext } from "@/lib/auth";
import { prepararReunion } from "@/lib/actas/preparar";

export type Resultado = { ok: boolean; error?: string };

const uuid = z.string().uuid();
const SIN_PERMISO: Resultado = { ok: false, error: "No tienes acceso a esta reunión." };

/** Cliente con la sesión de la persona: la RLS decide si puede tocar la fila. */
async function cliente() {
  const session = await getSessionContext();
  return session?.profile?.active ? createClient() : null;
}

export async function generar(meetingId: string): Promise<Resultado> {
  const supabase = await cliente();
  if (!supabase || !uuid.safeParse(meetingId).success) return SIN_PERMISO;
  // La generación corre con el cliente de servicio, así que el permiso se
  // comprueba aquí: si la RLS no le muestra el acta, no se prepara.
  const { data } = await supabase.from("meetings").select("id").eq("id", meetingId).maybeSingle();
  if (!data) return SIN_PERMISO;
  try {
    await prepararReunion(createAdminClient(), meetingId);
  } catch (e) {
    console.error("[reuniones] preparar", e);
    return { ok: false, error: "No se pudo preparar la reunión. Intenta de nuevo." };
  }
  revalidatePath("/reuniones");
  return { ok: true };
}

export async function guardarNotas(preparacionId: string, notas: string): Promise<Resultado> {
  const supabase = await cliente();
  if (!supabase || !uuid.safeParse(preparacionId).success) return SIN_PERMISO;
  const { data, error } = await supabase
    .from("reunion_preparaciones")
    .update({ notas: notas.slice(0, 20000) })
    .eq("id", preparacionId)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return SIN_PERMISO;
  revalidatePath("/reuniones");
  return { ok: true };
}

export async function agregarPunto(preparacionId: string, titulo: string): Promise<Resultado> {
  const supabase = await cliente();
  if (!supabase || !uuid.safeParse(preparacionId).success) return SIN_PERMISO;
  const limpio = titulo.trim().slice(0, 300);
  if (!limpio) return { ok: false, error: "Escribe el punto." };
  // Los puntos a mano van después de los propuestos (orden 0–7).
  const { error } = await supabase
    .from("reunion_puntos")
    .insert({ preparacion_id: preparacionId, titulo: limpio, origen: "manual", orden: 100 });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/reuniones");
  return { ok: true };
}

export async function marcarPunto(id: string, hecho: boolean): Promise<Resultado> {
  const supabase = await cliente();
  if (!supabase || !uuid.safeParse(id).success) return SIN_PERMISO;
  const { data, error } = await supabase
    .from("reunion_puntos")
    .update({ hecho: hecho === true })
    .eq("id", id)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data.length) return { ok: false, error: "Ese punto ya no existe." };
  revalidatePath("/reuniones");
  return { ok: true };
}

export async function borrarPunto(id: string): Promise<Resultado> {
  const supabase = await cliente();
  if (!supabase || !uuid.safeParse(id).success) return SIN_PERMISO;
  const { error } = await supabase.from("reunion_puntos").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/reuniones");
  return { ok: true };
}
