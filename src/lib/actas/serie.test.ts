import { test } from "node:test";
import assert from "node:assert/strict";
import { claveSerie, puedeHeredar, tituloSerie, type ActaConAcceso } from "./serie";

test("la fecha del título no separa la serie", () => {
  for (const t of [
    "Comité Operativo — 14 de diciembre de 2026",
    "Comité Operativo — 22 de diciembre 2026",
    "Comité Operativo — 21 dic 2026",
    "Comité Operativo 14/12/2026",
    "Comité Operativo (2026-12-14)",
    "COMITÉ OPERATIVO",
  ]) {
    assert.equal(claveSerie(t), "comite operativo", t);
  }
  assert.equal(tituloSerie("Comité Comercial — 22 de diciembre 2026"), "Comité Comercial");
});

test("los guiones que no son fecha se respetan", () => {
  assert.equal(tituloSerie("Pablo - Álvaro"), "Pablo - Álvaro");
  assert.equal(tituloSerie("Tolimax – Aroco"), "Tolimax – Aroco");
  assert.equal(tituloSerie("Demo Contabilidad IA (Ax1)"), "Demo Contabilidad IA (Ax1)");
});

const acta = (ids: string[], o: Partial<ActaConAcceso> = {}): ActaConAcceso => ({
  restricted: true,
  created_by: null,
  meeting_attendees: ids.map((profile_id) => ({ profile_id, can_view: true })),
  ...o,
});

test("un acta anterior solo se usa si todos los de la nueva la pueden ver", () => {
  const dir = new Set(["alvaro"]);
  assert.equal(puedeHeredar(acta(["nico"]), acta(["nico", "pablo"]), dir), true);
  assert.equal(puedeHeredar(acta(["nico", "john"]), acta(["nico"]), dir), false);
  assert.equal(puedeHeredar(acta(["nico", "alvaro"]), acta(["nico"]), dir), true);
  const sinPermiso = acta([], { meeting_attendees: [{ profile_id: "nico", can_view: false }] });
  assert.equal(puedeHeredar(acta(["nico"]), sinPermiso, dir), false);
  assert.equal(puedeHeredar(acta(["nico"], { created_by: "john" }), acta(["nico"]), dir), false);
  assert.equal(puedeHeredar(acta(["nico"], { restricted: false }), acta(["nico"]), dir), false);
  assert.equal(puedeHeredar(acta(["john"]), acta([], { restricted: false }), dir), true);
});
