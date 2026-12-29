"use client";

import { useOptimistic, useTransition } from "react";
import { cambiarCantidad } from "../acciones";

export function Cantidad({ id, nombre, cantidad, stock }: { id: string; nombre: string; cantidad: number; stock: number }) {
  const [valor, poner] = useOptimistic(cantidad);
  const [pendiente, iniciar] = useTransition();
  const cambiar = (n: number) =>
    iniciar(async () => {
      poner(n);
      await cambiarCantidad(id, n);
    });
  const boton = "size-11 text-xl font-semibold hover:bg-papel disabled:opacity-35";

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center rounded-md border border-tinta/30">
        {/* Si se pidió más de lo que hay, restar baja directo a lo disponible. */}
        <button className={boton} aria-label={`Quitar uno de ${nombre}`} disabled={pendiente || valor <= 1} onClick={() => cambiar(Math.max(1, Math.min(valor - 1, stock)))}>
          −
        </button>
        <span className="w-9 text-center font-semibold" aria-live="polite">
          {valor}
        </span>
        <button className={boton} aria-label={`Agregar uno de ${nombre}`} disabled={pendiente || valor >= stock} onClick={() => cambiar(valor + 1)}>
          +
        </button>
      </div>
      <button className="enlace min-h-11" aria-label={`Eliminar ${nombre}`} disabled={pendiente} onClick={() => cambiar(0)}>
        Eliminar
      </button>
    </div>
  );
}
