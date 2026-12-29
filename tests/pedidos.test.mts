import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, beforeEach, test } from "node:test";
import type { DatosPedido } from "../src/server/pedidos";

// Estas pruebas borran datos: exigen una base aparte, terminada en _test.
const url = process.env.TEST_DATABASE_URL ?? "";
if (!/_test(\?|$)/.test(url)) throw new Error("Define TEST_DATABASE_URL con una base cuyo nombre termine en _test.");
process.env.DATABASE_URL = url;

const { cancelarInscripcion, inscribir } = await import("../src/server/actividades");
const { db } = await import("../src/server/db");
const { cambiarEstado, crearPedido, ErrorPedido, moverStock } = await import("../src/server/pedidos");

let a: string, b: string;
const pedido = (lines: DatosPedido["lines"], expectedTotalCents: number, checkoutKey: string = randomUUID()): DatosPedido => ({
  checkoutKey, lines, expectedTotalCents, userId: null,
  customerName: "Ana Prueba", customerPhone: "555 0100", customerEmail: null,
  delivery: "RETIRO", address: null, payment: "EFECTIVO", notes: null,
});
const stock = async (id: string) => (await db.product.findUniqueOrThrow({ where: { id } })).stock;

beforeEach(async () => {
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.enrollment.deleteMany();
  await db.activity.deleteMany();
  await db.user.deleteMany();
  const c = await db.category.create({ data: { name: "C", slug: "c" } });
  a = (await db.product.create({ data: { name: "A", slug: "a", priceCents: 350, stock: 5, categoryId: c.id } })).id;
  b = (await db.product.create({ data: { name: "B", slug: "b", priceCents: 1000, stock: 1, categoryId: c.id } })).id;
});
after(() => db.$disconnect());

test("crea el pedido, descuenta stock y anota el movimiento", async () => {
  const o = await crearPedido(pedido([{ productId: a, quantity: 2 }, { productId: b, quantity: 1 }], 1700));
  assert.equal(o.totalCents, 1700);
  assert.equal(await stock(a), 3);
  assert.equal(await stock(b), 0);
  assert.equal(await db.stockMovement.count({ where: { type: "VENTA" } }), 2);
});

test("si falta stock de un producto no se descuenta ninguno", async () => {
  await assert.rejects(crearPedido(pedido([{ productId: a, quantity: 2 }, { productId: b, quantity: 2 }], 2700)), ErrorPedido);
  assert.equal(await stock(a), 5);
  assert.equal(await stock(b), 1);
  assert.equal(await db.order.count(), 0);
});

test("diez compras a la vez de la última unidad: solo una se concreta", async () => {
  const r = await Promise.allSettled(Array.from({ length: 10 }, () => crearPedido(pedido([{ productId: b, quantity: 1 }], 1000))));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal(await stock(b), 0);
});

test("compras cruzadas a la vez no se bloquean entre sí", async () => {
  await db.product.updateMany({ data: { stock: 100 } });
  await Promise.all(Array.from({ length: 8 }, (_, i) => {
    const l = [{ productId: a, quantity: 1 }, { productId: b, quantity: 1 }];
    return crearPedido(pedido(i % 2 ? l : l.reverse(), 1350));
  }));
  assert.equal(await stock(a), 92);
  assert.equal(await stock(b), 92);
});

test("el doble envío crea un solo pedido", async () => {
  const d = pedido([{ productId: a, quantity: 1 }], 350);
  const [x, y] = await Promise.all([crearPedido(d), crearPedido(d)]);
  assert.equal(x.id, y.id);
  assert.equal(await stock(a), 4);
});

test("rechaza el pedido si el precio cambió o el producto está oculto", async () => {
  await assert.rejects(crearPedido(pedido([{ productId: a, quantity: 1 }], 1)), /precio cambió/);
  await db.product.update({ where: { id: a }, data: { active: false } });
  await assert.rejects(crearPedido(pedido([{ productId: a, quantity: 1 }], 350)), /disponible/);
  assert.equal(await stock(a), 5);
});

test("cancelar devuelve el stock una sola vez", async () => {
  const o = await crearPedido(pedido([{ productId: a, quantity: 3 }], 1050));
  const r = await Promise.allSettled([cambiarEstado(o.id, "CANCELADO"), cambiarEstado(o.id, "CANCELADO")]);
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal(await stock(a), 5);
  await assert.rejects(cambiarEstado(o.id, "CONFIRMADO"), ErrorPedido);
});

test("el ajuste manual no deja el stock en negativo", async () => {
  await moverStock(a, 10, "Compra");
  await moverStock(a, -15, null);
  assert.equal(await stock(a), 0);
  await assert.rejects(moverStock(a, -1, null), ErrorPedido);
  await assert.rejects(moverStock(a, 1.5, null), ErrorPedido);
});

test("la oferta vigente se cobra, la vencida no, y la de registrados solo con cuenta", async () => {
  const u = await db.user.create({ data: { email: "x@x.test", name: "X", passwordHash: "-" } });
  await db.product.update({ where: { id: a }, data: { offerCents: 200, offerEndsAt: new Date(Date.now() + 60_000) } });
  assert.equal((await crearPedido(pedido([{ productId: a, quantity: 1 }], 200))).totalCents, 200);
  await db.product.update({ where: { id: a }, data: { offerMembers: true } });
  await assert.rejects(crearPedido(pedido([{ productId: a, quantity: 1 }], 200)), /precio cambió/);
  const o = await crearPedido({ ...pedido([{ productId: a, quantity: 1 }], 200), userId: u.id });
  assert.equal(o.userId, u.id);
  await db.product.update({ where: { id: a }, data: { offerEndsAt: new Date(Date.now() - 1) } });
  await assert.rejects(crearPedido({ ...pedido([{ productId: a, quantity: 1 }], 200), userId: u.id }), /precio cambió/);
});

test("un taller no acepta más inscripciones que cupos, y cancelar libera el cupo", async () => {
  const futuro = new Date(Date.now() + 86_400_000);
  const t = await db.activity.create({ data: { type: "TALLER", title: "T", slug: "t", startsAt: futuro, capacity: 3 } });
  const us = await Promise.all(Array.from({ length: 8 }, (_, i) => db.user.create({ data: { email: `${i}@x.test`, name: "X", passwordHash: "-" } })));
  const r = await Promise.allSettled(us.map((u) => inscribir(t.id, u.id)));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 3);
  assert.equal(await db.enrollment.count(), 3);
  const dentro = await db.enrollment.findFirstOrThrow();
  await inscribir(t.id, dentro.userId); // Repetir no falla ni ocupa otro cupo.
  await cancelarInscripcion(t.id, dentro.userId);
  assert.equal(await db.enrollment.count(), 2);
  await db.activity.update({ where: { id: t.id }, data: { startsAt: new Date(Date.now() - 1) } });
  await assert.rejects(inscribir(t.id, dentro.userId), ErrorPedido);
});
