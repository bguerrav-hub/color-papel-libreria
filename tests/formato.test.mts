process.env.TIME_ZONE = "America/Santiago";
import assert from "node:assert/strict";
import { test } from "node:test";
const { fechaCampo, leerFecha, leerPrecio, normalizar, palabrasBusqueda, precioCampo, slugify } = await import("../src/lib/formato");

test("lee precios escritos de distintas formas", () => {
  const casos: [string, number | null][] = [
    ["12", 1200], ["12.5", 1250], ["12,50", 1250], ["$ 1.250", 125000], ["1,250.50", 125050],
    ["1.250,50", 125050], ["1250.5", 125050], ["1.250.000", 125000000],
    ["", null], ["abc", null], ["-5", null], ["12.5000", null], ["1.2.3", null], ["99999999999", null],
  ];
  for (const [t, c] of casos) assert.equal(leerPrecio(t), c, t);
  for (const c of [1200, 1250, 5, 125050]) assert.equal(leerPrecio(precioCampo(c)), c);
});

test("normaliza para buscar y armar enlaces", () => {
  assert.equal(normalizar("  Lápices  Ñandú, 24 "), "lapices nandu 24");
  assert.equal(slugify("Témperas, set de 12"), "temperas-set-de-12");
});

test("la búsqueda junta singular y plural", () => {
  assert.deepEqual(palabrasBusqueda("Lápiz lápices cuadernos"), ["lapic", "lapic", "cuaderno"]);
});

test("las fechas se escriben y se leen en la hora de la tienda", () => {
  assert.equal(leerFecha("2027-01-15T18:30")?.toISOString(), "2027-01-15T21:30:00.000Z");
  assert.equal(leerFecha("2027-07-15T18:30")?.toISOString(), "2027-07-15T22:30:00.000Z");
  assert.equal(fechaCampo(new Date("2027-01-15T21:30:00Z")), "2027-01-15T18:30");
  assert.equal(leerFecha("ayer"), null);
});
