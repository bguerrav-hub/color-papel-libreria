import type { OrderStatus } from "@/generated/prisma/enums";
import { estados } from "@/lib/etiquetas";

const color: Record<OrderStatus, string> = {
  PENDIENTE: "bg-amarillo",
  CONFIRMADO: "bg-celeste",
  LISTO: "bg-menta",
  ENTREGADO: "bg-linea",
  CANCELADO: "bg-white text-rojo ring-1 ring-rojo ring-inset",
};

export const EstadoPedido = ({ estado }: { estado: OrderStatus }) => (
  <span className={`inline-block rounded px-2 py-0.5 text-sm font-semibold ${color[estado]}`}>{estados[estado]}</span>
);
