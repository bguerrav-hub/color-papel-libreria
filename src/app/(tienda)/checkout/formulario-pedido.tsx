"use client";

import { useState } from "react";
import { Formulario } from "@/components/formulario";
import { confirmarPedido } from "../acciones";

const opcion =
  "flex min-h-11 flex-1 basis-52 cursor-pointer items-center gap-3 rounded-md border border-tinta/30 px-4 py-3 has-checked:border-azul has-checked:bg-celeste/40";

type Props = {
  clave: string;
  totalCents: number;
  usuario: { name: string; email: string; phone: string | null } | null;
};

export function FormularioPedido({ clave, totalCents, usuario }: Props) {
  const [envio, setEnvio] = useState(false);
  return (
    <Formulario accion={confirmarPedido} className="space-y-6">
      <input type="hidden" name="checkoutKey" value={clave} />
      <input type="hidden" name="expectedTotalCents" value={totalCents} />
      <div>
        <label htmlFor="nombre" className="etiqueta">Nombre y apellido</label>
        <input id="nombre" name="customerName" autoComplete="name" defaultValue={usuario?.name} required maxLength={100} className="campo" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="telefono" className="etiqueta">Teléfono</label>
          <input id="telefono" name="customerPhone" type="tel" autoComplete="tel" defaultValue={usuario?.phone ?? ""} required maxLength={30} className="campo" />
        </div>
        <div>
          <label htmlFor="correo" className="etiqueta">Correo (opcional)</label>
          <input id="correo" name="customerEmail" type="email" autoComplete="email" defaultValue={usuario?.email} maxLength={200} className="campo" />
        </div>
      </div>
      <fieldset>
        <legend className="etiqueta">¿Cómo quieres recibirlo?</legend>
        <div className="flex flex-wrap gap-3">
          <label className={opcion}>
            <input type="radio" name="delivery" value="RETIRO" checked={!envio} onChange={() => setEnvio(false)} />
            Retiro en la librería
          </label>
          <label className={opcion}>
            <input type="radio" name="delivery" value="ENVIO" checked={envio} onChange={() => setEnvio(true)} />
            Envío a domicilio
          </label>
        </div>
      </fieldset>
      {envio ? (
        <div>
          <label htmlFor="direccion" className="etiqueta">Dirección de envío</label>
          <input id="direccion" name="address" autoComplete="street-address" required maxLength={300} className="campo" />
          <p className="mt-1 text-sm text-gris">Te contactaremos para acordar el costo y el horario.</p>
        </div>
      ) : null}
      <fieldset>
        <legend className="etiqueta">¿Cómo quieres pagar?</legend>
        <div className="flex flex-wrap gap-3">
          <label className={opcion}>
            <input type="radio" name="payment" value="EFECTIVO" defaultChecked />
            Efectivo al recibirlo
          </label>
          <label className={opcion}>
            <input type="radio" name="payment" value="TRANSFERENCIA" />
            Transferencia
          </label>
        </div>
      </fieldset>
      <div>
        <label htmlFor="notas" className="etiqueta">Comentarios (opcional)</label>
        <textarea id="notas" name="notes" rows={3} maxLength={500} className="campo" />
      </div>
      <button className="boton w-full sm:w-auto">Confirmar pedido</button>
    </Formulario>
  );
}
