"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { cn, formatDate } from "@/lib/utils";
import type { Punto, Reunion, Serie } from "./page";
import { agregarPunto, borrarPunto, generar, guardarNotas, marcarPunto, type Resultado } from "./actions";

const COMPROMISOS_VISIBLES = 10;

export function ReunionesClient({
  series,
  serie,
  hoy,
}: {
  series: { clave: string; titulo: string }[];
  serie: Serie | null;
  hoy: string;
}) {
  const router = useRouter();
  const [cambiando, startCambio] = React.useTransition();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reuniones"
        description="El resumen de la última reunión y lo que hay que llevar a la próxima."
        actions={
          series.length > 0 ? (
            <Select
              aria-label="Reunión"
              value={serie?.clave ?? ""}
              disabled={cambiando}
              onChange={(e) =>
                startCambio(() => router.push(`/reuniones?serie=${encodeURIComponent(e.target.value)}`))
              }
            >
              {series.map((s) => (
                <option key={s.clave} value={s.clave}>
                  {s.titulo}
                </option>
              ))}
            </Select>
          ) : undefined
        }
      />

      {serie ? (
        <VistaSerie key={serie.clave} serie={serie} hoy={hoy} />
      ) : (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="Aún no hay reuniones que se repitan"
          description="Cuando lleguen dos actas de la misma reunión, aquí aparecerá la preparación de la siguiente."
        />
      )}
    </div>
  );
}

function VistaSerie({ serie, hoy }: { serie: Serie; hoy: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [ocupado, startTransition] = React.useTransition();
  const [preparando, startPreparar] = React.useTransition();
  const [todos, setTodos] = React.useState(false);

  const [ultima, ...anteriores] = serie.reuniones;
  const prep = ultima.preparacion;

  const correr = (start: React.TransitionStartFunction, fn: () => Promise<Resultado>, ok?: string) =>
    start(async () => {
      const r = await fn().catch((): Resultado => ({ ok: false, error: "Se perdió la conexión." }));
      if (!r.ok) toast({ tone: "error", title: "No se pudo completar", description: r.error });
      else if (ok) toast({ tone: "success", title: ok });
      router.refresh();
    });

  const compromisos = todos ? serie.compromisos : serie.compromisos.slice(0, COMPROMISOS_VISIBLES);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="min-w-0">
            <CardTitle>Última reunión</CardTitle>
            <p className="text-xs text-fg-muted tnum">{formatDate(ultima.fecha)}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <EnlaceActa id={ultima.id} />
            <Button
              size="sm"
              variant={prep ? "secondary" : "primary"}
              disabled={preparando}
              onClick={() => correr(startPreparar, () => generar(ultima.id), "Reunión preparada")}
            >
              {preparando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {preparando ? "Preparando…" : prep ? "Volver a preparar" : "Preparar la próxima"}
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {prep?.resumen ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-fg">{prep.resumen}</p>
          ) : (
            <p className="text-sm text-fg-muted">
              Esta reunión todavía no tiene resumen.
              {ultima.temas.length > 0 && ` Se habló de: ${ultima.temas.join(" · ")}.`}
            </p>
          )}
        </CardBody>
      </Card>

      {prep && (
        <Card>
          <CardHeader>
            <CardTitle>Para la próxima reunión</CardTitle>
            <span className="text-xs text-fg-muted tnum">
              {prep.puntos.filter((p) => p.hecho).length} de {prep.puntos.length} tratados
            </span>
          </CardHeader>
          <CardBody className="space-y-5">
            {prep.puntos.length > 0 ? (
              <ul className="divide-y divide-border">
                {prep.puntos.map((p) => (
                  <FilaPunto
                    key={p.id}
                    punto={p}
                    ocupado={ocupado}
                    onMarcar={(h) => correr(startTransition, () => marcarPunto(p.id, h))}
                    onBorrar={() => correr(startTransition, () => borrarPunto(p.id))}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-muted">No hay puntos todavía. Agrega el primero.</p>
            )}
            <NuevoPunto
              ocupado={ocupado}
              onAgregar={(t) => correr(startTransition, () => agregarPunto(prep.id, t))}
            />
            <Notas
              key={prep.id}
              inicial={prep.notas}
              ocupado={ocupado}
              onGuardar={(t) => correr(startTransition, () => guardarNotas(prep.id, t), "Notas guardadas")}
            />
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Compromisos abiertos</CardTitle>
          <Link href="/tareas" className="text-xs text-accent hover:underline">
            Ir a Tareas
          </Link>
        </CardHeader>
        <CardBody>
          {compromisos.length === 0 ? (
            <p className="text-sm text-fg-muted">No hay compromisos abiertos de esta reunión.</p>
          ) : (
            <ul className="divide-y divide-border">
              {compromisos.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm">
                  <span className="min-w-0 flex-1 basis-60 text-fg">{c.nombre}</span>
                  <span className="text-xs text-fg-muted">
                    {c.responsable ?? "Sin responsable"} · acta del{" "}
                    <span className="tnum">{formatDate(c.fechaActa)}</span>
                  </span>
                  {c.vence && (
                    <Badge tone={c.vence < hoy ? "danger" : "neutral"}>
                      {c.vence < hoy ? "Venció" : "Vence"} {formatDate(c.vence)}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
          {serie.compromisos.length > COMPROMISOS_VISIBLES && (
            <Button size="sm" variant="ghost" className="mt-3" onClick={() => setTodos((v) => !v)}>
              {todos ? "Ver menos" : `Ver los ${serie.compromisos.length}`}
            </Button>
          )}
        </CardBody>
      </Card>

      {anteriores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Reuniones anteriores</CardTitle>
          </CardHeader>
          <CardBody>
            <ul className="divide-y divide-border">
              {anteriores.map((r) => (
                <Anterior key={r.id} reunion={r} />
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function EnlaceActa({ id }: { id: string }) {
  return (
    <Link href={`/actas?acta=${id}`} className="shrink-0 text-xs text-accent hover:underline">
      Ver acta
    </Link>
  );
}

function FilaPunto({
  punto,
  ocupado,
  onMarcar,
  onBorrar,
}: {
  punto: Punto;
  ocupado: boolean;
  onMarcar: (hecho: boolean) => void;
  onBorrar: () => void;
}) {
  return (
    <li className="flex items-start gap-3 py-3">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={punto.hecho}
          disabled={ocupado}
          onChange={(e) => onMarcar(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
        />
        <span className="min-w-0">
          <span className={cn("block text-sm font-medium", punto.hecho ? "text-fg-subtle line-through" : "text-fg")}>
            {punto.titulo}
          </span>
          {punto.detalle && <span className="block text-sm text-fg-muted">{punto.detalle}</span>}
        </span>
      </label>
      <button
        type="button"
        onClick={onBorrar}
        disabled={ocupado}
        aria-label={`Quitar «${punto.titulo}»`}
        className="shrink-0 rounded-[var(--radius-sm)] p-1.5 text-fg-subtle transition-colors hover:bg-bg-subtle hover:text-danger disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

function NuevoPunto({ ocupado, onAgregar }: { ocupado: boolean; onAgregar: (titulo: string) => void }) {
  const [texto, setTexto] = React.useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!texto.trim()) return;
        onAgregar(texto);
        setTexto("");
      }}
    >
      <Input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={300}
        aria-label="Nuevo punto para la próxima reunión"
        placeholder="Agregar un punto…"
      />
      <Button type="submit" variant="secondary" disabled={ocupado || !texto.trim()}>
        <Plus className="h-4 w-4" />
        Agregar
      </Button>
    </form>
  );
}

function Notas({
  inicial,
  ocupado,
  onGuardar,
}: {
  inicial: string;
  ocupado: boolean;
  onGuardar: (texto: string) => void;
}) {
  const [texto, setTexto] = React.useState(inicial);
  return (
    <div className="space-y-2">
      <label htmlFor="notas-reunion" className="text-sm font-medium text-fg">
        Notas
      </label>
      <Textarea
        id="notas-reunion"
        rows={5}
        maxLength={20000}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Lo que quieras tener a mano en la próxima reunión."
      />
      <div className="flex items-center justify-end gap-3">
        {texto !== inicial && <span className="text-xs text-fg-subtle">Sin guardar</span>}
        <Button size="sm" disabled={ocupado || texto === inicial} onClick={() => onGuardar(texto)}>
          Guardar notas
        </Button>
      </div>
    </div>
  );
}

function Anterior({ reunion }: { reunion: Reunion }) {
  const p = reunion.preparacion;
  return (
    <li className="space-y-1 py-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium text-fg tnum">{formatDate(reunion.fecha)}</span>
        <EnlaceActa id={reunion.id} />
      </div>
      <p className="whitespace-pre-line text-fg-muted">
        {p?.resumen || reunion.temas.join(" · ") || "Sin resumen."}
      </p>
      {p?.notas && (
        <details>
          <summary className="cursor-pointer text-xs text-accent">Notas</summary>
          <p className="mt-1 whitespace-pre-line text-fg-muted">{p.notas}</p>
        </details>
      )}
    </li>
  );
}
