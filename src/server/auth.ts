import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "sesion";
const DIAS = 14;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Frena los intentos repetidos: 5 fallos por correo cada 15 minutos. */
const fallos = new Map<string, { n: number; hasta: number }>();
const VENTANA = 15 * 60_000;
const senuelo = hashPassword(randomBytes(16).toString("hex"));

/** Devuelve el usuario, o el mensaje de error que hay que mostrar. */
export async function iniciarSesion(email: string, clave: string) {
  const ahora = Date.now();
  for (const [k, f] of fallos) if (f.hasta < ahora) fallos.delete(k);
  const f = fallos.get(email) ?? { n: 0, hasta: ahora + VENTANA };
  if (f.n >= 5) return "Demasiados intentos. Espera 15 minutos y vuelve a probar.";
  // Se cuenta antes de verificar, para que los intentos simultáneos también sumen.
  f.n++;
  fallos.set(email, f);

  const user = await db.user.findUnique({ where: { email } });
  // Siempre se verifica una clave, para no revelar por el tiempo si el correo existe.
  const ok = await verifyPassword(clave, user?.passwordHash ?? (await senuelo));
  if (!user || !ok) return "El correo o la contraseña no son correctos.";
  fallos.delete(email);
  await abrirSesion(user.id);
  return user;
}

async function abrirSesion(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DIAS * 86_400_000);
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({ data: { tokenHash: hash(token), userId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function registrar(d: { name: string; email: string; phone: string; clave: string }) {
  const { clave, ...datos } = d;
  const user = await db.user.create({ data: { ...datos, passwordHash: await hashPassword(clave) } });
  await abrirSesion(user.id);
}

export async function cerrarSesion() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(COOKIE);
}

export const usuarioActual = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({
    where: { tokenHash: hash(token) },
    select: { expiresAt: true, user: { select: { id: true, name: true, email: true, phone: true, role: true } } },
  });
  return s && s.expiresAt > new Date() ? s.user : null;
});

/** Toda página y toda acción del panel empieza por aquí. */
export async function exigirAdmin() {
  const u = await usuarioActual();
  if (!u) redirect("/entrar?volver=/admin");
  if (u.role !== "ADMIN") redirect("/cuenta");
  return u;
}
