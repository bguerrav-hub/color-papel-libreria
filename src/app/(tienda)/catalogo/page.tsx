import type { Metadata } from "next";
import Link from "next/link";
import { leerPagina, Paginas } from "@/components/paginas";
import { GrillaProductos, incluirVista } from "@/components/producto";
import type { Prisma } from "@/generated/prisma/client";
import { palabrasBusqueda } from "@/lib/formato";
import { precioVigente } from "@/lib/precio";
import { usuarioActual } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Catálogo" };

const POR_PAGINA = 24;
const ordenes: Record<string, { texto: string; orderBy: Prisma.ProductOrderByWithRelationInput[] }> = {
  nombre: { texto: "Nombre", orderBy: [{ name: "asc" }, { id: "asc" }] },
  menor: { texto: "Menor precio", orderBy: [] },
  mayor: { texto: "Mayor precio", orderBy: [] },
  nuevos: { texto: "Más nuevos", orderBy: [{ createdAt: "desc" }, { id: "asc" }] },
};
const uno = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 100) : "");

export default async function Catalogo({ searchParams }: PageProps<"/catalogo">) {
  const sp = await searchParams;
  const q = uno(sp.q).trim();
  const slug = uno(sp.categoria);
  const orden = Object.hasOwn(ordenes, uno(sp.orden)) ? uno(sp.orden) : "nombre";
  const pagina = leerPagina(sp.pagina);

  const palabras = palabrasBusqueda(q).slice(0, 8);
  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(slug ? { category: { slug } } : {}),
    AND: palabras.map((t) => ({ searchText: { contains: t } })),
  };
  const usuario = await usuarioActual();
  // Por precio se ordena con la oferta incluida, que no es una columna de la base.
  let ids: string[] | null = null;
  if (orden === "menor" || orden === "mayor") {
    const todos = await db.product.findMany({
      where,
      select: { id: true, priceCents: true, offerCents: true, offerEndsAt: true, offerMembers: true },
    });
    const signo = orden === "menor" ? 1 : -1;
    ids = todos
      .map((p) => ({ id: p.id, precio: precioVigente(p, usuario !== null) }))
      .sort((a, b) => signo * (a.precio - b.precio) || (a.id < b.id ? -1 : 1))
      .slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
      .map((p) => p.id);
  }
  const [categorias, total, encontrados] = await Promise.all([
    db.category.findMany({ where: { products: { some: { active: true } } }, orderBy: { position: "asc" } }),
    db.product.count({ where }),
    ids
      ? db.product.findMany({ where: { id: { in: ids } }, include: incluirVista })
      : db.product.findMany({
          where,
          include: incluirVista,
          orderBy: ordenes[orden].orderBy,
          skip: (pagina - 1) * POR_PAGINA,
          take: POR_PAGINA,
        }),
  ]);
  const productos = ids ? encontrados.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) : encontrados;
  const categoria = categorias.find((c) => c.slug === slug);

  const enlace = (cambios: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, categoria: slug, orden: orden === "nombre" ? "" : orden, ...cambios })) {
      if (v) p.set(k, v);
    }
    return `/catalogo${p.size ? `?${p}` : ""}`;
  };
  const pestana = (activa: boolean) =>
    `flex min-h-11 shrink-0 items-center rounded-md px-4 font-semibold ${activa ? "bg-tinta text-white" : "bg-papel hover:bg-linea"}`;

  return (
    <div className="contenido pt-10">
      <h1 className="text-3xl sm:text-4xl">{categoria?.name ?? "Catálogo"}</h1>

      <nav aria-label="Categorías" className="mt-5 flex flex-wrap gap-2">
        <Link href={enlace({ categoria: "" })} className={pestana(!slug)}>
          Todo
        </Link>
        {categorias.map((c) => (
          <Link key={c.id} href={enlace({ categoria: c.slug })} className={pestana(c.slug === slug)}>
            {c.name}
          </Link>
        ))}
      </nav>

      <form key={`${q}|${slug}|${orden}`} className="mt-4 flex flex-wrap gap-2" role="search">
        {slug ? <input type="hidden" name="categoria" value={slug} /> : null}
        <input type="search" name="q" defaultValue={q} aria-label="Buscar productos" placeholder="Buscar" className="campo min-w-0 flex-1 basis-52" />
        <select name="orden" defaultValue={orden} aria-label="Ordenar por" className="campo w-auto">
          {Object.entries(ordenes).map(([k, o]) => (
            <option key={k} value={k}>
              {o.texto}
            </option>
          ))}
        </select>
        <button className="boton">Aplicar</button>
      </form>

      <p className="mt-6 mb-4 text-gris" role="status">
        {total === 1 ? "1 producto" : `${total} productos`}
        {q ? ` para “${q}”` : ""}
      </p>
      {productos.length > 0 ? (
        <GrillaProductos productos={productos} registrado={usuario !== null} />
      ) : (
        <div className="rounded-md bg-papel p-8">
          <p className="font-semibold">No hay productos con esa búsqueda.</p>
          <Link href="/catalogo" className="enlace mt-2 inline-block">
            Ver todo el catálogo
          </Link>
        </div>
      )}
      <Paginas actual={pagina} total={Math.ceil(total / POR_PAGINA)} enlace={(n) => enlace({ pagina: String(n) })} />
    </div>
  );
}
