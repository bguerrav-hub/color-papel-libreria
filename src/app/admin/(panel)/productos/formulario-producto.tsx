import Link from "next/link";
import { Formulario } from "@/components/formulario";
import { FotoProducto, type ProductoVista } from "@/components/producto";
import type { Category, Product } from "@/generated/prisma/client";
import { fechaCampo, precioCampo } from "@/lib/formato";
import { guardarProducto } from "../../acciones";

export function FormularioProducto({ categorias, p }: { categorias: Category[]; p?: Product & ProductoVista }) {
  if (categorias.length === 0) {
    return (
      <p>
        Primero crea una categoría en{" "}
        <Link href="/admin/categorias" className="enlace">
          Categorías
        </Link>
        .
      </p>
    );
  }
  return (
    <Formulario accion={guardarProducto} className="space-y-5">
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <div>
        <label htmlFor="name" className="etiqueta">Nombre</label>
        <input id="name" name="name" required maxLength={150} defaultValue={p?.name} className="campo" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className="etiqueta">Categoría</label>
          <select id="categoryId" name="categoryId" required defaultValue={p?.categoryId ?? ""} className="campo">
            <option value="" disabled>Elige una</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="priceCents" className="etiqueta">Precio</label>
          <input id="priceCents" name="priceCents" inputMode="decimal" required defaultValue={p && precioCampo(p.priceCents)} className="campo" />
        </div>
        <div>
          <label htmlFor="brand" className="etiqueta">Marca (opcional)</label>
          <input id="brand" name="brand" maxLength={80} defaultValue={p?.brand ?? ""} className="campo" />
        </div>
        <div>
          <label htmlFor="sku" className="etiqueta">Código (opcional)</label>
          <input id="sku" name="sku" maxLength={60} defaultValue={p?.sku ?? ""} className="campo" />
        </div>
        {p ? null : (
          <div>
            <label htmlFor="stock" className="etiqueta">Stock inicial</label>
            <input id="stock" name="stock" type="number" min={0} max={999999} required defaultValue={0} className="campo" />
          </div>
        )}
        <div>
          <label htmlFor="minStock" className="etiqueta">Avisar cuando queden</label>
          <input id="minStock" name="minStock" type="number" min={0} max={999999} required defaultValue={p?.minStock ?? 5} className="campo" />
        </div>
      </div>
      <fieldset className="rounded-md bg-papel p-4">
        <legend className="sr-only">Oferta</legend>
        <p className="mb-3 font-semibold" aria-hidden>Oferta (opcional)</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="offerCents" className="etiqueta">Precio de oferta</label>
            <input id="offerCents" name="offerCents" inputMode="decimal" defaultValue={p?.offerCents ? precioCampo(p.offerCents) : ""} className="campo" />
          </div>
          <div>
            <label htmlFor="offerEndsAt" className="etiqueta">Último día</label>
            <input id="offerEndsAt" name="offerEndsAt" type="date" defaultValue={p?.offerEndsAt ? fechaCampo(p.offerEndsAt).slice(0, 10) : ""} className="campo" />
          </div>
        </div>
        <label className="mt-2 flex min-h-11 items-center gap-2">
          <input type="checkbox" name="offerMembers" defaultChecked={p?.offerMembers} /> Solo para clientes registrados
        </label>
      </fieldset>
      <div>
        <label htmlFor="description" className="etiqueta">Descripción</label>
        <textarea id="description" name="description" rows={4} maxLength={3000} defaultValue={p?.description} className="campo" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {p?.image ? <FotoProducto p={p} tamano="96px" className="size-24 shrink-0 rounded-md" /> : null}
        <div className="min-w-0 flex-1 basis-60">
          <label htmlFor="foto" className="etiqueta">{p?.image ? "Cambiar foto" : "Foto"} (JPG, PNG o WebP, hasta 3 MB)</label>
          <input key={p?.image?.id} id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="campo" />
          {p?.image ? (
            <label className="mt-2 flex min-h-11 items-center gap-2">
              <input type="checkbox" name="quitarFoto" /> Quitar la foto actual
            </label>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-8">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Visible en la tienda
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={p?.featured} /> Destacado en la portada
        </label>
      </div>
      <button className="boton">{p ? "Guardar cambios" : "Crear producto"}</button>
    </Formulario>
  );
}
