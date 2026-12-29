import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Formulario } from "@/components/formulario";
import { FotoProducto, GrillaProductos, incluirVista, Precio } from "@/components/producto";
import { usuarioActual } from "@/server/auth";
import { disponibles } from "@/lib/precio";
import { db } from "@/server/db";
import { agregar } from "../../acciones";

const buscar = cache((slug: string) => db.product.findFirst({ where: { slug, active: true }, include: incluirVista }));

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const p = await buscar((await params).slug);
  return p ? { title: p.name, description: p.description || undefined } : {};
}

export default async function Producto({ params }: PageProps<"/producto/[slug]">) {
  const p = await buscar((await params).slug);
  if (!p) notFound();
  const registrado = (await usuarioActual()) !== null;
  const parecidos = await db.product.findMany({
    where: { active: true, categoryId: p.categoryId, id: { not: p.id }, stock: { gt: 0 } },
    include: incluirVista,
    orderBy: [{ featured: "desc" }, { name: "asc" }],
    take: 4,
  });

  return (
    <div className="contenido pt-8">
      <Link href={`/catalogo?categoria=${p.category.slug}`} className="enlace">
        {p.category.name}
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <FotoProducto p={p} tamano="(min-width: 768px) 550px, 100vw" className="aspect-square rounded-md" />
        <div className="md:pt-4">
          <h1 className="text-3xl leading-tight sm:text-4xl">{p.name}</h1>
          {p.brand ? <p className="mt-1 text-gris">{p.brand}</p> : null}
          <Precio p={p} registrado={registrado} grande />
          {p.description ? <p className="mt-4 max-w-prose whitespace-pre-line">{p.description}</p> : null}
          {p.stock > 0 ? (
            <Formulario accion={agregar} className="mt-6 flex flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={p.id} />
              <div>
                <label htmlFor="cantidad" className="etiqueta">
                  Cantidad
                </label>
                <input id="cantidad" name="cantidad" type="number" inputMode="numeric" min={1} max={p.stock} defaultValue={1} required className="campo w-24" />
              </div>
              <button className="boton">Agregar al carrito</button>
            </Formulario>
          ) : null}
          <p className={`mt-4 text-sm font-semibold ${p.stock === 0 ? "text-rojo" : "text-gris"}`}>
            {p.stock === 0 ? "Agotado por ahora" : disponibles(p.stock)}
          </p>
        </div>
      </div>
      {parecidos.length > 0 ? (
        <section className="pt-16">
          <h2 className="mb-6 text-2xl">Más de {p.category.name}</h2>
          <GrillaProductos productos={parecidos} registrado={registrado} />
        </section>
      ) : null}
    </div>
  );
}
