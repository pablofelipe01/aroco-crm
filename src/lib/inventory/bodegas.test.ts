import { test } from "node:test";
import assert from "node:assert/strict";
import { bodegaAutomatica, bodegaPorOrigen, coberturaPrecio, diasDesde, flujoPorBodega, nivelCadmio, leerBodega, valorPorKg, disponiblePorTipo, resumenPorBodega, tieneSaldo, totalTipos, type DisponiblePorClase } from "./bodegas";

const lote = (o: Partial<DisponiblePorClase> & { bodega?: string | null }) => ({
  qty_avail_premium_kg: 0,
  qty_avail_estandar_kg: 0,
  qty_avail_corriente_kg: 0,
  qty_avail_corriente_c_kg: 0,
  qty_avail_fairtrade_kg: 0,
  qty_avail_rainforest_kg: 0,
  qty_avail_organico_kg: 0,
  qty_avail_pasilla_kg: 0,
  bodega: null,
  ...o,
});

test("las ocho calidades caen en Primera, Segunda u Orgánico sin perder kilos", () => {
  const l = lote({
    qty_avail_premium_kg: 1,
    qty_avail_estandar_kg: 2,
    qty_avail_fairtrade_kg: 4,
    qty_avail_rainforest_kg: 8,
    qty_avail_corriente_kg: 16,
    qty_avail_corriente_c_kg: 32,
    qty_avail_pasilla_kg: 64,
    qty_avail_organico_kg: 128,
  });
  const t = disponiblePorTipo({ ...l, qty_avail_baba_kg: 256 });
  assert.deepEqual(t, { organico: 128, primera: 15, segunda: 112, baba: 256 });
  assert.equal(totalTipos(t), 511);
});

test("el resumen separa por bodega y deja aparte los lotes sin asignar", () => {
  const { filas, total } = resumenPorBodega([
    lote({ bodega: "cauca", qty_avail_estandar_kg: 888 }),
    lote({ bodega: "nilo", qty_avail_organico_kg: 101, qty_avail_corriente_c_kg: 28 }),
    lote({ bodega: null, qty_avail_estandar_kg: 9510 }),
    lote({ bodega: "cauca" }), // agotado: no cuenta
  ]);
  const de = (b: string | null) => filas.find((f) => f.bodega === b)!;
  assert.equal(de("cauca").total, 888);
  assert.equal(de("cauca").lotes, 1);
  assert.deepEqual(de("nilo").tipos, { organico: 101, primera: 0, segunda: 28, baba: 0 });
  assert.equal(de("bogota").total, 0);
  assert.equal(de(null).total, 9510);
  assert.equal(total.total, 888 + 129 + 9510);
  assert.equal(total.lotes, 3);
});

test("sin lotes sin asignar no aparece la fila de pendientes", () => {
  const { filas } = resumenPorBodega([lote({ bodega: "bogota", qty_avail_premium_kg: 5 })]);
  assert.deepEqual(filas.map((f) => f.bodega), ["cauca", "bogota", "nilo"]);
});

test("bodegaPorOrigen: Cauca a Cauca, Cundinamarca y Tolima a Nilo, lo demás a Bogotá", () => {
  assert.equal(bodegaPorOrigen("CAUCA"), "cauca");
  assert.equal(bodegaPorOrigen("Cundinamarca"), "nilo");
  assert.equal(bodegaPorOrigen("TOLIMA"), "nilo");
  assert.equal(bodegaPorOrigen("SANTANDER"), "bogota");
  assert.equal(bodegaPorOrigen("META"), "bogota");
  // Sin departamento, por el código.
  assert.equal(bodegaPorOrigen(null, "CO-CAU-GUACH (RESCATE)-190825"), "cauca");
  assert.equal(bodegaPorOrigen("", "COL-TOL-LIM-110826(ACOPIO)"), "nilo");
  assert.equal(bodegaPorOrigen(null, "Cauca-190226(Ruta Padilla)"), "bogota");
  assert.equal(bodegaPorOrigen(null, null), "bogota");
});

test("leerBodega entiende cómo la escribe la bodega y no adivina lo demás", () => {
  assert.equal(leerBodega("Bogotá"), "bogota");
  assert.equal(leerBodega(" BODEGA BOGOTA "), "bogota");
  assert.equal(leerBodega("El Nilo"), "nilo");
  assert.equal(leerBodega("cauca"), "cauca");
  assert.equal(leerBodega("Medellín"), null);
  assert.equal(leerBodega(""), null);
  assert.equal(leerBodega(null), null);
});

test("la hoja gana sobre el origen: 888 kg del Cauca en Bogotá van a Bogotá", () => {
  const l = { departamento: "CAUCA", code: "CO-CAUCA -Ruta 4 - CALOTO", bodega_hoja: "bogota" };
  assert.deepEqual(bodegaAutomatica(l), { bodega: "bogota", origen: "hoja" });
  assert.deepEqual(bodegaAutomatica({ ...l, bodega_hoja: null }), {
    bodega: "cauca",
    origen: "estimada",
  });
});

test("valor por kg: promedio ponderado por kilos, sin contar como $0 los lotes sin precio", () => {
  const { filas, total } = resumenPorBodega([
    { ...lote({ qty_avail_estandar_kg: 1000, bodega: "bogota" }), purchase_price_cop_kg: 15000 },
    { ...lote({ qty_avail_premium_kg: 3000, bodega: "bogota" }), purchase_price_cop_kg: 17000 },
    { ...lote({ qty_avail_corriente_kg: 1000, bodega: "bogota" }), purchase_price_cop_kg: null },
    { ...lote({ qty_avail_corriente_kg: 500, bodega: "cauca" }), purchase_price_cop_kg: null },
  ]);
  const bog = filas.find((f) => f.bodega === "bogota")!;
  assert.equal(valorPorKg(bog), 16500); // (1000×15000 + 3000×17000) / 4000
  assert.equal(coberturaPrecio(bog), 0.8);
  assert.equal(valorPorKg(filas.find((f) => f.bodega === "cauca")!), null);
  assert.equal(valorPorKg(total), 16500);
  assert.equal(coberturaPrecio(total), 4000 / 5500);
});

test("el resumen trae las categorías del archivo sin juntar Premium con Estándar (reunión 2026-12-01)", () => {
  // Bogotá el 2026-12-01: el archivo dice Premium 29,5 y Estándar 829,55; el
  // CRM mostraba «Primera» 859,05 y parecía que no cuadraba.
  const { filas } = resumenPorBodega([
    lote({ bodega: "bogota", qty_avail_premium_kg: 29.5 }),
    lote({ bodega: "bogota", qty_avail_estandar_kg: 829.55, qty_avail_pasilla_kg: 3.55 }),
    lote({ bodega: "bogota", qty_avail_corriente_c_kg: 27.9 }),
  ]);
  const bog = filas.find((f) => f.bodega === "bogota")!;
  assert.equal(bog.clases.premium_sin_cd, 29.5);
  assert.equal(bog.clases.estandar, 829.55);
  assert.equal(bog.clases.corriente_c, 27.9);
  assert.equal(bog.clases.pasilla, 3.55);
  assert.equal(bog.tipos.primera, 859.05);
});

test("la baba en fermentación o secando va aparte y no suma al total", () => {
  const { filas, total } = resumenPorBodega([
    { ...lote({ bodega: "cauca", qty_avail_premium_kg: 1098 }) },
    { ...lote({ bodega: "cauca" }), proceso_etapa: "fermentacion", proceso_kg: 2394.68 },
    { ...lote({ bodega: "cauca" }), proceso_etapa: "secado", proceso_kg: 1884.43 },
  ]);
  const cauca = filas.find((f) => f.bodega === "cauca")!;
  assert.equal(cauca.total, 1098);
  assert.equal(cauca.lotes, 1);
  assert.deepEqual(cauca.proceso, { fermentacion: 2394.68, secado: 1884.43 });
  assert.equal(total.proceso.secado, 1884.43);
  assert.equal(total.total, 1098);
});

test("flujo del Cauca: fermentación, secado y bodega, del lote más viejo al más nuevo (2026-12-07)", () => {
  // Cifras del archivo del Cauca el 2026-12-07.
  const lotes = [
    { ...lote({ bodega: "cauca", qty_avail_premium_kg: 949 }), id: "s", code: "SECO" },
    { ...lote({ bodega: "cauca" }), id: "f2", code: "2496", proceso_etapa: "fermentacion", proceso_kg: 1200, proceso_desde: "2026-11-27" },
    { ...lote({ bodega: "cauca" }), id: "f1", code: "2495", variante: "baba-de primera", proceso_etapa: "fermentacion", proceso_kg: 3206.48, proceso_desde: "2026-11-25" },
    { ...lote({ bodega: "cauca" }), id: "x", code: "SIN", proceso_etapa: "secado", proceso_kg: 336.58, proceso_desde: null },
    { ...lote({ bodega: "cauca" }), id: "d", code: "2494", proceso_etapa: "secado", proceso_kg: 1000, proceso_desde: "2026-11-25" },
    // Bogotá compra seco: sin etapas, no sale en el flujo.
    { ...lote({ bodega: "bogota", qty_avail_premium_kg: 29.5 }), id: "b", code: "BOG" },
  ];
  const { filas } = resumenPorBodega(lotes);
  const flujo = flujoPorBodega(lotes, filas);
  assert.equal(flujo.length, 1);
  const c = flujo[0];
  assert.equal(c.bodega, "cauca");
  assert.equal(c.fermentacion.kg, 4406.48);
  assert.deepEqual(c.fermentacion.lotes.map((l) => l.id), ["f1", "f2"]);
  assert.equal(c.fermentacion.lotes[0].variante, "baba-de primera");
  assert.equal(c.secado.kg, 1336.58);
  assert.deepEqual(c.secado.lotes.map((l) => l.id), ["d", "x"]);
  assert.equal(c.enBodega, 949);
  assert.equal(c.lotesEnBodega, 1);
  // Seco esperado: ⅓ de la baba en fermentación, ½ de lo que está secando.
  assert.ok(Math.abs(c.fermentacion.secoEstimado - 1468.83) < 0.01);
  assert.equal(c.secado.secoEstimado, 668.29);
  assert.ok(Math.abs(c.secoTotalEstimado - (949 + 1468.8267 + 668.29)) < 0.01);
});

test("días en la etapa: calendario local, nulo sin fecha o con fecha futura", () => {
  const hoy = new Date(2026, 11, 7, 23, 30);
  assert.equal(diasDesde("2026-11-25", hoy), 12);
  assert.equal(diasDesde("2026-12-07", hoy), 0);
  assert.equal(diasDesde(null, hoy), null);
  assert.equal(diasDesde("2026-12-09", hoy), null);
});

test("el Premium se parte por cadmio: bajo, alto y sin asignar (2026-12-07)", () => {
  const { filas, total } = resumenPorBodega([
    // Cauca el 2026-12-07: los 949 kg de Premium son de alto cadmio.
    lote({ bodega: "cauca", qty_avail_premium_kg: 949, cadmio: "ALTO" }),
    lote({ bodega: "cauca", qty_avail_premium_kg: 100, cadmio: " Bajo " }),
    // Bogotá: el archivo no le pone cadmio a este Premium.
    lote({ bodega: "bogota", qty_avail_premium_kg: 29.5, cadmio: null }),
    // El cadmio no toca las otras categorías.
    lote({ bodega: "bogota", qty_avail_estandar_kg: 10, cadmio: "ALTO" }),
  ]);
  const cauca = filas.find((f) => f.bodega === "cauca")!;
  assert.equal(cauca.clases.premium_alto_cd, 949);
  assert.equal(cauca.clases.premium_bajo_cd, 100);
  assert.equal(cauca.clases.premium_sin_cd, 0);
  const bog = filas.find((f) => f.bodega === "bogota")!;
  assert.equal(bog.clases.premium_sin_cd, 29.5);
  assert.equal(bog.clases.estandar, 10);
  assert.equal(total.clases.premium_alto_cd + total.clases.premium_bajo_cd + total.clases.premium_sin_cd, 1078.5);
  assert.equal(total.tipos.primera, 1088.5);
  assert.equal(nivelCadmio("N/A"), null);
  // Un lote mezclado no es alto: va a sin asignar.
  assert.equal(nivelCadmio("ALTO/BAJO"), null);
  assert.equal(nivelCadmio("Alto - bajo"), null);
  assert.equal(nivelCadmio("alto cd"), null);
  assert.equal(nivelCadmio(" Alto "), "alto");
});

test("costo seco estimado de la baba en proceso: lo pagado ÷ el seco esperado (0124)", () => {
  const lotes = [
    // Fermentación: 2.394,68 kg baba a $4.300 → seco ⅓ → ≈ $12.900/kg seco.
    { ...lote({ bodega: "cauca" }), id: "f", code: "2495", proceso_etapa: "fermentacion", proceso_kg: 2394.68, precio_pagado_cop_kg: 4300, kg_baba_pagado: 2394.68 },
    // Sin precio: suma kilos pero no entra al costo.
    { ...lote({ bodega: "cauca" }), id: "g", code: "SIN", proceso_etapa: "fermentacion", proceso_kg: 1000 },
    // Secando: pagó 959,88 kg baba; pesa 640 al salir de fermentación → seco ½ = 320.
    { ...lote({ bodega: "cauca" }), id: "s", code: "2493", proceso_etapa: "secado", proceso_kg: 640, precio_pagado_cop_kg: 4200, kg_baba_pagado: 959.88 },
  ];
  const [c] = flujoPorBodega(lotes, resumenPorBodega(lotes).filas);
  assert.equal(c.fermentacion.pagado, 4300 * 2394.68);
  assert.ok(Math.abs(c.fermentacion.costoSecoEstimado! - 12900) < 0.01);
  assert.ok(Math.abs(c.secado.costoSecoEstimado! - (4200 * 959.88) / 320) < 0.01);
  const sinPrecio = flujoPorBodega([lotes[1]], resumenPorBodega([lotes[1]]).filas)[0];
  assert.equal(sinPrecio.fermentacion.costoSecoEstimado, null);
});

test("una sobra de redondeo no es saldo, pero un lote chico sí", () => {
  assert.equal(tieneSaldo({ qty_available_kg: 0.01 }), false); // remisión 2486
  assert.equal(tieneSaldo({ qty_available_kg: 0 }), false);
  assert.equal(tieneSaldo({ qty_available_kg: null }), false);
  assert.equal(tieneSaldo({ qty_available_kg: -0.01 }), false);
  assert.equal(tieneSaldo({ qty_available_kg: 0.9 }), true); // remisión 2494
});
