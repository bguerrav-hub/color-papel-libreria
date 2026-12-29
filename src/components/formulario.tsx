"use client";

import { type ComponentProps, startTransition, useActionState } from "react";
import type { Accion } from "@/lib/accion";

type Props = Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  accion: Accion;
  /** Vacía los campos cuando la acción sale bien. */
  limpiar?: boolean;
};

/**
 * Formulario con mensaje de error o éxito. Si algo falla, lo escrito se
 * conserva (React vacía los campos cuando se usa `action` a secas).
 */
export function Formulario({ accion, limpiar, children, ...resto }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  return (
    <form
      key={limpiar && estado.ok ? estado.n : 0}
      {...resto}
      action={enviar}
      aria-busy={pendiente}
      onSubmit={(e) => {
        e.preventDefault();
        if (pendiente) return;
        const datos = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => enviar(datos));
      }}
    >
      {children}
      <p aria-live="polite" className="basis-full text-sm font-semibold empty:hidden">
        {estado.error ? <span className="text-rojo">{estado.error}</span> : null}
        {estado.ok ? <span className="text-verde">{estado.ok}</span> : null}
      </p>
    </form>
  );
}
