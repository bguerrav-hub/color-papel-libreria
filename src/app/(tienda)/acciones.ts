"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { type Estado, exito, fallo } from "@/lib/accion";
import { usuarioActual } from "@/server/auth";
import { guardarCarrito, leerCarrito, MAX_CANTIDAD, MAX_LINEAS } from "@/server/carrito";
import { db } from "@/server/db";
import { crearPedido, ErrorPedido } from "@/server/pedidos";

const entero = z.coerce.number().int().min(0).max(MAX_CANTIDAD);

export async function agregar(_: Estado, datos: FormData): Promise<Estado> {
  const r = z.object({ id: z.string().max(40), cantidad: entero.min(1) }).safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo("Elige una cantidad válida.");
  const { id, cantidad } = r.data;
  const p = await db.product.findFirst({ where: { id, active: true }, select: { stock: true } });
  if (!p || p.stock === 0) return fallo("Este producto se agotó.");

  const carrito = await leerCarrito();
  const ya = carrito.get(id) ?? 0;
  if (!ya && carrito.size >= MAX_LINEAS) return fallo("Tu carrito ya tiene el máximo de productos distintos.");
  const total = Math.min(ya + cantidad, p.stock, MAX_CANTIDAD);
  if (total === ya) return fallo(`Ya tienes en el carrito las ${ya} unidades disponibles.`);
  carrito.set(id, total);
  await guardarCarrito(carrito);
  return exito(total < ya + cantidad ? `Agregamos ${total - ya}: no quedan más.` : "Agregado al carrito");
}

export async function cambiarCantidad(id: string, cantidad: number) {
  const n = entero.safeParse(cantidad);
  if (!n.success) return;
  const carrito = await leerCarrito();
  if (!carrito.has(id)) return;
  if (n.data === 0) carrito.delete(id);
  else carrito.set(id, n.data);
  await guardarCarrito(carrito);
}

const opcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null);

const esquema = z
  .object({
    checkoutKey: z.uuid(),
    expectedTotalCents: z.coerce.number().int(),
    customerName: z.string().trim().min(2, "Escribe tu nombre.").max(100),
    customerPhone: z
      .string()
      .trim()
      .max(30, "Revisa el teléfono.")
      .refine((s) => /^[\d\s()+-]+$/.test(s) && s.replace(/\D/g, "").length >= 7, "Revisa el teléfono."),
    customerEmail: z.union([z.literal("").transform(() => null), z.email("Revisa el correo.").max(200)]),
    delivery: z.enum(["RETIRO", "ENVIO"], "Elige cómo quieres recibirlo."),
    address: opcional(300).default(null),
    payment: z.enum(["EFECTIVO", "TRANSFERENCIA"], "Elige cómo quieres pagar."),
    notes: opcional(500),
  })
  .refine((d) => d.delivery === "RETIRO" || (d.address?.length ?? 0) >= 5, "Escribe la dirección de envío.");

export async function confirmarPedido(_: Estado, datos: FormData): Promise<Estado> {
  const r = esquema.safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo(r.error.issues[0].message);

  let token: string;
  try {
    const lines = [...(await leerCarrito())].map(([productId, quantity]) => ({ productId, quantity }));
    token = (await crearPedido({ ...r.data, lines, userId: (await usuarioActual())?.id ?? null })).publicToken;
  } catch (e) {
    if (!(e instanceof ErrorPedido)) throw e;
    revalidatePath("/checkout");
    return fallo(e.message);
  }
  await guardarCarrito(new Map());
  redirect(`/pedido/${token}`);
}
