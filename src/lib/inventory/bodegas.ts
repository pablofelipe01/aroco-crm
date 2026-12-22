/**
 * Bodegas (centros de costo) y tipos de cacao del inventario.
 *
 * Acordado en la reunión de 2026-11: tres centros de costo separados —Cauca,
 * Bogotá y Nilo— con vista consolidada y detalle por bodega, y el detalle en
 * cuatro tipos: Orgánico, Primera, Segunda y Baba.
 *
 * El archivo de bodega clasifica en ocho calidades (todas de cacao SECO). El
 * cruce, confirmado por Pablo el 2026-11-06:
 *   Primera  = Premium + Estándar + Fairtrade + Rainforest
 *   Segunda  = Corriente + Corriente C + Pasilla
 *   Orgánico = Orgánico
 *   Baba     = cacao en baba (fresco); el archivo no lo trae, entra por el CRM
 *
 * La bodega física (dónde está el grano HOY, no de dónde vino) se decide así
 * desde 0115 (acta 2026-11-17: 888 kg del Cauca en Bogotá salían bajo Cauca):
 *   1. la elegida a mano en el CRM (bodega_por), siempre;
 *   2. la columna «BODEGA» del archivo (`bodega_hoja`);
 *   3. si no hay ninguna, la regla por origen de 0114 (`bodegaPorOrigen`),
 *      que es solo un estimado y la vista marca «por confirmar».
 */

export const BODEGAS = ["cauca", "bogota", "nilo"] as const;
export type Bodega = (typeof BODEGAS)[number];

export const NOMBRE_BODEGA: Record<Bodega, string> = {
  cauca: "Cauca",
  bogota: "Bogotá",
  nilo: "Nilo",
};

export function esBodega(v: unknown): v is Bodega {
  return typeof v === "string" && (BODEGAS as readonly string[]).includes(v);
}

/**
 * La regla de bodega automática (Pablo, 2026-11-06): Cauca → Cauca;
 * Cundinamarca y Tolima → Nilo; lo demás → Bogotá. Sin departamento, se mira
 * el segundo tramo del código (CO-CAU-…). Debe coincidir con la función SQL
 * inventario_bodega_por_origen (0114).
 */
export function bodegaPorOrigen(departamento: string | null | undefined, code?: string | null): Bodega {
  const d = (departamento ?? "").trim().toUpperCase();
  const seg = ((code ?? "").split("-")[1] ?? "").trim().toUpperCase();
  if (d.startsWith("CAUCA")) return "cauca";
  if (d.startsWith("CUNDINAMARCA") || d.startsWith("TOLIMA")) return "nilo";
  if (d) return "bogota";
  if (seg.startsWith("CAU")) return "cauca";
  if (seg.startsWith("CUN") || seg.startsWith("TOL")) return "nilo";
  return "bogota";
}

/**
 * Lee la celda «BODEGA» del archivo: «Cauca», «BOGOTÁ», «El Nilo»… Lo que no
 * se reconozca queda nulo (y el lote cae a la regla por origen) en vez de
 * adivinar.
 */
export function leerBodega(v: string | null | undefined): Bodega | null {
  const t = (v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/^(bodega\s+)?(el\s+)?/, "");
  if (t.startsWith("cauca")) return "cauca";
  if (t.startsWith("bogota")) return "bogota";
  if (t.startsWith("nilo")) return "nilo";
  return null;
}

export type OrigenBodega = "manual" | "hoja" | "estimada";

/**
 * La bodega que toma un lote sin elección manual: la de la hoja si la trae, y
 * si no, el estimado por origen. Igual que el trigger inventario_tr_bodega.
 */
export function bodegaAutomatica(l: {
  bodega_hoja?: string | null;
  departamento: string | null;
  code: string | null;
}): { bodega: Bodega; origen: Exclude<OrigenBodega, "manual"> } {
  return esBodega(l.bodega_hoja)
    ? { bodega: l.bodega_hoja, origen: "hoja" }
    : { bodega: bodegaPorOrigen(l.departamento, l.code), origen: "estimada" };
}

export const TIPOS = ["organico", "primera", "segunda", "baba"] as const;
export type Tipo = (typeof TIPOS)[number];

export const NOMBRE_TIPO: Record<Tipo, string> = {
  organico: "Orgánico",
  primera: "Primera",
  segunda: "Segunda",
  baba: "Baba",
};

export type PorTipo = Record<Tipo, number>;

/** Las columnas de disponible por clasificación que mira la agrupación. */
export type DisponiblePorClase = {
  qty_avail_premium_kg: number | null;
  qty_avail_estandar_kg: number | null;
  qty_avail_corriente_kg: number | null;
  qty_avail_corriente_c_kg: number | null;
  qty_avail_fairtrade_kg: number | null;
  qty_avail_rainforest_kg: number | null;
  qty_avail_organico_kg: number | null;
  qty_avail_pasilla_kg: number | null;
  /** Solo existe desde 0113; los lotes del archivo no la traen. */
  qty_avail_baba_kg?: number | null;
  /** Columna «CADMIO» del archivo (ALTO/BAJO); parte el Premium del tablero. */
  cadmio?: string | null;
};

export type NivelCadmio = "alto" | "bajo";

/**
 * «ALTO» / « Bajo » → nivel. Solo la palabra sola (sin importar mayúsculas ni
 * espacios): «ALTO/BAJO», «alto - bajo» o «MIXTO» van a sin asignar, para que
 * un lote mezclado no quede como alto sin que nadie lo note (2026-12-07).
 */
export function nivelCadmio(v: string | null | undefined): NivelCadmio | null {
  const t = (v ?? "").trim().toLowerCase();
  if (t === "alto") return "alto";
  if (t === "bajo") return "bajo";
  return null;
}

const n = (v: number | null | undefined) => Number(v) || 0;

/**
 * Por debajo de esto un saldo es sobra de redondeo, no cacao: la remisión 2486
 * del Cauca salió completa y quedó en 0,01 kg (281,02 − 273,17 − 7,84) porque
 * el archivo redondea salida y merma por separado (2026-12-22).
 */
export const SALDO_MINIMO_KG = 0.05;

/** ¿Queda cacao de verdad en el lote? */
export function tieneSaldo(l: { qty_available_kg: number | null }): boolean {
  return n(l.qty_available_kg) >= SALDO_MINIMO_KG;
}

export function tipoVacio(): PorTipo {
  return { organico: 0, primera: 0, segunda: 0, baba: 0 };
}

/** Disponible de un lote agrupado en los cuatro tipos. */
export function disponiblePorTipo(l: DisponiblePorClase): PorTipo {
  return {
    organico: n(l.qty_avail_organico_kg),
    primera:
      n(l.qty_avail_premium_kg) +
      n(l.qty_avail_estandar_kg) +
      n(l.qty_avail_fairtrade_kg) +
      n(l.qty_avail_rainforest_kg),
    segunda: n(l.qty_avail_corriente_kg) + n(l.qty_avail_corriente_c_kg) + n(l.qty_avail_pasilla_kg),
    baba: n(l.qty_avail_baba_kg),
  };
}

export const totalTipos = (t: PorTipo) => TIPOS.reduce((s, k) => s + t[k], 0);

/**
 * Las categorías del tablero, con los MISMOS títulos del archivo de bodega
 * (reunión 2026-12-01): agrupar en Primera/Segunda hacía que Premium y
 * Estándar salieran sumados y nadie pudiera cuadrar contra el archivo. Baba
 * al final: solo existe en lo cargado desde el CRM.
 *
 * El Premium va partido por cadmio (2026-12-07): bajo, alto y sin asignar
 * (el archivo deja la casilla vacía), porque se vende distinto.
 */
export const CLASES_TABLERO = [
  "premium_bajo_cd",
  "premium_alto_cd",
  "premium_sin_cd",
  "estandar",
  "corriente",
  "corriente_c",
  "fairtrade",
  "rainforest",
  "organico",
  "pasilla",
  "baba",
] as const;
export type ClaseTablero = (typeof CLASES_TABLERO)[number];
export type PorClaseTablero = Record<ClaseTablero, number>;

export const NOMBRE_CLASE_TABLERO: Record<ClaseTablero, string> = {
  premium_bajo_cd: "Premium bajo Cd",
  premium_alto_cd: "Premium alto Cd",
  premium_sin_cd: "Premium Cd sin asignar",
  estandar: "Estándar",
  corriente: "Corriente",
  corriente_c: "Corriente C",
  fairtrade: "Fairtrade",
  rainforest: "Rainforest",
  organico: "Orgánico",
  pasilla: "Pasilla",
  baba: "Baba",
};

export function claseVacia(): PorClaseTablero {
  return Object.fromEntries(CLASES_TABLERO.map((c) => [c, 0])) as PorClaseTablero;
}

/** Disponible de un lote por cada categoría del archivo. */
export function disponiblePorClase(l: DisponiblePorClase): PorClaseTablero {
  const premium = n(l.qty_avail_premium_kg);
  const cd = nivelCadmio(l.cadmio);
  return {
    premium_bajo_cd: cd === "bajo" ? premium : 0,
    premium_alto_cd: cd === "alto" ? premium : 0,
    premium_sin_cd: cd == null ? premium : 0,
    estandar: n(l.qty_avail_estandar_kg),
    corriente: n(l.qty_avail_corriente_kg),
    corriente_c: n(l.qty_avail_corriente_c_kg),
    fairtrade: n(l.qty_avail_fairtrade_kg),
    rainforest: n(l.qty_avail_rainforest_kg),
    organico: n(l.qty_avail_organico_kg),
    pasilla: n(l.qty_avail_pasilla_kg),
    baba: n(l.qty_avail_baba_kg),
  };
}

/** Kilos de baba que todavía están en proceso (archivo del Cauca, 0123). */
export type EnProceso = { fermentacion: number; secado: number };

export type FilaResumen = {
  bodega: Bodega | null;
  tipos: PorTipo;
  /** El mismo disponible, por categoría del archivo. */
  clases: PorClaseTablero;
  /** Baba en fermentación o secando: NO suma al total (no es grano seco). */
  proceso: EnProceso;
  total: number;
  lotes: number;
  /** Σ kg disponibles × precio de compra, solo de los lotes que traen precio. */
  valor: number;
  /** Kilos disponibles que sí traen precio: el denominador del valor por kg. */
  kgConPrecio: number;
};

const filaVacia = (bodega: Bodega | null): FilaResumen => ({
  bodega,
  tipos: tipoVacio(),
  clases: claseVacia(),
  proceso: { fermentacion: 0, secado: 0 },
  total: 0,
  lotes: 0,
  valor: 0,
  kgConPrecio: 0,
});

/**
 * Valor por kilogramo de una fila: promedio del precio de compra ponderado por
 * los kilos disponibles. Los lotes sin precio no cuentan como $0 (bajarían el
 * promedio): quedan fuera y `coberturaPrecio` dice cuánto pesan. Nulo si
 * ningún lote de la fila trae precio.
 */
export function valorPorKg(f: Pick<FilaResumen, "valor" | "kgConPrecio">): number | null {
  return f.kgConPrecio > 0 ? f.valor / f.kgConPrecio : null;
}

/** Fracción (0–1) de los kilos de la fila que tienen precio de compra. */
export function coberturaPrecio(f: Pick<FilaResumen, "total" | "kgConPrecio">): number {
  return f.total > 0 ? Math.min(1, f.kgConPrecio / f.total) : 0;
}

/**
 * Resumen por bodega: una fila por bodega (y una para los lotes sin asignar,
 * solo si hay alguno con saldo) más el total consolidado.
 */
export function resumenPorBodega<
  L extends DisponiblePorClase & {
    bodega: string | null;
    purchase_price_cop_kg?: number | null;
    proceso_etapa?: string | null;
    proceso_kg?: number | null;
  },
>(
  lotes: L[],
): { filas: FilaResumen[]; total: FilaResumen } {
  const filas = new Map<Bodega | null, FilaResumen>();
  for (const b of BODEGAS) filas.set(b, filaVacia(b));
  const total = filaVacia(null);

  for (const l of lotes) {
    const b = esBodega(l.bodega) ? l.bodega : null;
    const etapa = l.proceso_etapa;
    const enProceso = n(l.proceso_kg);
    if ((etapa === "fermentacion" || etapa === "secado") && enProceso > 0) {
      if (!filas.has(b)) filas.set(b, filaVacia(b));
      for (const f of [filas.get(b)!, total]) f.proceso[etapa] += enProceso;
    }

    const t = disponiblePorTipo(l);
    const kg = totalTipos(t);
    if (kg <= 0) continue;
    if (!filas.has(b)) filas.set(b, filaVacia(b));
    const c = disponiblePorClase(l);
    const precio = Number(l.purchase_price_cop_kg) || 0;
    for (const f of [filas.get(b)!, total]) {
      for (const k of TIPOS) f.tipos[k] += t[k];
      for (const k of CLASES_TABLERO) f.clases[k] += c[k];
      f.total += kg;
      f.lotes += 1;
      if (precio > 0) {
        f.valor += kg * precio;
        f.kgConPrecio += kg;
      }
    }
  }
  return { filas: [...filas.values()], total };
}

/** Un lote parado en una etapa del beneficio (fermentación o secado). */
export type LoteEnEtapa = {
  id: string;
  code: string;
  variante: string | null;
  kg: number;
  /** Fecha en que entró a la etapa (ISO, solo día). */
  desde: string | null;
};

/**
 * Cuánto grano seco sale de cada etapa (2026-12-07). La regla del archivo del
 * Cauca es «Peso Esperado = tercera parte del peso baba». Comprobado con los
 * 102 lotes que ya terminaron el proceso en el archivo: seco/baba = 34,7 % y
 * seco/peso al salir de fermentación = 51,9 % (la baba pierde un tercio al
 * fermentar). Se usa la regla —⅓ y ½—, un poco por debajo del historial, para
 * no prometer más seco del que sale.
 */
export const RENDIMIENTO_SECO = { fermentacion: 1 / 3, secado: 1 / 2 } as const;

export type Etapa = {
  kg: number;
  /** Grano seco que se espera de estos kilos (`RENDIMIENTO_SECO`). */
  secoEstimado: number;
  /** COP pagados por la baba de la etapa (solo lotes con precio). */
  pagado: number;
  /**
   * Costo estimado del kilo seco que va a salir (0124): lo pagado ÷ el seco
   * esperado de esos mismos lotes. Nulo si ninguno trae precio.
   */
  costoSecoEstimado: number | null;
  lotes: LoteEnEtapa[];
};

/**
 * El camino del cacao en una bodega con beneficio (el Cauca, 2026-12-07):
 * baba en fermentación → secando → grano seco en bodega. Las dos primeras
 * etapas están en kilos de baba y la última en kilos secos; no se suman.
 */
export type FlujoBodega = {
  bodega: Bodega | null;
  fermentacion: Etapa;
  secado: Etapa;
  /** Disponible seco de la bodega (el mismo total del resumen). */
  enBodega: number;
  lotesEnBodega: number;
  /** Seco hoy + el que se espera de fermentación y secado. */
  secoTotalEstimado: number;
};

/**
 * Solo las bodegas que tienen algo en proceso: las que compran seco (Bogotá)
 * no necesitan las tres etapas. Los lotes van del más antiguo al más nuevo
 * —el que lleva más días es el que hay que mirar— y los sin fecha al final.
 */
export function flujoPorBodega<
  L extends {
    id: string;
    code: string;
    variante?: string | null;
    bodega: string | null;
    proceso_etapa?: string | null;
    proceso_kg?: number | null;
    proceso_desde?: string | null;
    precio_pagado_cop_kg?: number | null;
    kg_baba_pagado?: number | null;
  },
>(lotes: L[], filas: FilaResumen[]): FlujoBodega[] {
  // Kilos de la etapa que traen precio, para el denominador del costo.
  const kgConPrecio = new Map<Etapa, number>();
  const porBodega = new Map<Bodega | null, FlujoBodega>();
  for (const l of lotes) {
    const etapa = l.proceso_etapa;
    const kg = n(l.proceso_kg);
    if ((etapa !== "fermentacion" && etapa !== "secado") || kg <= 0) continue;
    const b = esBodega(l.bodega) ? l.bodega : null;
    let f = porBodega.get(b);
    if (!f) {
      const fila = filas.find((x) => x.bodega === b);
      f = {
        bodega: b,
        fermentacion: { kg: 0, secoEstimado: 0, pagado: 0, costoSecoEstimado: null, lotes: [] },
        secado: { kg: 0, secoEstimado: 0, pagado: 0, costoSecoEstimado: null, lotes: [] },
        enBodega: fila?.total ?? 0,
        lotesEnBodega: fila?.lotes ?? 0,
        secoTotalEstimado: 0,
      };
      porBodega.set(b, f);
    }
    f[etapa].kg += kg;
    const precio = n(l.precio_pagado_cop_kg);
    const babaPagada = n(l.kg_baba_pagado);
    if (precio > 0 && babaPagada > 0) {
      f[etapa].pagado += precio * babaPagada;
      kgConPrecio.set(f[etapa], (kgConPrecio.get(f[etapa]) ?? 0) + kg);
    }
    f[etapa].lotes.push({
      id: l.id,
      code: l.code,
      variante: l.variante || null,
      kg,
      desde: l.proceso_desde ?? null,
    });
  }
  const orden = (a: LoteEnEtapa, b: LoteEnEtapa) =>
    a.desde === b.desde ? 0 : a.desde == null ? 1 : b.desde == null ? -1 : a.desde < b.desde ? -1 : 1;
  for (const f of porBodega.values()) {
    f.fermentacion.lotes.sort(orden);
    f.secado.lotes.sort(orden);
    f.fermentacion.secoEstimado = f.fermentacion.kg * RENDIMIENTO_SECO.fermentacion;
    f.secado.secoEstimado = f.secado.kg * RENDIMIENTO_SECO.secado;
    f.secoTotalEstimado = f.enBodega + f.fermentacion.secoEstimado + f.secado.secoEstimado;
    for (const etapa of ["fermentacion", "secado"] as const) {
      const seco = (kgConPrecio.get(f[etapa]) ?? 0) * RENDIMIENTO_SECO[etapa];
      f[etapa].costoSecoEstimado = seco > 0 ? f[etapa].pagado / seco : null;
    }
  }
  return [...porBodega.values()];
}

/**
 * Días de calendario entre `desde` (YYYY-MM-DD) y `hoy`. Nulo sin fecha o si
 * la fecha es futura (una errata del archivo, no un lote que viene en camino).
 */
export function diasDesde(desde: string | null, hoy: Date): number | null {
  if (!desde) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(desde);
  if (!m) return null;
  const inicio = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const fin = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const d = Math.round((fin - inicio) / 86_400_000);
  return d < 0 ? null : d;
}
