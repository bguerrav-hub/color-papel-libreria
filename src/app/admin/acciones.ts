"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { ActivityType, OrderStatus } from "@/generated/prisma/enums";
import { type Estado, exito, fallo } from "@/lib/accion";
import { leerFecha, leerPrecio, palabrasBusqueda, slugify } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { cambiarEstado, ErrorPedido, moverStock } from "@/server/pedidos";

const esRepetido = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

// ---------- Pedidos ----------

export async function actualizarEstado(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const r = z.object({ id: z.string(), estado: z.enum(OrderStatus) }).safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo("Estado inválido.");
  try {
    await cambiarEstado(r.data.id, r.data.estado);
  } catch (e) {
    if (e instanceof ErrorPedido) return fallo(e.message);
    throw e;
  }
  revalidatePath("/", "layout");
  return exito("Estado actualizado");
}

export async function marcarPago(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  await db.order.updateMany({
    where: { id: String(datos.get("id")) },
    data: { paidAt: datos.get("pagado") === "si" ? new Date() : null },
  });
  revalidatePath("/admin", "layout");
  return exito("Pago actualizado");
}

// ---------- Productos ----------

const MAX_FOTO = 3 * 1024 * 1024;

/** Se mira el contenido del archivo, no el tipo que declara el navegador. */
function tipoImagen(b: Uint8Array): string | null {
  const ascii = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && ascii(1, 3) === "PNG") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "image/webp";
  return null;
}

const textoOpcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null);
const unidades = (campo: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,6}$/, `${campo}: escribe un número entero.`)
    .transform(Number);

const dinero = (mensaje: string) =>
  z.string().transform((s, ctx) => {
    const c = leerPrecio(s);
    if (c !== null) return c;
    ctx.addIssue({ code: "custom", message: mensaje });
    return z.NEVER;
  });

const esquemaProducto = z.object({
  name: z.string().trim().min(2, "Escribe el nombre del producto.").max(150),
  categoryId: z.string().min(1, "Elige una categoría."),
  brand: textoOpcional(80),
  sku: textoOpcional(60),
  description: z.string().trim().max(3000, "La descripción es demasiado larga."),
  priceCents: dinero("Revisa el precio.").refine((c) => c > 0, "Revisa el precio."),
  offerCents: z.union([z.literal("").transform(() => null), dinero("Revisa el precio de oferta.")]),
  // La oferta vale hasta el final del día elegido.
  offerEndsAt: z.string().transform((s, ctx) => {
    if (!s) return null;
    const d = leerFecha(`${s}T23:59`);
    if (d) return d;
    ctx.addIssue({ code: "custom", message: "Revisa la fecha de la oferta." });
    return z.NEVER;
  }),
  minStock: unidades("Aviso de stock bajo"),
  stock: unidades("Stock inicial").optional(),
});

export async function guardarProducto(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const id = String(datos.get("id") ?? "") || null;
  const r = esquemaProducto.safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo(r.error.issues[0].message);
  const { stock = 0, ...campos } = r.data;
  if (campos.offerCents !== null && (campos.offerCents === 0 || campos.offerCents >= campos.priceCents)) {
    return fallo("El precio de oferta tiene que ser menor que el precio normal.");
  }

  let foto: { mimeType: string; data: Uint8Array<ArrayBuffer> } | null = null;
  const archivo = datos.get("foto");
  if (archivo instanceof File && archivo.size > 0) {
    if (archivo.size > MAX_FOTO) return fallo("La foto pesa más de 3 MB. Usa una más liviana.");
    const data = new Uint8Array(await archivo.arrayBuffer());
    const mimeType = tipoImagen(data);
    if (!mimeType) return fallo("La foto tiene que ser JPG, PNG o WebP.");
    foto = { mimeType, data };
  }

  const data = {
    ...campos,
    searchText: palabrasBusqueda([campos.name, campos.brand, campos.sku].filter(Boolean).join(" ")).join(" "),
    active: datos.has("active"),
    featured: datos.has("featured"),
    offerMembers: datos.has("offerMembers"),
  };

  try {
    await db.$transaction(async (tx) => {
      let productId = id;
      if (productId) {
        await tx.product.update({ where: { id: productId }, data });
      } else {
        const base = slugify(data.name) || "producto";
        let slug = base;
        for (let i = 2; await tx.product.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
        const p = await tx.product.create({ data: { ...data, slug, stock } });
        productId = p.id;
        if (stock) await tx.stockMovement.create({ data: { productId, type: "INICIAL", quantity: stock } });
      }
      if (foto || datos.has("quitarFoto")) await tx.productImage.deleteMany({ where: { productId } });
      if (foto) await tx.productImage.create({ data: { ...foto, productId } });
    });
  } catch (e) {
    if (esRepetido(e)) return fallo("Ya hay otro producto con ese código.");
    if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2025" || e.code === "P2003")) {
      return fallo("El producto o la categoría ya no existe. Actualiza la página.");
    }
    throw e;
  }
  revalidatePath("/", "layout");
  if (!id) redirect("/admin/productos");
  return exito("Cambios guardados");
}

export async function eliminarProducto(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const id = String(datos.get("id"));
  const abiertos = await db.order.count({
    where: { status: { in: ["PENDIENTE", "CONFIRMADO", "LISTO"] }, items: { some: { productId: id } } },
  });
  if (abiertos) return fallo("Está en un pedido sin entregar. Termina ese pedido o deja el producto oculto.");
  await db.product.deleteMany({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/productos");
}

export async function ajustarStock(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const n = Number(datos.get("cantidad"));
  const signo = datos.get("sentido") === "quitar" ? -1 : 1;
  try {
    await moverStock(String(datos.get("id")), signo * Math.abs(n), String(datos.get("nota") ?? "").trim().slice(0, 200) || null);
  } catch (e) {
    if (e instanceof ErrorPedido) return fallo(e.message);
    throw e;
  }
  revalidatePath("/", "layout");
  return exito("Stock actualizado");
}

// ---------- Categorías ----------

export async function guardarCategoria(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const r = z
    .object({
      id: z.string().optional(),
      name: z.string().trim().min(2, "Escribe el nombre de la categoría.").max(60),
      icon: z.enum(["cuaderno", "lapiz", "pincel", "papel", "tijeras", "libro"]),
    })
    .safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo(r.error.issues[0].message);
  const { id, name, icon } = r.data;
  try {
    if (id) await db.category.updateMany({ where: { id }, data: { name, icon } });
    else {
      const slug = slugify(name);
      if (!slug) return fallo("El nombre necesita letras o números.");
      await db.category.create({ data: { name, icon, slug, position: await db.category.count() } });
    }
  } catch (e) {
    if (esRepetido(e)) return fallo("Ya hay una categoría con ese nombre.");
    throw e;
  }
  revalidatePath("/", "layout");
  return exito(id ? "Guardada" : "Categoría creada");
}

export async function eliminarCategoria(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const { count } = await db.category.deleteMany({ where: { id: String(datos.get("id")), products: { none: {} } } });
  if (!count) return fallo("Tiene productos. Muévelos a otra categoría antes de eliminarla.");
  revalidatePath("/", "layout");
  return exito("Eliminada");
}

// ---------- Eventos, talleres y actividades ----------

const esquemaActividad = z.object({
  type: z.enum(ActivityType),
  title: z.string().trim().min(3, "Escribe el título.").max(150),
  description: z.string().trim().max(3000, "La descripción es demasiado larga."),
  place: textoOpcional(150),
  startsAt: z.string().transform((s, ctx) => {
    const d = leerFecha(s);
    if (d) return d;
    ctx.addIssue({ code: "custom", message: "Elige la fecha y la hora." });
    return z.NEVER;
  }),
  capacity: z.union([z.literal("").transform(() => null), unidades("Cupos").refine((n) => n > 0, "Los cupos tienen que ser 1 o más.")]),
  priceCents: z.union([z.literal("").transform(() => 0), dinero("Revisa el precio.")]),
});

export async function guardarActividad(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const id = String(datos.get("id") ?? "") || null;
  const r = esquemaActividad.safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo(r.error.issues[0].message);
  const data = { ...r.data, published: datos.has("published") };

  if (id) {
    const inscritos = await db.enrollment.count({ where: { activityId: id } });
    if (data.capacity !== null && data.capacity < inscritos) {
      return fallo(`Ya hay ${inscritos} personas inscritas: los cupos no pueden ser menos.`);
    }
    const { count } = await db.activity.updateMany({ where: { id }, data });
    if (!count) return fallo("La actividad ya no existe.");
    revalidatePath("/", "layout");
    return exito("Cambios guardados");
  }
  const base = slugify(data.title) || "actividad";
  let slug = base;
  for (let i = 2; await db.activity.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
  await db.activity.create({ data: { ...data, slug } });
  revalidatePath("/", "layout");
  redirect("/admin/actividades");
}

export async function eliminarActividad(_: Estado, datos: FormData): Promise<Estado> {
  await exigirAdmin();
  const { count } = await db.activity.deleteMany({ where: { id: String(datos.get("id")), enrollments: { none: {} } } });
  if (!count) return fallo("Tiene personas inscritas. Quita la marca de publicada para ocultarla.");
  revalidatePath("/", "layout");
  redirect("/admin/actividades");
}
