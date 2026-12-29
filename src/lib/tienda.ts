/** Datos de la tienda. Se configuran en .env; lo vacío no se muestra. */
const env = (k: string) => process.env[k]?.trim() || null;

export const tienda = {
  nombre: "Color&Papel",
  direccion: env("STORE_ADDRESS"),
  horario: env("STORE_HOURS"),
  telefono: env("STORE_PHONE"),
  whatsapp: env("STORE_WHATSAPP")?.replace(/\D/g, "") || null,
  /** Usuario de Telegram, sin @. */
  telegram: env("STORE_TELEGRAM")?.replace(/^(https?:\/\/t\.me\/|@)/, "") || null,
  email: env("STORE_EMAIL"),
  datosBancarios: env("STORE_BANK_DETAILS"),
};
