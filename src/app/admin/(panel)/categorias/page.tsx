import type { Metadata } from "next";
import { Dibujo, iconos } from "@/components/dibujo";
import { Formulario } from "@/components/formulario";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { eliminarCategoria, guardarCategoria } from "../../acciones";

export const metadata: Metadata = { title: "Categorías" };

const nombres: Record<string, string> = {
  cuaderno: "Cuaderno",
  lapiz: "Lápiz",
  pincel: "Pincel",
  papel: "Papel",
  tijeras: "Tijeras",
  libro: "Libro",
};

function Campos({ id = "nueva", name, icon = "papel" }: { id?: string; name?: string; icon?: string }) {
  return (
    <>
      <div className="min-w-0 flex-1 basis-44">
        <label htmlFor={`n-${id}`} className="etiqueta">Nombre</label>
        <input id={`n-${id}`} name="name" required maxLength={60} defaultValue={name} className="campo" />
      </div>
      <div>
        <label htmlFor={`i-${id}`} className="etiqueta">Dibujo</label>
        <select id={`i-${id}`} name="icon" defaultValue={icon} className="campo">
          {iconos.map((i) => (
            <option key={i} value={i}>{nombres[i]}</option>
          ))}
        </select>
      </div>
    </>
  );
}

export default async function Categorias() {
  await exigirAdmin();
  const categorias = await db.category.findMany({
    orderBy: { position: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Categorías</h1>
      <ul className="mt-6 divide-y divide-linea border-y border-linea">
        {categorias.map((c) => (
          <li key={c.id} className="flex flex-wrap items-end gap-x-4 gap-y-3 py-4">
            <Dibujo icono={c.icon} className="size-16 shrink-0 rounded" />
            <Formulario accion={guardarCategoria} className="flex min-w-0 flex-1 basis-72 flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={c.id} />
              <Campos id={c.id} name={c.name} icon={c.icon} />
              <button className="boton-claro">Guardar</button>
            </Formulario>
            {c._count.products > 0 ? (
              <span className="flex min-h-11 w-28 items-center text-sm text-gris">
                {c._count.products === 1 ? "1 producto" : `${c._count.products} productos`}
              </span>
            ) : (
              <Formulario accion={eliminarCategoria} className="w-28">
                <input type="hidden" name="id" value={c.id} />
                <button className="min-h-11 font-semibold text-rojo hover:underline">Eliminar</button>
              </Formulario>
            )}
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-md bg-papel p-6">
        <h2 className="mb-4 text-lg">Nueva categoría</h2>
        <Formulario accion={guardarCategoria} limpiar className="flex flex-wrap items-end gap-3">
          <Campos />
          <button className="boton">Crear</button>
        </Formulario>
      </section>
    </div>
  );
}
