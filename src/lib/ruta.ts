/** Acepta solo rutas de esta misma página, para no mandar a nadie a otro sitio. */
export function rutaSegura(v: unknown): string | null {
  if (typeof v !== "string" || !v.startsWith("/")) return null;
  const u = new URL(v, "http://tienda.invalid");
  return u.host === "tienda.invalid" && !u.pathname.startsWith("//") ? u.pathname + u.search : null;
}
