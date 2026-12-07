import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseCoNumber,
  parseEsDate,
  parseCsv,
  parseInventorySheet,
  claseDominante,
  costoSecoPorKg,
  etapaProceso,
  esTraslado,
  CLASES,
  type PorClase,
} from "./sheet-sync";
import { construirMapa, columna, columnaPrefijo, ColumnaFaltante } from "./sheet-columns";
import { readFileSync } from "node:fs";

test("parseEsDate handles Spanish abbreviations", () => {
  assert.equal(parseEsDate("23-sept-2025"), "2025-09-23");
  assert.equal(parseEsDate("5-may-2025"), "2025-05-05");
  assert.equal(parseEsDate("26-may-2025"), "2025-05-26");
  assert.equal(parseEsDate("1-ago-2025"), "2025-08-01");
  assert.equal(parseEsDate(""), null);
  assert.equal(parseEsDate("not a date"), null);
  assert.equal(parseEsDate(undefined), null);
});

test("parseEsDate lee las fechas del archivo del Cauca", () => {
  assert.equal(parseEsDate("25/abr/2026"), "2026-04-25");
  assert.equal(parseEsDate("24/11/26"), "2026-11-24");
  assert.equal(parseEsDate("24/11/2026"), "2026-11-24");
  assert.equal(parseEsDate("24-Apr-2026"), "2026-04-24");
  // Errata real del archivo (2026-12-01): no se adivina.
  assert.equal(parseEsDate("24711/26"), null);
  assert.equal(parseEsDate("24/13/26"), null);
});

test("parseCoNumber handles Colombian locale", () => {
  assert.equal(parseCoNumber("200"), 200);
  assert.equal(parseCoNumber("764,25"), 764.25);
  assert.equal(parseCoNumber("172.444,38"), 172444.38);
  assert.equal(parseCoNumber("$9.200"), 9200);
  assert.equal(parseCoNumber(""), null);
  assert.equal(parseCoNumber("TOTAL"), null);
});

test("parseCsv keeps quoted commas as one field", () => {
  const rows = parseCsv('a,"764,25",b\n1,2,3');
  assert.deepEqual(rows[0], ["a", "764,25", "b"]);
  assert.deepEqual(rows[1], ["1", "2", "3"]);
});

const cero = (): PorClase => Object.fromEntries(CLASES.map((c) => [c, 0])) as PorClase;

test("claseDominante elige la clasificación con más kilos", () => {
  assert.equal(claseDominante({ ...cero(), organico: 200 }), "organico");
  assert.equal(claseDominante({ ...cero(), premium: 100, corriente_c: 40 }), "premium");
  assert.equal(claseDominante(cero()), "");
});

// ── Localización de columnas por encabezado ─────────────────────────────────

test("construirMapa rellena las celdas combinadas del encabezado", () => {
  const sub = ["Fecha", "", "CANTIDAD INGRESADA", "", "", ""];
  const hoja = ["", "", "PREMIUM", "CORRIENTE", "CORRIENTE C", "ORGANICO"];
  const mapa = construirMapa(sub, hoja);
  assert.equal(columna(mapa, "Fecha"), 0);
  assert.equal(columna(mapa, "CANTIDAD INGRESADA|PREMIUM"), 2);
  // Las tres siguientes heredan el subgrupo de la celda combinada.
  assert.equal(columna(mapa, "CANTIDAD INGRESADA|ORGANICO"), 5);
});

test("columna ignora tildes, mayúsculas y espacios de más", () => {
  const mapa = construirMapa(["ITEMS DE EVALUACION"], ["Total  fermentación"]);
  assert.equal(columna(mapa, "items de evaluacion|total fermentacion"), 0);
});

test("columna lanza cuando el encabezado no existe", () => {
  const mapa = construirMapa(["Fecha"], [""]);
  assert.throws(() => columna(mapa, "CANTIDAD SALIDA"), ColumnaFaltante);
});

test("columnaPrefijo encuentra encabezados con la instrucción pegada", () => {
  const mapa = construirMapa(
    ["CANTIDAD MERMA (incluye selección, movimiento y almacenamiento) (KG)"],
    [""],
  );
  assert.equal(columnaPrefijo(mapa, "CANTIDAD MERMA"), 0);
  assert.throws(() => columnaPrefijo(mapa, "CANTIDAD SALIDAS"), ColumnaFaltante);
});

// ── Archivo de 2026-11 ──────────────────────────────────────────────────────
//
// El fixture son filas LITERALES del export CSV (encabezados + 11 filas con código y TOTALES),
// no inventadas: suponer el formato ya costó dos fallos silenciosos.

const FIXTURE = readFileSync(
  new URL("./fixtures/inventario-2026-11.csv", import.meta.url),
  "utf8",
);

test("lee lotes con sus ocho clasificaciones y el disponible del archivo", () => {
  const { lots, rowsRead } = parseInventorySheet(FIXTURE);
  // 11 filas con código; las dos órdenes de Chocomet sin llegar no son lotes.
  assert.equal(rowsRead, 11);
  assert.equal(lots.length, 9);

  const santander = lots.find((l) => l.remision === "0230")!;
  assert.equal(santander.clase, "estandar");
  assert.equal(santander.quality, "Estándar");
  assert.equal(santander.proveedor, "LOS SAUCES");
  assert.equal(santander.departamento, "SANTANDER");
  assert.equal(santander.code, "CO-SANTANDER -LEBRIJA -4112026");
  assert.equal(santander.entry_date, "2026-11-04");
  assert.equal(santander.qty_in_kg, 9560.3);
  assert.equal(santander.qty_avail_estandar_kg, 9510.4);
  assert.equal(santander.purchase_price_cop_kg, 15450);
  assert.equal(santander.odc, "98");
});

test("disponible = ingresos − salidas − merma, como el trigger de la base", () => {
  const { lots } = parseInventorySheet(FIXTURE);
  for (const l of lots) {
    const porClase =
      l.qty_avail_premium_kg + l.qty_avail_estandar_kg + l.qty_avail_corriente_kg +
      l.qty_avail_corriente_c_kg + l.qty_avail_fairtrade_kg + l.qty_avail_rainforest_kg +
      l.qty_avail_organico_kg + l.qty_avail_pasilla_kg;
    const calculado = l.qty_in_kg - l.qty_out_kg - l.merma_kg;
    assert.ok(Math.abs(calculado - porClase) < 0.05, `${l.code}: ${calculado} vs ${porClase}`);
  }
});

test("una recepción partida en dos filas por calidad da dos lotes distintos", () => {
  const { lots } = parseInventorySheet(FIXTURE);
  const partes = lots.filter((l) => l.code === "CO-CUN-NIL-230925");
  assert.deepEqual(partes.map((l) => l.clase).sort(), ["estandar", "organico"]);
  const cisca = lots.filter((l) => l.code === "COL-CAU-SAN-190926( CISCA RUTAS 2)");
  assert.deepEqual(cisca.map((l) => l.clase).sort(), ["estandar", "pasilla"]);
});

test("una celda #VALUE! no tumba la fila", () => {
  const { lots } = parseInventorySheet(FIXTURE);
  const finca = lots.find((l) => l.code === "COL-CUN-NIL-220926(FINCA)" && l.clase === "estandar")!;
  assert.equal(finca.qty_in_kg, 74);
  assert.ok(Math.abs(finca.qty_in_kg - finca.qty_out_kg - finca.merma_kg) < 0.01);
});

test("las salidas suman lo mismo que descuentan los lotes", () => {
  const { lots, dispatches } = parseInventorySheet(FIXTURE);
  const salidas = dispatches.reduce((s, d) => s + d.qty_kg, 0);
  const out = lots.reduce((s, l) => s + l.qty_out_kg, 0);
  assert.ok(Math.abs(salidas - out) < 0.01, `${salidas} vs ${out}`);
  const luker = dispatches.find((d) => d.remision_salida === "2010")!;
  assert.equal(luker.destination, "CASA LUKER");
  assert.equal(luker.dispatch_date, "2025-05-17");
});

test("la clave del despacho es la del lote más la casilla de salida", () => {
  const { lots, dispatches } = parseInventorySheet(FIXTURE);
  const clavesLote = new Set(lots.map((l) => `${l.code}#${l.remision ?? ""}#${l.recepcion ?? ""}#${l.clase}`));
  for (const d of dispatches) {
    const lote = d.source_key.replace(/#s\d+$/, "");
    assert.ok(clavesLote.has(lote), `${d.source_key} no corresponde a ningún lote`);
    assert.equal(lote, `${d.lot_code}#${d.lot_remision ?? ""}#${d.lot_recepcion ?? ""}#${d.lot_clase}`);
  }
  assert.equal(new Set(dispatches.map((d) => d.source_key)).size, dispatches.length);
});

test("una columna nueva en medio no descoloca el resto", () => {
  const filas = parseCsv(FIXTURE).map((f) => [...f.slice(0, 20), "", ...f.slice(20)]);
  filas[2][20] = "COLUMNA NUEVA";
  const csv = filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = parseInventorySheet(FIXTURE);
  const b = parseInventorySheet(csv);
  assert.deepEqual(b.lots, a.lots);
  assert.deepEqual(b.dispatches, a.dispatches);
});

test("falla si desaparece una columna obligatoria", () => {
  const filas = parseCsv(FIXTURE);
  const i = filas[2].findIndex((c) => c.startsWith("CANTIDAD SALIDAS"));
  filas[2][i] = "OTRA COSA";
  const csv = filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  assert.throws(() => parseInventorySheet(csv), ColumnaFaltante);
});

test("dos filas con la misma clave se nombran en el error", () => {
  const filas = parseCsv(FIXTURE);
  const fila = filas.find((f) => f[11] === "CO-ANT-URA-050525")!;
  filas.push([...fila]);
  const csv = filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  assert.throws(() => parseInventorySheet(csv), /CO-ANT-URA-050525/);
});

/** El fixture con una columna «BODEGA» insertada tras «CODIGO MUNICIPIO». */
function conColumnaBodega(valor: (fila: string[]) => string): string {
  const m = parseCsv(FIXTURE);
  const enc = m.findIndex((f) => f.includes("CODIGO MUNICIPIO"));
  const i = m[enc].indexOf("CODIGO MUNICIPIO") + 1;
  const dep = m[enc].indexOf("CODIGO DEPARTAMENTO");
  const out = m.map((f, r) => {
    const g = [...f];
    g.splice(i, 0, r === enc ? "BODEGA" : r > enc + 1 ? valor(f.length > dep ? f : []) : "");
    return g;
  });
  return out.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
}

test("sin columna «BODEGA» todo el archivo de Bogotá está en Bogotá (reunión 2026-12-01)", () => {
  const { lots } = parseInventorySheet(FIXTURE);
  // Aunque venga del Cauca o de Antioquia: el archivo es la bodega.
  assert.ok(lots.some((l) => l.departamento === "CAUCA"));
  assert.ok(lots.every((l) => l.bodega_hoja === "bogota"));
  assert.ok(lots.every((l) => l.variante === "" && l.proceso_etapa === null));
});

test("la columna «BODEGA» dice dónde está el grano, no de dónde viene (acta 2026-11-17)", () => {
  const csv = conColumnaBodega(() => "Bogotá");
  const { lots } = parseInventorySheet(csv);
  const cauca = lots.filter((l) => l.departamento === "CAUCA");
  assert.ok(cauca.length > 0);
  assert.ok(cauca.every((l) => l.bodega_hoja === "bogota"));
  // Insertar la columna no corre nada más.
  const sin = parseInventorySheet(FIXTURE).lots;
  assert.deepEqual(lots, sin);
});

// ── Archivo del Cauca (0123) ────────────────────────────────────────────────
//
// Filas LITERALES del export CSV de «AROCO INVENTARIO CAUCA_VIGENTE» bajado
// el 2026-12-01: una ya despachada, una vendida fuera, dos que chocaban en la
// clave, una secando con la fecha mal escrita, en fermentación y TOTALES.

const CAUCA = readFileSync(
  new URL("./fixtures/inventario-cauca-2026-12.csv", import.meta.url),
  "utf8",
);

test("Cauca: el código sale de «CODIGO CONCATENADO NUEVO» y la bodega es Cauca", () => {
  const { lots, rowsRead } = parseInventorySheet(CAUCA, "cauca");
  assert.equal(rowsRead, 12);
  assert.equal(lots.length, 12);
  assert.ok(lots.every((l) => l.code.startsWith("CO-CAU-")));
  assert.ok(lots.every((l) => l.bodega_hoja === "cauca"));
  const l = lots.find((x) => x.remision === "2484")!;
  assert.equal(l.code, "CO-CAU-Ruta 3 - GUA-CISCA-151026");
  assert.equal(l.qty_avail_premium_kg, 1098);
});

test("Cauca: «Baba-De Segunda» y «Seco - Corriente» de la misma recepción no chocan", () => {
  const { lots } = parseInventorySheet(CAUCA, "cauca");
  const dos = lots.filter((l) => l.remision === "2485");
  assert.equal(dos.length, 2);
  assert.ok(dos.every((l) => l.clase === "corriente"));
  assert.deepEqual(dos.map((l) => l.variante).sort(), ["baba-de-segunda", "seco-corriente"]);
});

test("Cauca: fermentación y secado según T/W/X/Y/AD (reunión 2026-12-01)", () => {
  const { lots } = parseInventorySheet(CAUCA, "cauca");
  const etapa = (rem: string, variante: string) =>
    lots.find((l) => l.remision === rem && l.variante === variante)!;

  // T con peso y sin W/X → fermentación, con el peso de ingreso.
  const ferm = etapa("2495", "baba-de-primera");
  assert.equal(ferm.proceso_etapa, "fermentacion");
  assert.equal(ferm.proceso_kg, 2394.68);
  assert.equal(ferm.proceso_desde, "2026-11-25");
  assert.equal(ferm.qty_in_kg, 0);

  // Y sin AD → secando, con el peso que salió de fermentación.
  const sec = etapa("2492", "baba-de-primera");
  assert.equal(sec.proceso_etapa, "secado");
  assert.equal(sec.proceso_kg, 1884.43);

  // Y escrito «24711/26»: sigue secando aunque la fecha no se pueda leer.
  const errata = etapa("2493", "baba-de-primera");
  assert.equal(errata.proceso_etapa, "secado");
  assert.equal(errata.proceso_kg, 639.92);
  assert.equal(errata.proceso_desde, null);

  // «CACAO SECO» en el peso de ingreso: nunca fue baba, ya está en bodega.
  const seco = etapa("2495", "seco-corriente");
  assert.equal(seco.proceso_etapa, null);
  assert.equal(seco.qty_avail_corriente_kg, 188.86);

  // Con AD (o ya clasificado) no está en proceso.
  assert.equal(etapa("2484", "baba-de-primera").proceso_etapa, null);
});

test("Cauca: los traslados a AROCO no son despachos; las ventas sí", () => {
  const { dispatches } = parseInventorySheet(CAUCA, "cauca");
  assert.equal(dispatches.length, 1);
  const d = dispatches[0];
  assert.equal(d.destination, "AGRO INDUSTRIA CACAOTERA S A S");
  assert.equal(d.source_key, "cauca#CO-CAU-Ruta 2 - GUA-CISCA-090626#NO#NO#premium#baba-de-primera#s1");
  assert.equal(d.lot_variante, "baba-de-primera");
  assert.ok(esTraslado("aroco"));
  assert.ok(esTraslado("aroco s a s"));
  assert.ok(!esTraslado("2 AGRO INDUSTRIA CACAOTERA S A S"));
  assert.ok(!esTraslado(null));
});

test("Cauca: el disponible cuadra con la fila TOTALES del archivo", () => {
  // TOTALES del archivo completo: 6.257,73 Premium · 569,30 Corriente · 53,36
  // Pasilla. Con el fixture, la suma de sus filas.
  const { lots } = parseInventorySheet(CAUCA, "cauca");
  const premium = lots.reduce((s, l) => s + l.qty_avail_premium_kg, 0);
  assert.equal(Math.round(premium * 100) / 100, 1098);
  // Lo que está en proceso no suma al disponible.
  assert.ok(lots.filter((l) => l.proceso_etapa).every((l) => l.qty_in_kg === 0));
});

test("etapaProceso: lo que ya entró a bodega no está en proceso", () => {
  const base = {
    qtyIn: 0,
    pesoIngresoFerm: 500,
    fechaIngresoFerm: "2026-11-25",
    salioFerm: false,
    pesoSalidaFerm: null,
    entroSecado: false,
    fechaIngresoSecado: null,
    salioSecado: false,
  };
  assert.equal(etapaProceso(base)?.etapa, "fermentacion");
  assert.equal(etapaProceso({ ...base, qtyIn: 170 }), null);
  assert.equal(etapaProceso({ ...base, salioFerm: true }), null);
  assert.equal(
    etapaProceso({ ...base, salioFerm: true, pesoSalidaFerm: 330, entroSecado: true })?.kg,
    330,
  );
  assert.equal(
    etapaProceso({ ...base, salioFerm: true, entroSecado: true, salioSecado: true }),
    null,
  );
});

test("costo del kilo seco: lo pagado por la baba ÷ el peso final en seco (0124)", () => {
  // Recepción 2492 del Cauca (2026-12-07): $4.050 × 2.826,65 kg baba → 949 kg seco.
  assert.equal(costoSecoPorKg(4050, 2826.65, 949), 12063.15);
  // Comprado seco: cuesta lo que se pagó.
  assert.equal(costoSecoPorKg(13200, null, null), 13200);
  // Baba que sigue en proceso: todavía no hay costo seco.
  assert.equal(costoSecoPorKg(4300, 2394.68, null), null);
  assert.equal(costoSecoPorKg(null, 2394.68, 800), null);
});

test("Cauca: el precio del archivo es por kilo de baba y el CRM guarda el costo por kilo seco", () => {
  const { lots, dispatches } = parseInventorySheet(CAUCA, "cauca");
  const l = (rem: string, variante: string) =>
    lots.find((x) => x.remision === rem && x.variante === variante)!;
  // 2484: $4.417/kg baba × 3.184,89 kg baba → 1.098 kg seco = $12.812/kg seco.
  const premium = l("2484", "baba-de-primera");
  assert.equal(premium.precio_pagado_cop_kg, 4417);
  assert.equal(premium.kg_baba_pagado, 3184.89);
  assert.equal(premium.kg_seco_final, 1098);
  assert.equal(premium.purchase_price_cop_kg, 12812.08);
  // «CACAO SECO» en el peso de baba: se compró seco, el precio no cambia.
  const seco = l("2485", "seco-corriente");
  assert.equal(seco.kg_baba_pagado, null);
  assert.equal(seco.purchase_price_cop_kg, 12207);
  // En fermentación: se sabe lo pagado, el costo seco todavía no.
  const ferm = l("2495", "baba-de-primera");
  assert.equal(ferm.proceso_etapa, "fermentacion");
  assert.equal(ferm.precio_pagado_cop_kg, 4300);
  assert.equal(ferm.kg_baba_pagado, 2394.68);
  assert.equal(ferm.purchase_price_cop_kg, null);
  // Las salidas llevan el mismo costo seco de su lote.
  for (const d of dispatches) {
    const lote = lots.find((x) => x.code === d.lot_code && x.variante === d.lot_variante)!;
    assert.equal(d.purchase_price_cop_kg, lote.purchase_price_cop_kg);
  }
});

test("Bogotá: se compra seco y el costo es el precio del archivo", () => {
  const { lots } = parseInventorySheet(FIXTURE, "bogota");
  assert.ok(lots.every((x) => x.kg_baba_pagado === null && x.kg_seco_final === null));
  assert.ok(lots.every((x) => x.purchase_price_cop_kg === x.precio_pagado_cop_kg));
});
