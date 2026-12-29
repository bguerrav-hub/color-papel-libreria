"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { type Estado, exito, fallo } from "@/lib/accion";
import { rutaSegura } from "@/lib/ruta";
import { cancelarInscripcion, inscribir } from "@/server/actividades";
import { type Respuesta, responder } from "@/server/asistente";
import { cerrarSesion, iniciarSesion, registrar, usuarioActual } from "@/server/auth";
import { ErrorPedido } from "@/server/pedidos";

export async function entrar(_: Estado, datos: FormData): Promise<Estado> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const r = await iniciarSesion(email, String(datos.get("clave") ?? "").slice(0, 200));
  if (typeof r === "string") return fallo(r);
  redirect(rutaSegura(datos.get("volver")) ?? (r.role === "ADMIN" ? "/admin" : "/cuenta"));
}

const esquema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Revisa el correo.").max(200)),
  phone: z
    .string()
    .trim()
    .max(30, "Revisa el teléfono.")
    .refine((s) => /^[\d\s()+-]+$/.test(s) && s.replace(/\D/g, "").length >= 7, "Revisa el teléfono."),
  clave: z.string().min(8, "La contraseña necesita al menos 8 caracteres.").max(200),
});

export async function crearCuenta(_: Estado, datos: FormData): Promise<Estado> {
  const r = esquema.safeParse(Object.fromEntries(datos));
  if (!r.success) return fallo(r.error.issues[0].message);
  try {
    await registrar(r.data);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fallo("Ya hay una cuenta con ese correo. Prueba a entrar.");
    }
    throw e;
  }
  redirect(rutaSegura(datos.get("volver")) ?? "/cuenta");
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}

export async function cambiarInscripcion(_: Estado, datos: FormData): Promise<Estado> {
  const id = String(datos.get("id"));
  const u = await usuarioActual();
  if (!u) redirect(`/entrar?volver=/actividades/${encodeURIComponent(String(datos.get("slug")))}`);
  const cancelar = datos.get("hacer") === "cancelar";
  try {
    if (cancelar) await cancelarInscripcion(id, u.id);
    else await inscribir(id, u.id);
  } catch (e) {
    if (!(e instanceof ErrorPedido)) throw e;
    revalidatePath("/", "layout");
    return fallo(e.message);
  }
  revalidatePath("/", "layout");
  return exito(cancelar ? "Cancelaste tu inscripción" : "Tu lugar está reservado");
}

export async function preguntar(texto: string): Promise<Respuesta> {
  return responder(String(texto).slice(0, 300));
}
