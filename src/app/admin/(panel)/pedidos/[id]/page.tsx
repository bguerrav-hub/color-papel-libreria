import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EstadoPedido } from "@/components/estado";
import { Formulario } from "@/components/formulario";
import type { OrderStatus } from "@/generated/prisma/enums";
import { entregas, pagos, siguientes } from "@/lib/etiquetas";
import { fecha, precio } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { actualizarEstado, marcarPago } from "../../../acciones";

export const metadata: Metadata = { title: "Pedido" };

const botones: Record<OrderStatus, string> = {
  PENDIENTE: "",
  CONFIRMADO: "Confirmar pedido",
  LISTO: "Marcar como listo",
  ENTREGADO: "Marcar como entregado",
  CANCELADO: "Sí, cancelar y devolver el stock",
};

export default async function PedidoAdmin({ params }: PageProps<"/admin/pedidos/[id]">) {
  await exigirAdmin();
  const o = await db.order.findUnique({
    where: { id: (await params).id },
    include: { items: { orderBy: { name: "asc" } } },
  });
  if (!o) notFound();
  const pasos = siguientes[o.status];
  const avanzar = pasos.find((e) => e !== "CANCELADO");

  return (
    <>
      <Link href="/admin/pedidos" className="enlace">
        Pedidos
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">Pedido #{o.number}</h1>
        <EstadoPedido estado={o.status} />
      </div>
      <p className="mt-1 text-gris">{fecha(o.createdAt)}</p>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_340px]">
        <section>
          <ul className="divide-y divide-linea border-y border-linea">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3">
                <span>
                  <strong>{i.quantity}</strong> ×{" "}
                  {i.productId ? (
                    <Link href={`/admin/productos/${i.productId}`} className="hover:underline">
                      {i.name}
                    </Link>
                  ) : (
                    i.name
                  )}
                </span>
                <span className="font-semibold">{precio(i.priceCents * i.quantity)}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between py-4">
              <span className="font-semibold">Total</span>
              <span className="font-titulo text-2xl font-bold">{precio(o.totalCents)}</span>
            </li>
          </ul>
          {o.notes ? (
            <div className="mt-6">
              <h2 className="text-lg">Comentarios del cliente</h2>
              <p className="mt-1 whitespace-pre-line">{o.notes}</p>
            </div>
          ) : null}
        </section>

        <aside className="space-y-6 rounded-md bg-papel p-6">
          <div>
            <h2 className="text-lg">{o.customerName}</h2>
            <p>
              <a className="enlace" href={`tel:${o.customerPhone.replace(/[^\d+]/g, "")}`}>
                {o.customerPhone}
              </a>
            </p>
            {o.customerEmail ? (
              <p className="break-words">
                <a className="enlace" href={`mailto:${o.customerEmail}`}>
                  {o.customerEmail}
                </a>
              </p>
            ) : null}
            <p className="mt-2">{entregas[o.delivery]}</p>
            {o.address ? <p>{o.address}</p> : null}
          </div>
          {avanzar ? (
            <Formulario key={o.status} accion={actualizarEstado} className="space-y-2">
              <input type="hidden" name="id" value={o.id} />
              <button name="estado" value={avanzar} className="boton w-full">
                {botones[avanzar]}
              </button>
            </Formulario>
          ) : null}
          <Formulario accion={marcarPago} className="space-y-2">
            <input type="hidden" name="id" value={o.id} />
            <p>
              {pagos[o.payment]}: <strong>{o.paidAt ? `pagado el ${fecha(o.paidAt)}` : "sin pagar"}</strong>
            </p>
            <button name="pagado" value={o.paidAt ? "no" : "si"} className="boton-claro w-full">
              {o.paidAt ? "Marcar como sin pagar" : "Marcar como pagado"}
            </button>
          </Formulario>
          <Link href={`/pedido/${o.publicToken}`} className="enlace block">
            Ver la página del cliente
          </Link>
          {pasos.includes("CANCELADO") ? (
            <details>
              <summary className="font-semibold text-rojo">Cancelar pedido</summary>
              <Formulario accion={actualizarEstado} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={o.id} />
                <button name="estado" value="CANCELADO" className="boton w-full bg-rojo">
                  {botones.CANCELADO}
                </button>
              </Formulario>
            </details>
          ) : null}
        </aside>
      </div>
    </>
  );
}
