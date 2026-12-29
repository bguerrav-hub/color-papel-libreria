import "dotenv/config";
import { palabrasBusqueda, slugify } from "../src/lib/formato";
import { db } from "../src/server/db";
import { hashPassword } from "../src/server/password";

/** Productos de ejemplo: nombre, precio en centésimos, stock, descripción, destacado. */
type Ejemplo = [string, number, number, string, boolean?];
const datos: { name: string; icon: string; products: Ejemplo[] }[] = [
  {
    name: "Cuadernos",
    icon: "cuaderno",
    products: [
      ["Cuaderno universitario cuadriculado, 100 hojas", 350, 60, "Tapa dura, espiral doble y hojas de 7 mm.", true],
      ["Cuaderno de croquis A4, 80 hojas", 690, 18, "Papel blanco de 110 g para lápiz y tinta."],
      ["Libreta de bolsillo punteada", 420, 4, "Cabe en cualquier bolsillo. Hojas color marfil."],
      ["Agenda semanal", 980, 12, "Una semana a la vista y espacio para notas."],
    ],
  },
  {
    name: "Escritura",
    icon: "lapiz",
    products: [
      ["Lápices grafito HB, caja de 12", 280, 45, "Con goma y mina resistente.", true],
      ["Bolígrafos azules, paquete de 4", 240, 80, "Punta media de 1 mm, secado rápido."],
      ["Destacadores pastel, set de 6", 560, 22, "Tonos suaves que no traspasan la hoja.", true],
      ["Marcadores permanentes, set de 4", 480, 0, "Negro, azul, rojo y verde."],
    ],
  },
  {
    name: "Arte y color",
    icon: "pincel",
    products: [
      ["Lápices de colores, 24 unidades", 750, 30, "Mina blanda y colores intensos.", true],
      ["Témperas, set de 12 colores", 620, 25, "Lavables, frascos de 15 ml."],
      ["Acuarelas, paleta de 18", 890, 9, "Incluye pincel y tapa con mezclador.", true],
      ["Pinceles redondos, set de 5", 540, 16, "Pelo sintético para témpera, acrílico y acuarela."],
    ],
  },
  {
    name: "Papelería",
    icon: "papel",
    products: [
      ["Resma de papel carta, 500 hojas", 590, 40, "Papel blanco de 75 g para impresora.", true],
      ["Cartulinas de colores, paquete de 10", 320, 55, "Diez colores surtidos.", true],
      ["Papel lustre, 24 hojas", 150, 70, "Para origami, collage y manualidades."],
      ["Notas adhesivas, 4 blocs", 310, 3, "Cuatro colores de 7,6 × 7,6 cm."],
    ],
  },
  {
    name: "Escolar",
    icon: "tijeras",
    products: [
      ["Tijeras escolares punta roma", 190, 50, "Mango cómodo para diestros y zurdos."],
      ["Pegamento en barra, 40 g", 170, 65, "Lavable y sin solventes."],
      ["Set de geometría", 380, 20, "Regla, dos escuadras y transportador."],
      ["Estuche con doble cierre", 850, 14, "Dos compartimientos para tener todo a mano.", true],
    ],
  },
  {
    name: "Libros",
    icon: "libro",
    products: [
      ["Libro para colorear, animales", 460, 24, "Cuarenta láminas para todas las edades."],
      ["Diccionario escolar de español", 1290, 8, "Definiciones claras y ejemplos de uso."],
    ],
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const clave = process.env.ADMIN_PASSWORD ?? "";
  if (!email || clave.length < 10) {
    throw new Error("Define ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 10 caracteres) en el archivo .env.");
  }
  const passwordHash = await hashPassword(clave);
  await db.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN", sessions: { deleteMany: {} } },
    create: { email, name: "Administración", role: "ADMIN", passwordHash },
  });
  console.log(`Administrador listo: ${email}`);

  if (process.argv.includes("--solo-admin")) return;
  if ((await db.category.count()) > 0) {
    console.log("Ya hay categorías: no se cargan productos de ejemplo.");
    return;
  }
  for (const [position, { name, icon, products }] of datos.entries()) {
    await db.category.create({
      data: {
        name,
        icon,
        position,
        slug: slugify(name),
        products: {
          create: products.map(([name, priceCents, stock, description, featured = false]) => ({
            name,
            slug: slugify(name),
            searchText: palabrasBusqueda(name).join(" "),
            priceCents,
            stock,
            description,
            featured,
            movements: stock ? { create: { type: "INICIAL" as const, quantity: stock } } : undefined,
          })),
        },
      },
    });
  }
  // Dos ofertas y tres actividades de ejemplo.
  const enDias = (n: number, hora = 0) => {
    const d = new Date(Date.now() + n * 86_400_000);
    if (hora) d.setUTCHours(hora, 0, 0, 0);
    return d;
  };
  await db.product.updateMany({ where: { slug: "lapices-de-colores-24-unidades" }, data: { offerCents: 590, offerEndsAt: enDias(30) } });
  await db.product.updateMany({ where: { slug: "acuarelas-paleta-de-18" }, data: { offerCents: 690, offerMembers: true } });
  await db.activity.createMany({
    data: [
      { type: "TALLER", title: "Taller de acuarela para principiantes", slug: "taller-de-acuarela", startsAt: enDias(20, 21), capacity: 12, priceCents: 1500, place: "Sala de la librería", description: "Dos horas para aprender a mezclar colores y pintar tu primera lámina. Los materiales están incluidos." },
      { type: "EVENTO", title: "Tarde de cuentos ilustrados", slug: "tarde-de-cuentos", startsAt: enDias(12, 20), capacity: 25, place: "Rincón infantil", description: "Lectura en voz alta y dibujo para niñas y niños de 4 a 9 años." },
      { type: "ACTIVIDAD", title: "Intercambio de libros", slug: "intercambio-de-libros", startsAt: enDias(26, 16), description: "Trae un libro que ya leíste y llévate otro." },
    ],
  });
  console.log("Productos, ofertas y actividades de ejemplo cargados.");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
