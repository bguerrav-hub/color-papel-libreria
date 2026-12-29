const LOCALE = process.env.LOCALE || "es-419";
const CURRENCY = process.env.CURRENCY || "USD";
const TIME_ZONE = process.env.TIME_ZONE || "UTC";

const dinero = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  currencyDisplay: "narrowSymbol",
});
const fechaHora = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});

/** Decimales que usa la moneda: 0 en CLP, 2 en USD. */
export const decimalesMoneda = dinero.resolvedOptions().maximumFractionDigits ?? 2;

export const precio = (cents: number) => dinero.format(cents / 100);
export const fecha = (d: Date) => fechaHora.format(d);

const fechaLarga = new Intl.DateTimeFormat(LOCALE, {
  weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE,
});
const soloDia = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone: TIME_ZONE });
export const fechaActividad = (d: Date) => fechaLarga.format(d);
export const dia = (d: Date) => soloDia.format(d);

const partes = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE,
});
/** Fecha para un campo datetime-local ("2027-03-01T18:30"), en la hora de la tienda. */
export const fechaCampo = (d: Date) => partes.format(d).replace(" ", "T");

/** Lo contrario: lo escrito en el campo, en la hora de la tienda, a un instante real. */
export function leerFecha(texto: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(texto)) return null;
  const comoUtc = Date.parse(`${texto}:00Z`);
  if (Number.isNaN(comoUtc)) return null;
  // Dos pasadas bastan para acertar también cerca de un cambio de horario.
  let t = comoUtc;
  for (let i = 0; i < 2; i++) t += comoUtc - Date.parse(`${fechaCampo(new Date(t))}:00Z`);
  return new Date(t);
}

/**
 * Convierte lo que se escribe en un campo de precio a centésimos.
 * Acepta 12.50, 12,50, 1.250,50 y 1,250.50. Un solo separador seguido de tres
 * cifras (1.250) se lee como miles. Devuelve null si no es un precio válido.
 */
export function leerPrecio(texto: string): number | null {
  const t = texto.replace(/[\s$]/g, "");
  if (!/^\d[\d.,]*$/.test(t)) return null;
  const m = t.match(/^(.*?)(?:[.,](\d{1,2}))?$/);
  if (!m) return null;
  const entero = m[1];
  if (!/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(entero)) return null;
  const cents = Number(entero.replace(/[.,]/g, "")) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents <= 2_000_000_000 ? cents : null;
}

/** Valor para volver a mostrar un precio dentro de un campo de texto. */
export const precioCampo = (cents: number) =>
  cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);

/** Minúsculas, sin tildes ni signos: sirve para buscar y para armar enlaces. */
export const normalizar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Quita plurales y la z final, para que "lapiz" y "lapices" coincidan. */
const raiz = (p: string) => (p.length > 4 ? p.replace(/(es|s)$/, "").replace(/z$/, "c") : p);

/** Texto simplificado con el que se guardan y se buscan los productos. */
export const palabrasBusqueda = (s: string) => normalizar(s).split(" ").filter(Boolean).map(raiz);

export const slugify = (s: string) => normalizar(s).replace(/ /g, "-").slice(0, 80).replace(/-$/, "");
