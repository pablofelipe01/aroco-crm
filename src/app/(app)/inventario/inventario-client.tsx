"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Boxes,
  Warehouse,
  LogOut,
  FileSpreadsheet,
  ArrowRightLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ScrollFijo } from "@/components/ui/scroll-fijo";
import { BarraFija } from "@/components/ui/scroll-efectos";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { cn, formatCOP, formatDate, formatNumber } from "@/lib/utils";
import {
  BODEGAS,
  NOMBRE_BODEGA,
  CLASES_TABLERO,
  NOMBRE_CLASE_TABLERO,
  bodegaAutomatica,
  coberturaPrecio,
  diasDesde,
  esBodega,
  flujoPorBodega,
  valorPorKg,
  resumenPorBodega,
  type Bodega,
  type Etapa,
  type FilaResumen,
  type FlujoBodega,
} from "@/lib/inventory/bodegas";
import type { InventoryLot } from "@/lib/types/database";
import { LotDetail } from "./lot-detail";
import { asignarBodega } from "./actions";
import { pasarCargaAlCrm } from "./carga-actions";
import { actualizarInventarioAhora } from "./sync-actions";
import { IngresoForm, type ProveedorOpcion } from "./ingreso-form";
import { SalidaForm, type LoteConSaldo } from "./salida-form";
import { disponibleDeClases } from "@/lib/inventory/carga";

/** Qué bodega se está mirando: todas (consolidado), una, o los sin asignar. */
type Vista = "todas" | Bodega | "sin";

export function InventarioClient({
  initialLots,
  canWrite,
  puedeSalida,
  esAdmin,
  modoCrm,
  ultimaLectura,
  proveedores,
  destinos,
}: {
  initialLots: InventoryLot[];
  /** Ingresos, ajustes y bodega (Bodega Central, Administrativo, Operaciones). */
  canWrite: boolean;
  /** Salidas (Bodega Central, Comercial, Operaciones). */
  puedeSalida: boolean;
  esAdmin: boolean;
  /** La carga ya es desde el CRM; si no, manda el Excel. */
  modoCrm: boolean;
  /** Última lectura de cada archivo de Google (null = nunca). */
  ultimaLectura: Record<"bogota" | "cauca", { en: string; ok: boolean } | null>;
  proveedores: ProveedorOpcion[];
  destinos: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  // La referencia diaria de bodega es lo que queda en saldo: los lotes agotados
  // se ocultan por defecto y se pueden traer de vuelta con el interruptor.
  const [onlyAvailable, setOnlyAvailable] = React.useState(true);
  const [selected, setSelected] = React.useState<InventoryLot | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<InventoryLot | null>(null);
  const [salida, setSalida] = React.useState<{ abierta: boolean; lote: string | null }>({
    abierta: false,
    lote: null,
  });
  const [corte, setCorte] = React.useState(false);
  const [cortando, setCortando] = React.useState(false);
  const [vista, setVista] = React.useState<Vista>("todas");
  const { toast } = useToast();
  const [actualizando, startActualizar] = React.useTransition();
  const actualizar = () =>
    startActualizar(async () => {
      const r = await actualizarInventarioAhora();
      toast({
        tone: r.ok ? "success" : "error",
        title: r.ok ? "Inventario actualizado" : "No se pudo leer algún archivo",
        description: r.detalle,
      });
      router.refresh();
    });
  // Bodega elegida en esta pantalla mientras el servidor confirma. Va atada a
  // la lista que la originó: cuando llegan datos frescos, mandan los datos.
  const [cambios, setCambios] = React.useState<{
    base: InventoryLot[];
    m: Record<string, Bodega | "auto">;
  }>({ base: initialLots, m: {} });
  const pendiente = React.useMemo(
    () => (cambios.base === initialLots ? cambios.m : {}),
    [cambios, initialLots],
  );
  // Sin elección manual, la bodega es la de la columna «BODEGA» de la hoja y,
  // si no la trae, el estimado por origen (0115); «auto» es volver a eso.
  const bodegaDe = React.useCallback(
    (l: InventoryLot): Bodega | null => {
      const p = pendiente[l.id];
      if (p === "auto") return bodegaAutomatica(l).bodega;
      if (p) return p;
      return esBodega(l.bodega) ? l.bodega : bodegaAutomatica(l).bodega;
    },
    [pendiente],
  );
  const esManual = (l: InventoryLot) => {
    const p = pendiente[l.id];
    return p !== undefined ? p !== "auto" : l.bodega_por != null;
  };
  const setPendiente = (
    f: (m: Record<string, Bodega | "auto">) => Record<string, Bodega | "auto">,
  ) =>
    setCambios((c) => ({ base: initialLots, m: f(c.base === initialLots ? c.m : {}) }));

  // Deep link from the command palette (?lot=<id>).
  const searchParams = useSearchParams();
  React.useEffect(() => {
    const lotId = searchParams.get("lot");
    if (!lotId) return;
    const l = initialLots.find((x) => x.id === lotId);
    if (l) setSelected(l);
    router.replace("/inventario");
  }, [searchParams, initialLots, router]);

  // Keep the selected lot in sync with refreshed data.
  const selectedId = selected?.id;
  const liveSelected = selectedId
    ? initialLots.find((l) => l.id === selectedId) ?? null
    : null;

  const lotes = React.useMemo(
    () => initialLots.map((l) => ({ ...l, bodega: bodegaDe(l) })),
    [initialLots, bodegaDe],
  );
  const resumen = React.useMemo(() => resumenPorBodega(lotes), [lotes]);
  const flujo = React.useMemo(() => flujoPorBodega(lotes, resumen.filas), [lotes, resumen]);
  const sinAsignar = resumen.filas.find((f) => f.bodega === null)?.lotes ?? 0;

  const enVista = React.useMemo(
    () =>
      lotes.filter((l) =>
        vista === "todas" ? true : vista === "sin" ? l.bodega === null : l.bodega === vista,
      ),
    [lotes, vista],
  );
  const totals = React.useMemo(() => {
    const withStock = enVista.filter((l) => l.qty_available_kg > 0 || l.proceso_etapa).length;
    return { withStock, count: enVista.length };
  }, [enVista]);

  const lotesConSaldo = React.useMemo<LoteConSaldo[]>(
    () =>
      lotes
        .filter((l) => l.source === "crm" && l.qty_available_kg > 0.0005)
        .map((l) => ({
          id: l.id,
          nombre: `${l.codigo_nuevo ?? l.code} · ${formatNumber(l.qty_available_kg, 1)} kg`,
          bodega: l.bodega,
          disponible: disponibleDeClases(l),
        })),
    [lotes],
  );

  async function confirmarCorte() {
    setCortando(true);
    const r = await pasarCargaAlCrm();
    setCortando(false);
    if (!r.ok) {
      toast({ tone: "error", title: "No se pudo pasar al CRM", description: r.error });
      return;
    }
    setCorte(false);
    toast({ tone: "success", title: "La carga ya es desde el CRM", description: r.detalle });
    router.refresh();
  }

  async function cambiarBodega(l: InventoryLot, valor: string) {
    const bodega = esBodega(valor) ? valor : null;
    setPendiente((p) => ({ ...p, [l.id]: bodega ?? "auto" }));
    const res = await asignarBodega([l.id], bodega);
    if (!res.ok) {
      setPendiente((p) => {
        const { [l.id]: _, ...resto } = p;
        void _;
        return resto;
      });
      toast({ tone: "error", title: "No se pudo cambiar la bodega", description: res.error });
      return;
    }
    router.refresh();
  }

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return enVista.filter((l) => {
      // La baba en proceso (Cauca) no tiene saldo seco todavía, pero está ahí.
      if (onlyAvailable && l.qty_available_kg <= 0 && !l.proceso_etapa) return false;
      if (!q) return true;
      return `${l.code} ${l.codigo_nuevo ?? ""} ${l.proveedor ?? ""} ${l.origin ?? ""} ${l.municipio ?? ""} ${l.departamento ?? ""} ${l.quality ?? ""} ${l.remision ?? ""} ${l.recepcion ?? ""} ${l.odc ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [enVista, query, onlyAvailable]);

  const hiddenByFilter = onlyAvailable ? totals.count - totals.withStock : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventario"
        description="Disponible por bodega (Cauca, Bogotá, Nilo) y por tipo de cacao, lote por lote."
        actions={
          modoCrm && (canWrite || puedeSalida) ? (
            <div className="flex flex-wrap gap-2">
              {puedeSalida && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSalida({ abierta: true, lote: null })}
                >
                  <LogOut className="h-4 w-4" />
                  Nueva salida
                </Button>
              )}
              {canWrite && (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Nuevo ingreso
                </Button>
              )}
            </div>
          ) : undefined
        }
      />

      {!modoCrm && (
        <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-bg-subtle/50 px-4 py-3 sm:flex-row sm:items-center">
          <FileSpreadsheet className="hidden h-5 w-5 shrink-0 text-fg-subtle sm:block" />
          <div className="flex-1 space-y-1">
            <p className="text-sm text-fg-muted">
              El inventario todavía se carga en los archivos de bodega y llega aquí cada mañana a las
              6:00, o cuando alguien toca «Actualizar ahora». Cuando la bodega deje de usarlos, un
              administrador pasa la carga al CRM: desde ahí los ingresos, salidas y mermas se
              registran aquí.
            </p>
            <UltimaLectura ultima={ultimaLectura} />
          </div>
          <Button size="sm" variant="secondary" loading={actualizando} onClick={actualizar}>
            {!actualizando && <RefreshCw className="h-4 w-4" />}
            {actualizando ? "Leyendo los archivos…" : "Actualizar ahora"}
          </Button>
          {esAdmin && (
            <Button size="sm" variant="secondary" onClick={() => setCorte(true)}>
              <ArrowRightLeft className="h-4 w-4" />
              Pasar la carga al CRM
            </Button>
          )}
        </div>
      )}

      <ResumenBodegas
        filas={resumen.filas}
        total={resumen.total}
        vista={vista}
        onVista={setVista}
      />

      {flujo
        .filter((f) => vista === "todas" || vista === (f.bodega ?? "sin"))
        .map((f) => (
          <FlujoProceso
            key={f.bodega ?? "sin"}
            flujo={f}
            fila={resumen.filas.find((x) => x.bodega === f.bodega)}
            onAbrir={(id) => {
              const l = initialLots.find((x) => x.id === id);
              if (l) setSelected(l);
            }}
            onVerBodega={() => setVista(f.bodega ?? "sin")}
          />
        ))}

      {/* Filtros fijos arriba al bajar (revisión del 2026-10-30): el título y
          los totales se van, los filtros y los encabezados de la tabla quedan.
          Fondo opaco. ScrollFijo la encuentra por data-fijo-encima y se para
          bajo ella. En celular no se fija. */}
      <BarraFija className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Bodega">
          {(["todas", ...BODEGAS, "sin"] as Vista[]).map((v) => {
            if (v === "sin" && sinAsignar === 0) return null;
            return (
              <button
                key={v}
                role="tab"
                aria-selected={vista === v}
                onClick={() => setVista(v)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  vista === v
                    ? "bg-accent text-accent-fg"
                    : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
                )}
              >
                {nombreVista(v)}
                {v === "sin" && <span className="ml-1 font-mono tnum opacity-70">{sinAsignar}</span>}
              </button>
            );
          })}
        </div>
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar código, proveedor, municipio, departamento, remisión…"
            className="pl-9"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-fg-muted">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Solo con saldo en bodega
          {hiddenByFilter > 0 && (
            <span className="text-xs text-fg-subtle">
              ({hiddenByFilter} en cero {hiddenByFilter === 1 ? "oculto" : "ocultos"})
            </span>
          )}
        </label>
      </BarraFija>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Boxes className="h-6 w-6" />}
          title={
            onlyAvailable
              ? `Sin lotes con saldo${vista === "todas" ? "" : ` en ${nombreVista(vista)}`}`
              : "Sin lotes"
          }
          description={
            onlyAvailable
              ? "Ningún lote coincide y tiene saldo en bodega."
              : undefined
          }
          action={
            onlyAvailable ? (
              <Button variant="secondary" size="sm" onClick={() => setOnlyAvailable(false)}>
                Ver todos los lotes
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
        {/* Mobile: cards */}
        <ul className="space-y-2 sm:hidden">
          {filtered.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => setSelected(l)}
                className="flex w-full flex-col gap-2 rounded-[var(--radius-md)] border border-border bg-surface p-3 text-left shadow-[var(--shadow-soft-sm)] active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 flex-1 break-all font-mono text-xs text-fg">
                    {l.codigo_nuevo ?? l.code}
                  </span>
                  <Badge tone={l.bodega ? "neutral" : "warn"}>
                    {l.bodega ? NOMBRE_BODEGA[l.bodega] : "—"}
                  </Badge>
                  {l.needs_review && <Badge tone="warn">verificar</Badge>}
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div className="text-xs text-fg-subtle">
                    {l.entry_date ? formatDate(l.entry_date) : "—"}
                    {l.quality ? ` · ${l.quality}` : ""}
                    {etiquetaProceso(l) ? ` · ${etiquetaProceso(l)}` : ""}
                    {l.proveedor ? ` · ${l.proveedor}` : ""}
                    {(l.municipio || l.departamento) && (
                      <div className="mt-0.5">
                        {[l.municipio, l.departamento].filter(Boolean).map((x) => nombrePropio(x!)).join(", ")}
                      </div>
                    )}
                    <div className="mt-0.5 font-mono tnum">
                      In {formatNumber(l.qty_in_kg)} · Out {formatNumber(l.qty_out_kg)}
                      {l.purchase_price_cop_kg ? ` · ${formatCOP(l.purchase_price_cop_kg)}/kg` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-lg font-semibold tnum text-fg">
                      {formatNumber(l.qty_available_kg)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wide text-fg-subtle">
                      disponible kg
                    </div>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>

        {/* Desktop: table. Scroll propio para que la fila de encabezados quede
            fija al bajar (con overflow-x, un sticky no se pega al scroll de la
            página). */}
        <ScrollFijo className="hidden rounded-[var(--radius-lg)] border border-border bg-surface sm:block">
          <table className="w-full min-w-[1080px] text-sm">
            <thead>
              {/* Cada th fijo con fondo; el borde va como sombra porque el de la
                  fila no viaja con un th fijo. */}
              <tr className="text-xs uppercase tracking-wide text-fg-subtle [&>th]:sticky [&>th]:top-0 [&>th]:z-10 [&>th]:bg-surface [&>th]:shadow-[inset_0_-1px_0_var(--color-border)]">
                <th className="px-4 py-3 text-left font-medium">Código</th>
                <th className="px-4 py-3 text-left font-medium">Ingreso</th>
                <th className="px-4 py-3 text-left font-medium">Proveedor</th>
                <th className="px-4 py-3 text-left font-medium">Origen</th>
                <th className="px-4 py-3 text-left font-medium">Remisión</th>
                <th className="px-4 py-3 text-right font-medium">Ingresada</th>
                <th className="px-4 py-3 text-right font-medium">Salida</th>
                <th className="px-4 py-3 text-right font-medium">Disponible</th>
                <th className="px-4 py-3 text-right font-medium">COP/kg</th>
                <th className="px-4 py-3 text-left font-medium">Clasificación</th>
                <th className="px-4 py-3 text-left font-medium">Bodega</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => setSelected(l)}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-bg-subtle/50"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-fg" title={l.code}>
                      {l.codigo_nuevo ?? l.code}
                    </span>
                    {l.needs_review && (
                      <Badge tone="warn" className="ml-2 align-middle">
                        verificar
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-fg-subtle">
                    {l.entry_date ? formatDate(l.entry_date) : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-fg-muted">{l.proveedor ?? "—"}</td>
                  <td className="max-w-[220px] px-4 py-3 text-xs">
                    <Origen municipio={l.municipio} departamento={l.departamento} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-fg-subtle">
                    {l.remision ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tnum text-fg-muted">
                    {formatNumber(l.qty_in_kg)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tnum text-fg-muted">
                    {formatNumber(l.qty_out_kg)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tnum font-semibold text-fg">
                    {formatNumber(l.qty_available_kg)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tnum text-fg-muted">
                    {l.purchase_price_cop_kg ? formatCOP(l.purchase_price_cop_kg) : "—"}
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    <span className="inline-flex items-center gap-2">
                      {l.quality ?? (l.proceso_etapa ? "Baba" : "—")}
                      {etiquetaProceso(l) && <Badge tone="info">{etiquetaProceso(l)}</Badge>}
                      {l.cadmio && (
                        <Badge tone={/alto/i.test(l.cadmio) ? "danger" : "neutral"}>
                          Cd {l.cadmio.toLowerCase()}
                        </Badge>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-2" onClick={(e) => e.stopPropagation()}>
                    {canWrite ? (
                      <Select
                        aria-label={`Bodega de ${l.codigo_nuevo ?? l.code}`}
                        value={esManual(l) ? (l.bodega ?? "auto") : "auto"}
                        onChange={(e) => void cambiarBodega(l, e.target.value)}
                        className="h-8 w-40 text-xs"
                      >
                        <option value="auto">
                          {NOMBRE_BODEGA[bodegaAutomatica(l).bodega]} ·{" "}
                          {bodegaAutomatica(l).origen === "hoja" ? "según hoja" : "por confirmar"}
                        </option>
                        {BODEGAS.map((b) => (
                          <option key={b} value={b}>
                            {NOMBRE_BODEGA[b]}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <span className="text-xs text-fg-muted">
                        {l.bodega ? NOMBRE_BODEGA[l.bodega] : "—"}
                        {!esManual(l) && (
                          <span className="text-fg-subtle">
                            {" "}
                            · {bodegaAutomatica(l).origen === "hoja" ? "según hoja" : "por confirmar"}
                          </span>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollFijo>
        </>
      )}

      <LotDetail
        lot={liveSelected}
        open={selected !== null}
        canWrite={canWrite}
        puedeSalida={puedeSalida}
        modoCrm={modoCrm}
        onClose={() => setSelected(null)}
        onEditar={(l) => {
          setSelected(null);
          setEditing(l);
          setFormOpen(true);
        }}
        onSalida={(id) => {
          setSelected(null);
          setSalida({ abierta: true, lote: id });
        }}
        onChanged={() => router.refresh()}
      />

      <IngresoForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        lote={editing}
        proveedores={proveedores}
        onGuardado={() => {
          setFormOpen(false);
          router.refresh();
        }}
      />

      <SalidaForm
        open={salida.abierta}
        onClose={() => setSalida({ abierta: false, lote: null })}
        lotes={lotesConSaldo}
        destinos={destinos}
        loteInicial={salida.lote}
        onGuardado={() => {
          setSalida({ abierta: false, lote: null });
          router.refresh();
        }}
      />

      <Modal
        open={corte}
        onClose={() => setCorte(false)}
        title="Pasar la carga del inventario al CRM"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCorte(false)}>
              Cancelar
            </Button>
            <Button onClick={confirmarCorte} loading={cortando}>
              Pasar al CRM
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-fg-muted">
          <p>
            Desde ese momento el Excel de bodega deja de llegar al CRM: los ingresos, salidas,
            mermas y selecciones se registran aquí. <strong className="text-fg">No se puede
            deshacer desde la aplicación.</strong>
          </p>
          <p>
            Cada lote conserva el saldo que tiene hoy por clase. Lo que el archivo no detallaba
            (merma, selección) queda como un «saldo de apertura» en su historial.
          </p>
          <p>Hazlo cuando la bodega ya no vaya a anotar en el Excel, para no contar nada dos veces.</p>
        </div>
      </Modal>
    </div>
  );
}

function nombreVista(v: Vista): string {
  return v === "todas" ? "Consolidado" : v === "sin" ? "Sin asignar" : NOMBRE_BODEGA[v];
}

/**
 * Lote del Cauca que todavía es baba: «en fermentación · 2.394 kg» (kilos de
 * baba, no secos). Nulo si ya está en bodega.
 */
function etiquetaProceso(l: InventoryLot): string | null {
  if (l.proceso_etapa !== "fermentacion" && l.proceso_etapa !== "secado") return null;
  const etapa = l.proceso_etapa === "fermentacion" ? "en fermentación" : "secando";
  return `${etapa} · ${formatNumber(l.proceso_kg)} kg baba`;
}

/**
 * «GUACHENÉ» → «Guachené»; «Ruta 3 - GUACHENE - VILLA RICA» → «Ruta 3 - Guachene
 * - Villa Rica». Los archivos escriben en mayúsculas sostenidas; en la tabla
 * se lee mejor así y la búsqueda no distingue.
 */
const CONECTORES = new Set(["de", "del", "la", "las", "los", "el", "y"]);
function nombrePropio(v: string): string {
  return v
    .trim()
    .toLocaleLowerCase("es-CO")
    .replace(/(^|[\s(-])(\p{L}+)/gu, (_, sep: string, palabra: string, i: number) =>
      // «Santander de Quilichao», pero «La Belleza» (al comienzo va en mayúscula).
      i > 0 && CONECTORES.has(palabra)
        ? sep + palabra
        : sep + palabra.charAt(0).toLocaleUpperCase("es-CO") + palabra.slice(1),
    );
}

/** Origen del lote: municipio (en el Cauca, la ruta) y debajo el departamento. */
function Origen({ municipio, departamento }: { municipio: string | null; departamento: string | null }) {
  if (!municipio && !departamento) return <span className="text-fg-subtle">—</span>;
  return (
    <div className="min-w-0">
      {municipio && (
        <div className="truncate text-fg-muted" title={municipio}>
          {nombrePropio(municipio)}
        </div>
      )}
      {departamento && <div className="text-fg-subtle">{nombrePropio(departamento)}</div>}
    </div>
  );
}

/** «Bogotá: hoy 6:00 · Cauca: hoy 11:44»; en rojo el archivo que falló. */
function UltimaLectura({ ultima }: { ultima: Record<"bogota" | "cauca", { en: string; ok: boolean } | null> }) {
  // Hora de Colombia fija: el servidor corre en UTC y el navegador no, y si
  // no coinciden React se queja al hidratar.
  const tz = "America/Bogota";
  const dia = (d: Date) => d.toLocaleDateString("es-CO", { timeZone: tz });
  const cuando = (iso: string) => {
    const d = new Date(iso);
    const hora = d.toLocaleTimeString("es-CO", { timeZone: tz, hour: "numeric", minute: "2-digit" });
    if (dia(d) === dia(new Date())) return `hoy ${hora}`;
    const fecha = d.toLocaleDateString("es-CO", { timeZone: tz, day: "numeric", month: "short" });
    return `${fecha} ${hora}`;
  };
  return (
    <p className="text-xs text-fg-subtle">
      Última lectura:{" "}
      {(["bogota", "cauca"] as const).map((a, i) => {
        const u = ultima[a];
        return (
          <span key={a}>
            {i > 0 && " · "}
            {a === "bogota" ? "Bogotá" : "Cauca"}{" "}
            {u == null ? (
              "nunca"
            ) : (
              <span className={cn("font-mono tnum", !u.ok && "text-danger")}>
                {cuando(u.en)}
                {!u.ok && " (falló)"}
              </span>
            )}
          </span>
        );
      })}
    </p>
  );
}

/**
 * Disponible por bodega × tipo. Es la vista consolidada y, a la vez, el
 * selector: tocar una fila filtra los lotes de esa bodega.
 */
function ResumenBodegas({
  filas,
  total,
  vista,
  onVista,
}: {
  filas: FilaResumen[];
  total: FilaResumen;
  vista: Vista;
  onVista: (v: Vista) => void;
}) {
  const kg = (v: number) => (Math.abs(v) < 0.5 ? "—" : formatNumber(v));
  // Las categorías del archivo que tienen algo. Las que están en cero en todas
  // las bodegas se nombran abajo en vez de ocupar una columna vacía.
  const columnas = CLASES_TABLERO.filter((c) => Math.abs(total.clases[c]) >= 0.5);
  const enCero = CLASES_TABLERO.filter((c) => c !== "baba" && !columnas.includes(c));
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warehouse className="h-4 w-4 text-fg-subtle" />
          Disponible por bodega
        </CardTitle>
        <span className="font-mono text-xs text-fg-subtle tnum">kg</span>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-fg-subtle">
              <th className="px-5 py-2.5 text-left font-medium">Bodega</th>
              {columnas.map((c) => (
                <th key={c} className="px-4 py-2.5 text-right font-medium">
                  {NOMBRE_CLASE_TABLERO[c]}
                </th>
              ))}
              <th className="px-5 py-2.5 text-right font-medium">Total</th>
              <th
                className="px-5 py-2.5 text-right font-medium"
                title="Precio de compra promedio, ponderado por los kilos disponibles"
              >
                COP/kg
              </th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => {
              const v: Vista = f.bodega ?? "sin";
              const activa = vista === v;
              return (
                <tr
                  key={v}
                  onClick={() => onVista(activa ? "todas" : v)}
                  aria-selected={activa}
                  className={cn(
                    "cursor-pointer border-b border-border transition-colors hover:bg-bg-subtle/50",
                    activa && "bg-accent-soft/40",
                  )}
                >
                  <td className="px-5 py-2.5">
                    <span className={cn("font-medium", f.bodega ? "text-fg" : "text-warn")}>
                      {nombreVista(v)}
                    </span>
                    <span className="ml-2 font-mono text-xs text-fg-subtle tnum">
                      {f.lotes} {f.lotes === 1 ? "lote" : "lotes"}
                    </span>
                  </td>
                  {columnas.map((c) => (
                    <td key={c} className="px-4 py-2.5 text-right font-mono tnum text-fg-muted">
                      {kg(f.clases[c])}
                    </td>
                  ))}
                  <td className="px-5 py-2.5 text-right font-mono font-semibold tnum text-fg">
                    {kg(f.total)}
                  </td>
                  <ValorKg fila={f} />
                </tr>
              );
            })}
            <tr
              onClick={() => onVista("todas")}
              className={cn(
                "cursor-pointer bg-bg-subtle/40 transition-colors hover:bg-bg-subtle/70",
                vista === "todas" && "bg-accent-soft/40",
              )}
            >
              <td className="px-5 py-3 font-semibold text-fg">Consolidado</td>
              {columnas.map((c) => (
                <td key={c} className="px-4 py-3 text-right font-mono font-semibold tnum text-fg">
                  {kg(total.clases[c])}
                </td>
              ))}
              <td className="px-5 py-3 text-right font-mono text-base font-semibold tnum text-fg">
                {kg(total.total)}
              </td>
              <ValorKg fila={total} fuerte />
            </tr>
          </tbody>
        </table>
      </div>
      <p className="border-t border-border px-5 py-2.5 text-xs text-fg-subtle">
        Las columnas son las del archivo de bodega
        {enCero.length > 0 &&
          ` (${enCero.map((c) => NOMBRE_CLASE_TABLERO[c]).join(", ")}: sin saldo)`}
        {" · COP/kg = precio de compra (base + bonificación) promedio, ponderado por los kilos disponibles; los lotes sin precio no entran y el % dice cuántos kilos sí lo traen"}
        {" · Cada archivo es su bodega: lo del archivo de Bogotá está en Bogotá y lo del Cauca, en el Cauca, salvo que se elija otra a mano"}
      </p>
    </Card>
  );
}

/**
 * Complemento del Cauca (2026-12-07): cuánto hay en cada paso del beneficio
 * —baba fermentando, secando y grano seco en bodega— y qué lotes, del que
 * lleva más días al más nuevo. Baba y seco no se suman: son kilos distintos.
 */
function FlujoProceso({
  flujo,
  fila,
  onAbrir,
  onVerBodega,
}: {
  flujo: FlujoBodega;
  fila: FilaResumen | undefined;
  onAbrir: (id: string) => void;
  onVerBodega: () => void;
}) {
  const hoy = new Date();
  const nombre = nombreVista(flujo.bodega ?? "sin");
  const clases = fila
    ? CLASES_TABLERO.filter((c) => Math.abs(fila.clases[c]) >= 0.5)
    : [];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Boxes className="h-4 w-4 text-fg-subtle" />
          {nombre}: de la baba a la bodega
        </CardTitle>
        <span
          className="text-right text-xs text-fg-subtle"
          title="Lo seco en bodega más lo que se espera que salga de fermentación y secado"
        >
          Seco esperado en total{" "}
          <span className="font-mono text-sm font-semibold tnum text-fg">
            ≈ {formatNumber(Math.round(flujo.secoTotalEstimado))}
          </span>{" "}
          kg
        </span>
      </CardHeader>
      <div className="grid gap-px bg-border md:grid-cols-3">
        <ColumnaEtapa
          titulo="Baba en fermentación"
          unidad="kg baba"
          etapa={flujo.fermentacion}
          rendimiento="⅓ de la baba"
          hoy={hoy}
          onAbrir={onAbrir}
          vacio="Nada fermentando"
        />
        <ColumnaEtapa
          titulo="Secando"
          unidad="kg al salir de fermentación"
          etapa={flujo.secado}
          rendimiento="½ del peso al salir de fermentación"
          hoy={hoy}
          onAbrir={onAbrir}
          vacio="Nada secando"
        />
        <section className="flex flex-col gap-3 bg-surface px-5 py-4" aria-label="En bodega">
          <Encabezado titulo="En bodega (seco)" kg={flujo.enBodega} unidad="kg seco" />
          <p className="text-xs text-fg-subtle">
            {flujo.lotesEnBodega} {flujo.lotesEnBodega === 1 ? "lote" : "lotes"} con saldo
          </p>
          {clases.length > 0 && fila && (
            <ul className="space-y-1 text-sm">
              {clases.map((c) => (
                <li key={c} className="flex justify-between gap-3">
                  <span className="text-fg-muted">{NOMBRE_CLASE_TABLERO[c]}</span>
                  <span className="font-mono tnum text-fg">{formatNumber(fila.clases[c])}</span>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={onVerBodega}
            className="mt-auto inline-flex items-center gap-1 self-start rounded-[var(--radius-sm)] text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Ver lotes de {nombre}
            <ChevronRight className="h-3 w-3" />
          </button>
        </section>
      </div>
      <p className="border-t border-border px-5 py-2.5 text-xs text-fg-subtle">
        Fermentación y secado van en kilos de baba (al entrar a fermentación, o al salir de ella
        si ya está secando); bodega va en grano seco. Por eso no se suman tal cual: el seco esperado usa la regla
        del archivo (un tercio de la baba, que equivale a la mitad del peso al salir de
        fermentación); en los 102 lotes ya terminados salió un poco más (34,7 % y 51,9 %). · En el
        Cauca se paga la baba: el costo del kilo seco es lo pagado (precio × kg de baba) ÷ el
        peso final en seco, ≈ 3 veces el precio de la baba. Un lote pasa a bodega
        cuando el archivo le pone fecha de salida de secado y lo clasifica · Los días cuentan
        desde que entró a la etapa.
      </p>
    </Card>
  );
}

/** «baba-de-primera» (clave normalizada del archivo) → «Baba de primera». */
function nombreVariante(v: string): string {
  const t = v.replace(/-/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function Encabezado({ titulo, kg, unidad }: { titulo: string; kg: number; unidad: string }) {
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{titulo}</h3>
      <p className="mt-1 font-mono text-2xl font-semibold tnum text-fg">
        {Math.abs(kg) < 0.5 ? "—" : formatNumber(kg)}
        <span className="ml-1.5 font-sans text-xs font-normal text-fg-subtle">{unidad}</span>
      </p>
    </div>
  );
}

function ColumnaEtapa({
  titulo,
  unidad,
  etapa,
  rendimiento,
  hoy,
  onAbrir,
  vacio,
}: {
  titulo: string;
  unidad: string;
  etapa: Etapa;
  rendimiento: string;
  hoy: Date;
  onAbrir: (id: string) => void;
  vacio: string;
}) {
  const dias = (d: string | null) => diasDesde(d, hoy);
  const masViejo = etapa.lotes.length > 0 ? dias(etapa.lotes[0].desde) : null;
  return (
    <section className="flex flex-col gap-3 bg-surface px-5 py-4" aria-label={titulo}>
      <Encabezado titulo={titulo} kg={etapa.kg} unidad={unidad} />
      {etapa.kg >= 0.5 && (
        <p className="-mt-2 text-xs text-fg-muted">
          ≈ <span className="font-mono tnum">{formatNumber(Math.round(etapa.secoEstimado))}</span> kg
          seco esperados ({rendimiento})
        </p>
      )}
      {etapa.costoSecoEstimado != null && (
        <p
          className="-mt-2 text-xs text-fg-muted"
          title="Lo pagado por la baba de estos lotes ÷ el seco que se espera que salga"
        >
          Pagado <span className="font-mono tnum">{formatCOP(etapa.pagado)}</span> · costo seco ≈{" "}
          <span className="font-mono tnum text-fg">{formatCOP(etapa.costoSecoEstimado)}</span>/kg
        </p>
      )}
      {etapa.lotes.length === 0 ? (
        <p className="text-sm text-fg-subtle">{vacio}</p>
      ) : (
        <>
          <p className="text-xs text-fg-subtle">
            {etapa.lotes.length} {etapa.lotes.length === 1 ? "lote" : "lotes"}
            {masViejo != null && ` · el más antiguo lleva ${masViejo} ${masViejo === 1 ? "día" : "días"}`}
          </p>
          <ul className="-mx-2 space-y-0.5">
            {etapa.lotes.map((l) => {
              const d = dias(l.desde);
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onAbrir(l.id)}
                    className="flex w-full items-baseline gap-3 rounded-[var(--radius-sm)] px-2 py-1 text-left text-sm transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    title={l.desde ? `Desde el ${formatDate(l.desde)}` : "Sin fecha de entrada"}
                  >
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted">
                      {l.code}
                      {l.variante && (
                        <span className="font-sans text-fg-subtle"> · {nombreVariante(l.variante)}</span>
                      )}
                    </span>
                    <span className="font-mono tnum text-fg">{formatNumber(l.kg)}</span>
                    <span className="w-10 text-right font-mono text-xs tnum text-fg-subtle">
                      {d == null ? "—" : `${d} d`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

/**
 * Celda de valor por kg del resumen. Si no todos los kilos traen precio, lo
 * dice: un promedio de 2 lotes sobre 20 t no es el valor de la bodega.
 */
function ValorKg({ fila, fuerte }: { fila: FilaResumen; fuerte?: boolean }) {
  const v = valorPorKg(fila);
  const cob = coberturaPrecio(fila);
  return (
    <td
      className={cn(
        "px-5 text-right font-mono tnum",
        fuerte ? "py-3 font-semibold text-fg" : "py-2.5 text-fg-muted",
      )}
    >
      {v == null ? (
        <span className="text-fg-subtle">{fila.total > 0 ? "sin precio" : "—"}</span>
      ) : (
        <>
          {formatCOP(v)}
          {cob < 0.995 && (
            <span
              className="block text-[10px] font-normal text-warn"
              title={`${formatNumber(fila.kgConPrecio)} de ${formatNumber(fila.total)} kg traen precio`}
            >
              {Math.round(cob * 100)} % con precio
            </span>
          )}
        </>
      )}
    </td>
  );
}
