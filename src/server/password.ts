import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derivar = (clave: string, sal: Buffer) =>
  new Promise<Buffer>((ok, mal) =>
    scrypt(clave, sal, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) =>
      e ? mal(e) : ok(k),
    ),
  );

export async function hashPassword(clave: string) {
  const sal = randomBytes(16);
  return `${sal.toString("hex")}:${(await derivar(clave, sal)).toString("hex")}`;
}

export async function verifyPassword(clave: string, guardado: string) {
  const [sal, hash] = guardado.split(":").map((x) => Buffer.from(x, "hex"));
  const k = await derivar(clave, sal);
  return k.length === hash.length && timingSafeEqual(k, hash);
}
