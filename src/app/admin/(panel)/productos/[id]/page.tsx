import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formulario } from "@/components/formulario";
import { incluirVista } from "@/components/producto";
import { movimientos } from "@/lib/etiquetas";
import { fecha } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { ajustarStock, eliminarProducto } from "../../../acciones";
import { FormularioProducto } from "../formulario-producto";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditarProducto({ params }: PageProps<"/admin/productos/[id]">) {
  await exigirAdmin();
  const [p, categorias] = await Promise.all([
    db.product.findUnique({
      where: { id: (await params).id },
      include: { ...incluirVista, movements: { orderBy: { createdAt: "desc" }, take: 15 } },
    }),
    db.category.findMany({ orderBy: { position: "asc" } }),
  ]);
  if (!p) notFound();

  return (
    <>
      <Link href="/admin/productos" className="enlace">
        Productos
      </Link>
      <h1 className="mt-2 text-3xl">{p.name}</h1>
      {p.active ? (
        <Link href={`/producto/${p.slug}`} className="enlace mt-1 inline-block">
          Ver en la tienda
        </Link>
      ) : null}
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_340px]">
        <FormularioProducto categorias={categorias} p={p} />
        <aside className="space-y-8">
          <section className="rounded-md bg-papel p-6">
            <h2 className="text-lg">Stock</h2>
            <p className="font-titulo text-4xl font-bold">{p.stock}</p>
            <Formulario accion={ajustarStock} limpiar className="mt-4 space-y-3">
              <input type="hidden" name="id" value={p.id} />
              <div>
                <label htmlFor="cantidad" className="etiqueta">Unidades</label>
                <input id="cantidad" name="cantidad" type="number" min={1} max={1000000} required className="campo" />
              </div>
              <div>
                <label htmlFor="nota" className="etiqueta">Motivo (opcional)</label>
                <input id="nota" name="nota" maxLength={200} placeholder="Compra, venta en el local…" className="campo" />
              </div>
              <div className="flex gap-2">
                <button name="sentido" value="sumar" className="boton flex-1">Sumar</button>
                <button name="sentido" value="quitar" className="boton-claro flex-1">Quitar</button>
              </div>
            </Formulario>
          </section>
          <section>
            <h2 className="text-lg">Últimos movimientos</h2>
            {p.movements.length === 0 ? <p className="mt-2 text-gris">Todavía no hay.</p> : null}
            <ul className="mt-2 divide-y divide-linea">
              {p.movements.map((m) => (
                <li key={m.id} className="flex justify-between gap-4 py-2">
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{m.note ?? movimientos[m.type]}</p>
                    <p className="text-sm text-gris">
                      {m.note ? `${movimientos[m.type]}, ` : ""}
                      {fecha(m.createdAt)}
                    </p>
                  </div>
                  <span className="font-bold">{m.quantity > 0 ? `+${m.quantity}` : `−${-m.quantity}`}</span>
                </li>
              ))}
            </ul>
          </section>
          <details>
            <summary className="font-semibold text-rojo">Eliminar producto</summary>
            <Formulario accion={eliminarProducto} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={p.id} />
              <p className="text-sm">También se borra su historial de stock. Los pedidos anteriores se conservan.</p>
              <button className="boton w-full bg-rojo">Sí, eliminar</button>
            </Formulario>
          </details>
        </aside>
      </div>
    </>
  );
}
