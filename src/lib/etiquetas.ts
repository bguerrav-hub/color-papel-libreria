import type { ActivityType, DeliveryMethod, MovementType, OrderStatus, PaymentMethod } from "@/generated/prisma/enums";

export const estados: Record<OrderStatus, string> = {
  PENDIENTE: "Pendiente",
  CONFIRMADO: "Confirmado",
  LISTO: "Listo",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};
export const entregas: Record<DeliveryMethod, string> = {
  RETIRO: "Retiro en la librería",
  ENVIO: "Envío a domicilio",
};
export const pagos: Record<PaymentMethod, string> = {
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
};
export const movimientos: Record<MovementType, string> = {
  INICIAL: "Stock inicial",
  VENTA: "Venta",
  CANCELACION: "Pedido cancelado",
  INGRESO: "Ingreso",
  AJUSTE: "Ajuste",
};

export const tiposActividad: Record<ActivityType, string> = {
  EVENTO: "Evento",
  TALLER: "Taller",
  ACTIVIDAD: "Actividad",
};

/** A qué estados puede pasar un pedido desde cada uno. */
export const siguientes: Record<OrderStatus, OrderStatus[]> = {
  PENDIENTE: ["CONFIRMADO", "CANCELADO"],
  CONFIRMADO: ["LISTO", "CANCELADO"],
  LISTO: ["ENTREGADO", "CANCELADO"],
  ENTREGADO: [],
  CANCELADO: [],
};
