import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { serverEnv } from "@/lib/env";

const MODEL = serverEnv.ANTHROPIC_MODEL || "claude-opus-5";

export type EntradaPreparacion = {
  titulo: string;
  hoy: string;
  /** Las actas del último día de la serie (a veces la reunión se parte en dos). */
  actas: { fecha: string | null; notas: string }[];
  /** Temas de la reunión anterior, para dar continuidad. */
  anterior: { fecha: string | null; temas: string[] } | null;
  tareas: { nombre: string; responsable: string | null; vence: string | null; acta: string | null }[];
  /** Puntos y notas que quedaron de la preparación anterior. */
  puntosPendientes: string[];
  notasPrevias: string;
};

export type PreparacionGenerada = {
  resumen: string;
  puntos: { titulo: string; detalle: string | null }[];
};

const TOOL: Anthropic.Tool = {
  name: "preparar_reunion",
  description: "Guarda el resumen de la reunión y los puntos para la siguiente.",
  input_schema: {
    type: "object",
    properties: {
      resumen: {
        type: "string",
        description: "Qué se habló y qué se decidió, en 2 a 6 frases, texto corrido.",
      },
      puntos: {
        type: "array",
        description: "Puntos para la próxima reunión, del más importante al menos. Entre 1 y 8.",
        items: {
          type: "object",
          properties: {
            titulo: { type: "string", description: "El punto, en 3 a 12 palabras." },
            detalle: {
              type: "string",
              description: "Qué hay que decidir o confirmar y con quién, en 1 o 2 frases.",
            },
          },
          required: ["titulo", "detalle"],
        },
      },
    },
    required: ["resumen", "puntos"],
  },
};

export async function generarPreparacion(e: EntradaPreparacion): Promise<PreparacionGenerada> {
  const anthropic = new Anthropic({ apiKey: serverEnv.ANTHROPIC_API_KEY });

  const lista = (xs: string[], vacio: string) => (xs.length ? xs.map((x) => `- ${x}`).join("\n") : vacio);

  const instruction = `Eres quien prepara las reuniones de AROCO (exportadora de cacao). A partir del acta de «${e.titulo}», escribe el resumen de lo que pasó y los puntos para la próxima reunión de la misma serie. Hoy es ${e.hoy}.

Reglas:
- Español, claro y directo. Usa solo lo que está abajo; no inventes cifras, fechas ni acuerdos.
- El resumen cubre SOLO las actas de la última reunión. Si dicen que fue corta o fragmentada, dilo.
- Los puntos salen de lo que quedó abierto: decisiones sin tomar, compromisos por confirmar, bloqueos. Junta los que sean del mismo asunto.
- El equipo casi nunca marca las tareas como hechas. Que una tarea antigua figure abierta no prueba que siga pendiente: escribe «confirmar si ya quedó…», no «falta…».
- Prioriza lo de la última reunión, lo vencido y lo que bloquea a otros. No copies la lista de tareas completa.
- Trae de vuelta los puntos que quedaron sin tratar si siguen teniendo sentido.
- Deja por fuera la logística de la propia reunión (enlaces, conexión, hora de reconexión).

--- ACTAS DE LA ÚLTIMA REUNIÓN ---
${e.actas.map((a, i) => `[Acta ${i + 1} · ${a.fecha ?? "sin fecha"}]\n${a.notas.slice(0, 16000)}`).join("\n\n")}

--- REUNIÓN ANTERIOR (${e.anterior?.fecha ?? "no hay"}) ---
${lista(e.anterior?.temas ?? [], "(sin datos)")}

--- TAREAS QUE FIGURAN ABIERTAS ---
${lista(
  e.tareas.map(
    (t) =>
      `${t.nombre} · ${t.responsable ?? "sin responsable"}${t.vence ? ` · vence ${t.vence}` : ""} · acta del ${t.acta ?? "?"}`,
  ),
  "(ninguna)",
)}

--- PUNTOS SIN TRATAR DE LA PREPARACIÓN ANTERIOR ---
${lista(e.puntosPendientes, "(ninguno)")}

--- NOTAS DEL EQUIPO EN LA PREPARACIÓN ANTERIOR ---
${e.notasPrevias.slice(0, 6000) || "(ninguna)"}`;

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    // Opus 5 razona por defecto y eso gasta max_tokens; aquí no hace falta.
    thinking: { type: "disabled" },
    tools: [TOOL],
    tool_choice: { type: "tool", name: "preparar_reunion" },
    messages: [{ role: "user", content: instruction }],
  });

  const block = response.content.find((b) => b.type === "tool_use");
  const out = (block?.type === "tool_use" ? block.input : {}) as { resumen?: unknown; puntos?: unknown };
  const resumen = typeof out.resumen === "string" ? out.resumen.trim() : "";
  // Cortada por max_tokens llegaría a medias y borraría una preparación buena.
  if (!resumen || response.stop_reason === "max_tokens") {
    throw new Error("El asistente no devolvió un resumen completo.");
  }
  const puntos = (Array.isArray(out.puntos) ? out.puntos : [])
    .map((p) => p as { titulo?: unknown; detalle?: unknown })
    .map((p) => ({
      titulo: typeof p.titulo === "string" ? p.titulo.trim() : "",
      detalle: typeof p.detalle === "string" ? p.detalle.trim() || null : null,
    }))
    .filter((p) => p.titulo)
    .slice(0, 8);
  return { resumen, puntos };
}
