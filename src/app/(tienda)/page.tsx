import Image from "next/image";
import Link from "next/link";
import { Abanico, Dibujo } from "@/components/dibujo";
import { incluirCupos, ListaActividades } from "@/components/lista-actividades";
import { GrillaProductos, incluirVista } from "@/components/producto";
import { usuarioActual } from "@/server/auth";
import { db } from "@/server/db";

export default async function Inicio() {
  const registrado = (await usuarioActual()) !== null;
  const [categorias, destacados, actividades] = await Promise.all([
    db.category.findMany({ where: { products: { some: { active: true } } }, orderBy: { position: "asc" } }),
    db.product.findMany({
      where: { active: true, featured: true, stock: { gt: 0 } },
      include: incluirVista,
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.activity.findMany({
      where: { published: true, startsAt: { gt: new Date() } },
      include: incluirCupos,
      orderBy: { startsAt: "asc" },
      take: 3,
    }),
  ]);

  return (
    <>
      <section className="border-b border-linea bg-amarillo">
        <div className="contenido grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center lg:col-span-8">
            <div className="shrink-0 rounded-md border border-linea bg-papel p-2">
              <Image
                src="/logo.png"
                alt="Color&Papel Librería — Tu creatividad comienza aquí"
                width={640}
                height={640}
                className="h-36 w-auto object-contain md:h-44"
                priority
              />
            </div>
            <div className="flex flex-1 flex-col gap-4">
              <h1 className="text-4xl leading-[1.05] font-extrabold sm:text-5xl">
                Todo para escribir, dibujar y crear
              </h1>
              <p className="max-w-md text-lg">
                Cuadernos, lápices, papeles y materiales de arte. Haz tu pedido aquí y retíralo en la librería o recíbelo en casa.
              </p>
              <form action="/catalogo" className="flex max-w-md gap-2" role="search">
                <input
                  type="search"
                  name="q"
                  aria-label="Buscar productos"
                  placeholder="Busca cuadernos, témperas…"
                  className="campo min-w-0 border-tinta"
                />
                <button className="boton">Buscar</button>
              </form>
            </div>
          </div>
          <div className="flex items-center justify-center lg:col-span-4 lg:justify-end">
            <Abanico />
          </div>
        </div>
      </section>

      {categorias.length > 0 ? (
        <section className="contenido pt-14">
          <h2 className="text-2xl sm:text-3xl">Compra por categoría</h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categorias.map((c) => (
              <li key={c.id}>
                <Link href={`/catalogo?categoria=${c.slug}`} className="group block">
                  <Dibujo icono={c.icon} className="aspect-square rounded-md" />
                  <span className="mt-2 block font-semibold group-hover:underline">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {destacados.length > 0 ? (
        <section className="contenido pt-14">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl">Destacados</h2>
            <Link href="/catalogo" className="enlace">
              Ver todo
            </Link>
          </div>
          <GrillaProductos productos={destacados} registrado={registrado} />
        </section>
      ) : null}

      {actividades.length > 0 ? (
        <section className="contenido pt-14">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl">Próximos talleres y eventos</h2>
            <Link href="/actividades" className="enlace">
              Ver todos
            </Link>
          </div>
          <ListaActividades actividades={actividades} />
        </section>
      ) : null}
    </>
  );
}
