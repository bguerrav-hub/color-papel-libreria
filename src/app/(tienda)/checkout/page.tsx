import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { precio } from "@/lib/formato";
import { usuarioActual } from "@/server/auth";
import { verCarrito } from "@/server/carrito";
import { FormularioPedido } from "./formulario-pedido";

export const metadata: Metadata = { title: "Hacer el pedido" };

export default async function Checkout() {
  const { lineas, totalCents } = await verCarrito();
  if (lineas.length === 0) redirect("/carrito");
  const usuario = await usuarioActual();

  return (
    <div className="contenido pt-10">
      <h1 className="text-3xl sm:text-4xl">Hacer el pedido</h1>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_320px]">
        <FormularioPedido clave={randomUUID()} totalCents={totalCents} usuario={usuario} />
        <aside className="rounded-md bg-papel p-6 max-lg:order-first">
          <h2 className="text-lg">Resumen</h2>
          <ul className="mt-3 space-y-2">
            {lineas.map(({ producto: p, cantidad, precioCents }) => (
              <li key={p.id} className="flex justify-between gap-4">
                <span>
                  {cantidad} × {p.name}
                </span>
                <span className="font-semibold">{precio(precioCents * cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t border-tinta/20 pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-titulo text-2xl font-bold">{precio(totalCents)}</span>
          </p>
          <Link href="/carrito" className="enlace mt-3 inline-block">
            Cambiar el carrito
          </Link>
        </aside>
      </div>
    </div>
  );
}
