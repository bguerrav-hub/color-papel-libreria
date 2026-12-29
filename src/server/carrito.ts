import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { precioVigente } from "@/lib/precio";
import { usuarioActual } from "./auth";
import { db } from "./db";

const COOKIE = "carrito";
export const MAX_LINEAS = 50;
export const MAX_CANTIDAD = 999;

/** El carrito vive en una cookie "id:cantidad" separada por puntos. */
export async function leerCarrito(): Promise<Map<string, number>> {
  const m = new Map<string, number>();
  for (const par of ((await cookies()).get(COOKIE)?.value ?? "").split(".").slice(0, MAX_LINEAS)) {
    const r = par.match(/^([a-z0-9]{10,40}):([1-9]\d{0,2})$/);
    if (r) m.set(r[1], Number(r[2]));
  }
  return m;
}

/** Solo se puede llamar desde una Server Action. */
export async function guardarCarrito(m: Map<string, number>) {
  const jar = await cookies();
  if (m.size === 0) return void jar.delete(COOKIE);
  jar.set(COOKIE, [...m].map(([id, n]) => `${id}:${n}`).join("."), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 86_400,
  });
}

/** Carrito con los datos y precios actuales de cada producto. */
export const verCarrito = cache(async () => {
  const m = await leerCarrito();
  const productos = m.size
    ? await db.product.findMany({
        where: { id: { in: [...m.keys()] }, active: true },
        include: { category: true, image: { select: { id: true } } },
      })
    : [];
  const registrado = (await usuarioActual()) !== null;
  const porId = new Map(productos.map((p) => [p.id, p]));
  const lineas = [...m].flatMap(([id, cantidad]) => {
    const producto = porId.get(id);
    return producto ? [{ producto, cantidad, precioCents: precioVigente(producto, registrado), falta: cantidad > producto.stock }] : [];
  });
  return {
    lineas,
    unidades: lineas.reduce((s, l) => s + l.cantidad, 0),
    totalCents: lineas.reduce((s, l) => s + l.cantidad * l.precioCents, 0),
    hayFaltantes: lineas.some((l) => l.falta),
  };
});
