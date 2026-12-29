type ConOferta = { priceCents: number; offerCents: number | null; offerEndsAt: Date | null; offerMembers: boolean };

/** Precio de la oferta si hoy está vigente, sin mirar para quién es. */
export const ofertaVigente = (p: ConOferta) =>
  p.offerCents !== null && p.offerCents < p.priceCents && (!p.offerEndsAt || p.offerEndsAt > new Date())
    ? p.offerCents
    : null;

/** Lo que paga esta persona. Es la única cuenta de precio de toda la app. */
export const precioVigente = (p: ConOferta, registrado: boolean) =>
  (registrado || !p.offerMembers ? ofertaVigente(p) : null) ?? p.priceCents;

export const disponibles = (n: number) => (n === 0 ? "Agotado" : n === 1 ? "Queda 1" : `${n} disponibles`);
