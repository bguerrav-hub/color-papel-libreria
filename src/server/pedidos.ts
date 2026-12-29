import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import type { DeliveryMethod, OrderStatus, PaymentMethod } from "@/generated/prisma/enums";
import { siguientes } from "@/lib/etiquetas";
import { precioVigente } from "@/lib/precio";
import { db } from "./db";

export type DatosPedido = {
  checkoutKey: string;
  /** Cliente registrado, o null si compra sin cuenta. */
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  delivery: DeliveryMethod;
  address: string | null;
  payment: PaymentMethod;
  notes: string | null;
  /** Total que vio el cliente. Si ya no coincide, el pedido no se crea. */
  expectedTotalCents: number;
  lines: { productId: string; quantity: number }[];
};

/** Error con un mensaje que se le puede mostrar a la persona. */
export class ErrorPedido extends Error {}

/**
 * Crea el pedido y descuenta el stock en una sola transacción. Los precios
 * salen siempre de la base, nunca del navegador.
 */
export async function crearPedido(d: DatosPedido) {
  const previo = await db.order.findUnique({ where: { checkoutKey: d.checkoutKey } });
  if (previo) return previo;
  if (d.lines.length === 0) throw new ErrorPedido("Tu carrito está vacío.");

  try {
    return await db.$transaction(async (tx) => {
      // Siempre en el mismo orden, para que dos compras a la vez no se bloqueen.
      const lines = [...d.lines].sort((a, b) => (a.productId < b.productId ? -1 : 1));
      const items: Prisma.OrderItemCreateWithoutOrderInput[] = [];
      let totalCents = 0;

      for (const { productId, quantity } of lines) {
        if (!Number.isInteger(quantity) || quantity < 1) throw new ErrorPedido("Cantidad inválida.");
        // La condición de stock va dentro del UPDATE: no se puede vender de más.
        const { count } = await tx.product.updateMany({
          where: { id: productId, active: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        const p = await tx.product.findUnique({ where: { id: productId } });
        if (!p || !p.active) throw new ErrorPedido("Un producto de tu carrito ya no está disponible. Revisa el carrito.");
        if (count === 0) {
          throw new ErrorPedido(
            p.stock > 0
              ? `Solo quedan ${p.stock} de “${p.name}”. Ajusta la cantidad en el carrito.`
              : `“${p.name}” se agotó. Quítalo del carrito para continuar.`,
          );
        }
        const priceCents = precioVigente(p, d.userId !== null);
        items.push({ name: p.name, priceCents, quantity, product: { connect: { id: p.id } } });
        totalCents += priceCents * quantity;
      }

      if (totalCents > 2_000_000_000) throw new ErrorPedido("El pedido es demasiado grande. Escríbenos para coordinarlo.");
      if (totalCents !== d.expectedTotalCents) {
        throw new ErrorPedido("Algún precio cambió mientras comprabas. Revisa el nuevo total y vuelve a confirmar.");
      }

      const order = await tx.order.create({
        data: {
          publicToken: randomBytes(16).toString("base64url"),
          checkoutKey: d.checkoutKey,
          user: d.userId ? { connect: { id: d.userId } } : undefined,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          customerEmail: d.customerEmail,
          delivery: d.delivery,
          address: d.delivery === "ENVIO" ? d.address : null,
          payment: d.payment,
          notes: d.notes,
          totalCents,
          items: { create: items },
        },
      });
      await tx.stockMovement.createMany({
        data: lines.map((l) => ({
          productId: l.productId,
          type: "VENTA" as const,
          quantity: -l.quantity,
          note: `Pedido #${order.number}`,
        })),
      });
      return order;
    });
  } catch (e) {
    // Doble envío simultáneo: el otro llegó primero, se devuelve ese pedido.
    const repetido = await db.order.findUnique({ where: { checkoutKey: d.checkoutKey } });
    if (repetido) return repetido;
    throw e;
  }
}

/** Cambia el estado de un pedido. Al cancelar, los productos vuelven al stock. */
export async function cambiarEstado(id: string, nuevo: OrderStatus) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new ErrorPedido("El pedido no existe.");
    if (!siguientes[order.status].includes(nuevo)) {
      throw new ErrorPedido("El pedido ya cambió de estado. Actualiza la página.");
    }
    // Se exige el estado leído, para que dos clics no devuelvan el stock dos veces.
    const { count } = await tx.order.updateMany({
      where: { id, status: order.status },
      data: { status: nuevo },
    });
    if (count === 0) throw new ErrorPedido("El pedido ya cambió de estado. Actualiza la página.");
    if (nuevo !== "CANCELADO") return;

    const items = order.items
      .flatMap((i) => (i.productId ? [{ productId: i.productId, quantity: i.quantity }] : []))
      .sort((a, b) => (a.productId < b.productId ? -1 : 1));
    for (const i of items) {
      await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
      await tx.stockMovement.create({
        data: { ...i, type: "CANCELACION", note: `Pedido #${order.number}` },
      });
    }
  });
}

/** Suma o resta stock a mano y lo deja anotado en el historial. */
export async function moverStock(productId: string, quantity: number, note: string | null) {
  if (!Number.isInteger(quantity) || quantity === 0 || Math.abs(quantity) > 1_000_000) {
    throw new ErrorPedido("Escribe una cantidad entera distinta de cero.");
  }
  await db.$transaction(async (tx) => {
    const { count } = await tx.product.updateMany({
      where: { id: productId, stock: { gte: Math.max(0, -quantity), lte: 1_000_000_000 } },
      data: { stock: { increment: quantity } },
    });
    if (count === 0) throw new ErrorPedido("No puedes quitar más unidades de las que hay.");
    await tx.stockMovement.create({
      data: { productId, quantity, note, type: quantity > 0 ? "INGRESO" : "AJUSTE" },
    });
  });
}
