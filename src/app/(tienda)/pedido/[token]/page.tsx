import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { OrderStatus } from "@/generated/prisma/enums";
import { entregas, pagos } from "@/lib/etiquetas";
import { fecha, precio } from "@/lib/formato";
import { tienda } from "@/lib/tienda";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Tu pedido", robots: { index: false }, referrer: "no-referrer" };

const mensajes: Record<OrderStatus, [string, string]> = {
  PENDIENTE: ["Recibimos tu pedido", "Lo revisaremos y te contactaremos para confirmarlo."],
  CONFIRMADO: ["Estamos preparando tu pedido", "Te avisaremos cuando esté listo."],
  LISTO: ["Tu pedido está listo", "Ya puedes recibirlo de la forma que elegiste."],
  ENTREGADO: ["Pedido entregado", "Gracias por comprar en Color&Papel."],
  CANCELADO: ["Este pedido se canceló", "Si tienes dudas, contáctanos."],
};

export default async function Pedido({ params }: PageProps<"/pedido/[token]">) {
  const o = await db.order.findUnique({
    where: { publicToken: (await params).token },
    include: { items: { orderBy: { name: "asc" } } },
  });
  if (!o) notFound();
  const [titulo, texto] = mensajes[o.status];
  const debe = !o.paidAt && o.status !== "CANCELADO" && o.status !== "ENTREGADO";

  return (
    <div className="contenido max-w-2xl pt-10">
      <p className="font-semibold text-gris">
        Pedido #{o.number}, {fecha(o.createdAt)}
      </p>
      <h1 className="mt-1 text-3xl sm:text-4xl">{titulo}</h1>
      <p className="mt-3 text-lg">{texto}</p>
      <p className="mt-1 text-gris">Guarda el enlace de esta página para ver cómo va.</p>

      <ul className="mt-8 divide-y divide-linea border-y border-linea">
        {o.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-3">
            <span>
              {i.quantity} × {i.name}
            </span>
            <span className="font-semibold">{precio(i.priceCents * i.quantity)}</span>
          </li>
        ))}
        <li className="flex items-baseline justify-between gap-4 py-4">
          <span className="font-semibold">Total</span>
          <span className="font-titulo text-2xl font-bold">{precio(o.totalCents)}</span>
        </li>
      </ul>

      <dl className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Entrega</dt>
          <dd>{entregas[o.delivery]}</dd>
          <dd>{o.address ?? tienda.direccion}</dd>
        </div>
        <div>
          <dt className="font-semibold">Pago</dt>
          <dd>
            {pagos[o.payment]}
            {o.paidAt ? ", pagado" : ""}
          </dd>
          {debe && o.payment === "TRANSFERENCIA" ? (
            <dd className="whitespace-pre-line">{tienda.datosBancarios ?? "Te enviaremos los datos para transferir."}</dd>
          ) : null}
        </div>
      </dl>
      {tienda.whatsapp ? (
        <a
          className="boton mt-8"
          href={`https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(`Hola, escribo por mi pedido #${o.number}.`)}`}
        >
          Consultar por WhatsApp
        </a>
      ) : null}
    </div>
  );
}
