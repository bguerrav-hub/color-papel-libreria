import type { Metadata } from "next";
import Link from "next/link";
import { FotoProducto } from "@/components/producto";
import { precio } from "@/lib/formato";
import { verCarrito } from "@/server/carrito";
import { Cantidad } from "./cantidad";

export const metadata: Metadata = { title: "Carrito" };

export default async function Carrito() {
  const { lineas, totalCents, hayFaltantes } = await verCarrito();

  if (lineas.length === 0) {
    return (
      <div className="contenido py-16">
        <h1 className="text-3xl sm:text-4xl">Tu carrito está vacío</h1>
        <p className="mt-3 text-gris">Agrega productos del catálogo y vuelve aquí para hacer el pedido.</p>
        <Link href="/catalogo" className="boton mt-6">
          Ver el catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="contenido pt-10">
      <h1 className="text-3xl sm:text-4xl">Tu carrito</h1>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-linea border-y border-linea">
          {lineas.map(({ producto: p, cantidad, precioCents, falta }) => (
            <li key={p.id} className="flex gap-4 py-5">
              <FotoProducto p={p} tamano="96px" className="size-20 shrink-0 rounded-md sm:size-24" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-4">
                  <Link href={`/producto/${p.slug}`} className="font-semibold hover:underline">
                    {p.name}
                  </Link>
                  <p className="font-bold">{precio(precioCents * cantidad)}</p>
                </div>
                <p className="mb-2 text-sm text-gris">{precio(precioCents)} cada uno</p>
                <Cantidad id={p.id} nombre={p.name} cantidad={cantidad} stock={p.stock} />
                {falta ? (
                  <p className="mt-2 text-sm font-semibold text-rojo">
                    {p.stock === 0 ? "Se agotó. Elimínalo para continuar." : `Solo quedan ${p.stock}. Baja la cantidad para continuar.`}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <aside className="rounded-md bg-papel p-6">
          <p className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">Total</span>
            <span className="font-titulo text-3xl font-bold">{precio(totalCents)}</span>
          </p>
          <p className="mt-1 text-sm text-gris">El envío, si lo pides, se coordina aparte.</p>
          {hayFaltantes ? (
            <p className="mt-5 font-semibold text-rojo">Ajusta los productos sin stock para continuar.</p>
          ) : (
            <Link href="/checkout" className="boton mt-5 w-full">
              Hacer el pedido
            </Link>
          )}
          <Link href="/catalogo" className="enlace mt-4 block text-center">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
