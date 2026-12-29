import "server-only";
import { entregas, tiposActividad } from "@/lib/etiquetas";
import { fechaActividad, normalizar, palabrasBusqueda, precio } from "@/lib/formato";
import { disponibles, ofertaVigente, precioVigente } from "@/lib/precio";
import { tienda } from "@/lib/tienda";
import { usuarioActual } from "./auth";
import { db } from "./db";

export type Respuesta = { texto: string; enlaces?: { texto: string; detalle?: string; href: string }[] };

const VACIAS = new Set(
  palabrasBusqueda(
    "hola buenas buenos dias tardes noches quiero quisiera busco buscar necesito tienen tiene hay venden vende algun alguna algunos algunas un una unos unas el la los las de del para por con sin y o en me mi que cual cuales cuanto cuanta cuantos cuantas cuesta cuestan vale valen precio precios stock queda quedan disponible disponibles producto productos favor gracias comprar ver mostrar muestrame dame es son",
  ),
);

/** Temas fijos: palabras que los activan y su respuesta. El primero que coincide gana. */
const temas: { si: RegExp; responder: () => Promise<Respuesta> | Respuesta }[] = [
  { si: /\b(taller|talleres|evento|eventos|actividad|actividades|curso|cursos|inscrib\w*|inscripcion\w*)\b/, responder: actividades },
  { si: /\b(oferta|ofertas|descuento|descuentos|promocion|promociones|rebaja|rebajas)\b/, responder: ofertas },
  {
    si: /\b(horario|horarios|abren|abierto|cierran|direccion|ubicacion|ubicados|donde (estan|queda|quedan))\b/,
    responder: () => {
      const datos = [tienda.direccion && `Estamos en ${tienda.direccion}.`, tienda.horario && `Horario: ${tienda.horario}.`].filter(Boolean);
      return datos.length ? { texto: datos.join(" ") } : contacto("Todavía no tengo ese dato.");
    },
  },
  {
    si: /\b(envio|envios|envian|despacho|despachan|domicilio|delivery|retiro|retirar|entrega|entregas)\b/,
    responder: () => ({
      texto: `Al hacer el pedido eliges entre ${entregas.RETIRO.toLowerCase()} y ${entregas.ENVIO.toLowerCase()}. El costo y el horario del envío se acuerdan contigo después.`,
    }),
  },
  {
    si: /\b(pago|pagos|pagar|transferencia|efectivo|tarjeta|tarjetas)\b/,
    responder: () => ({ texto: "Puedes pagar en efectivo al recibir tu pedido o por transferencia. Por ahora no hay pago con tarjeta en la página." }),
  },
  {
    si: /\b(cuenta|registr\w*|contrasena|clave)\b/,
    responder: () => ({
      texto: "Con una cuenta ves tus pedidos, te inscribes en talleres y accedes a las ofertas para clientes registrados. También puedes comprar sin cuenta.",
      enlaces: [{ texto: "Crear una cuenta", href: "/registro" }, { texto: "Entrar", href: "/entrar" }],
    }),
  },
  {
    si: /\b(pedido|pedidos|orden)\b/,
    responder: async () =>
      (await usuarioActual())
        ? { texto: "En tu cuenta está el estado de cada pedido.", enlaces: [{ texto: "Ver mis pedidos", href: "/cuenta" }] }
        : { texto: "Si compraste con tu cuenta, entra para ver tus pedidos. Si compraste sin cuenta, usa el enlace que te dimos al confirmar.", enlaces: [{ texto: "Entrar", href: "/entrar" }] },
  },
  {
    si: /\b(carrito|como compro|como comprar|como funciona)\b/,
    responder: () => ({
      texto: "Elige un producto, toca “Agregar al carrito” y, cuando termines, abre el carrito y toca “Hacer el pedido”.",
      enlaces: [{ texto: "Ver el catálogo", href: "/catalogo" }, { texto: "Ver mi carrito", href: "/carrito" }],
    }),
  },
  { si: /\b(persona|humano|whatsapp|wasap|wassap|telegram|telefono|contacto|contactar|hablar)\b/, responder: () => contacto("") },
];

export function enlacesContacto() {
  return [
    ...(tienda.whatsapp ? [{ texto: "WhatsApp", href: `https://wa.me/${tienda.whatsapp}` }] : []),
    ...(tienda.telegram ? [{ texto: "Telegram", href: `https://t.me/${encodeURIComponent(tienda.telegram)}` }] : []),
  ];
}

function contacto(antes: string): Respuesta {
  const enlaces = enlacesContacto();
  const texto = enlaces.length ? "Escríbenos y te responde una persona de la librería." : "Puedes preguntarnos directamente en la librería.";
  return { texto: `${antes} ${texto}`.trim(), enlaces };
}

async function actividades(): Promise<Respuesta> {
  const lista = await db.activity.findMany({
    where: { published: true, startsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
    take: 4,
  });
  if (!lista.length) return { texto: "Ahora no hay talleres ni eventos programados." };
  return {
    texto: "Esto es lo próximo:",
    enlaces: lista.map((a) => ({ texto: a.title, detalle: `${tiposActividad[a.type]}, ${fechaActividad(a.startsAt)}`, href: `/actividades/${a.slug}` })),
  };
}

async function ofertas(): Promise<Respuesta> {
  const lista = (
    await db.product.findMany({ where: { active: true, stock: { gt: 0 }, offerCents: { not: null } }, orderBy: { updatedAt: "desc" } })
  ).filter((p) => ofertaVigente(p) !== null);
  if (!lista.length) return { texto: "Ahora no hay ofertas activas." };
  return {
    texto: "Estas son las ofertas de hoy:",
    enlaces: [
      ...lista.slice(0, 4).map((p) => ({
        texto: p.name,
        detalle: `${precio(ofertaVigente(p)!)}, antes ${precio(p.priceCents)}${p.offerMembers ? ", con tu cuenta" : ""}`,
        href: `/producto/${p.slug}`,
      })),
      { texto: "Ver todas las ofertas", href: "/ofertas" },
    ],
  };
}

async function productos(palabras: string[]): Promise<Respuesta | null> {
  const registrado = (await usuarioActual()) !== null;
  const candidatos = await db.product.findMany({
    where: { active: true, OR: palabras.map((t) => ({ searchText: { contains: t } })) },
    take: 200,
  });
  // Primero lo que coincide con más palabras y, entre iguales, lo que tiene stock.
  const puntos = (s: string) => palabras.filter((t) => s.includes(t)).length;
  const mejor = Math.max(0, ...candidatos.map((p) => puntos(p.searchText)));
  const lista = candidatos.filter((p) => puntos(p.searchText) === mejor).sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  const categoria = (await db.category.findMany({ where: { products: { some: { active: true } } } })).find((c) =>
    palabrasBusqueda(c.name).some((w) => palabras.includes(w)),
  );
  const enlaces = lista.slice(0, 4).map((p) => ({
    texto: p.name,
    detalle: `${precio(precioVigente(p, registrado))}, ${disponibles(p.stock).toLowerCase()}`,
    href: `/producto/${p.slug}`,
  }));
  if (categoria) enlaces.push({ texto: `Ver todo en ${categoria.name}`, detalle: "", href: `/catalogo?categoria=${categoria.slug}` });
  return enlaces.length ? { texto: "Esto es lo que encontré:", enlaces } : null;
}

/** Responde con datos reales de la tienda; no inventa ni usa servicios externos. */
export async function responder(pregunta: string): Promise<Respuesta> {
  const t = normalizar(pregunta);
  const palabras = palabrasBusqueda(pregunta).filter((w) => w.length > 2 && !VACIAS.has(w)).slice(0, 8);
  const tema = temas.find((x) => x.si.test(t));
  if (tema) return tema.responder();
  if (palabras.length) {
    return (await productos(palabras)) ?? { ...contacto("No encontré eso en el catálogo. Prueba con otra palabra, como “cuaderno” o “témpera”.") };
  }
  return { texto: "Hola. Dime qué producto buscas, o pregúntame por ofertas, talleres, envíos o tu pedido." };
}
