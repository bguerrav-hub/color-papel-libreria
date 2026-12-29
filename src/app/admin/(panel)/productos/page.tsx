import type { Metadata } from "next";
import Link from "next/link";
import { leerPagina, Paginas } from "@/components/paginas";
import { FotoProducto, incluirVista } from "@/components/producto";
import type { Prisma } from "@/generated/prisma/client";
import { palabrasBusqueda, precio } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Productos" };
const POR_PAGINA = 40;

export default async function Productos({ searchParams }: PageProps<"/admin/productos">) {
  await exigirAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const ver = sp.ver === "reponer" || sp.ver === "ocultos" ? sp.ver : "";
  const pagina = leerPagina(sp.pagina);
  const where: Prisma.ProductWhereInput = {
    AND: palabrasBusqueda(q).slice(0, 8).map((t) => ({ searchText: { contains: t } })),
    ...(ver === "reponer" ? { active: true, stock: { lte: db.product.fields.minStock } } : {}),
    ...(ver === "ocultos" ? { active: false } : {}),
  };
  const [total, productos] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      include: incluirVista,
      orderBy: [{ name: "asc" }, { id: "asc" }],
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Productos</h1>
        <Link href="/admin/productos/nuevo" className="boton">
          Agregar producto
        </Link>
      </div>
      <form key={`${q}|${ver}`} className="mt-5 mb-6 flex flex-wrap gap-2" role="search">
        <input type="search" name="q" defaultValue={q} aria-label="Buscar" placeholder="Nombre, marca o código" className="campo min-w-0 flex-1 basis-56" />
        <select name="ver" defaultValue={ver} aria-label="Mostrar" className="campo w-auto">
          <option value="">Todos</option>
          <option value="reponer">Por reponer</option>
          <option value="ocultos">Ocultos</option>
        </select>
        <button className="boton-claro">Filtrar</button>
      </form>
      {productos.length > 0 ? (
        <ul className="divide-y divide-linea border-y border-linea">
          {productos.map((p) => (
            <li key={p.id} className="relative flex items-center gap-4 py-3 hover:bg-papel">
              <FotoProducto p={p} tamano="56px" className="size-14 shrink-0 rounded" />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/productos/${p.id}`} className="font-semibold after:absolute after:inset-0">
                  {p.name}
                </Link>
                <p className="text-sm text-gris">
                  {[p.category.name, p.sku, !p.active && "Oculto"].filter(Boolean).join(", ")}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-bold">{precio(p.priceCents)}</p>
                <p className={`text-sm ${p.stock <= p.minStock ? "font-semibold text-rojo" : "text-gris"}`}>Stock: {p.stock}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md bg-papel p-6 text-gris">No hay productos con ese filtro.</p>
      )}
      <Paginas
        actual={pagina}
        total={Math.ceil(total / POR_PAGINA)}
        enlace={(n) => `/admin/productos?${new URLSearchParams({ q, ver, pagina: String(n) })}`}
      />
    </>
  );
}
