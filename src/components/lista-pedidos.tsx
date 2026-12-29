import Link from "next/link";
import type { Order } from "@/generated/prisma/client";
import { entregas } from "@/lib/etiquetas";
import { fecha, precio } from "@/lib/formato";
import { EstadoPedido } from "./estado";

export function ListaPedidos({ pedidos }: { pedidos: Order[] }) {
  if (pedidos.length === 0) return <p className="rounded-md bg-papel p-6 text-gris">No hay pedidos aquí.</p>;
  return (
    <ul className="divide-y divide-linea border-y border-linea">
      {pedidos.map((o) => (
        <li key={o.id} className="relative flex flex-wrap items-center gap-x-6 gap-y-1 py-3 hover:bg-papel">
          <div className="min-w-0 flex-1 basis-60">
            <Link href={`/admin/pedidos/${o.id}`} className="font-semibold after:absolute after:inset-0">
              #{o.number} {o.customerName}
            </Link>
            <p className="text-sm text-gris">
              {fecha(o.createdAt)}, {entregas[o.delivery].toLowerCase()}
            </p>
          </div>
          <EstadoPedido estado={o.status} />
          <div className="w-28 text-right">
            <p className="font-bold">{precio(o.totalCents)}</p>
            <p className="text-sm text-gris">{o.paidAt ? "Pagado" : "Sin pagar"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
