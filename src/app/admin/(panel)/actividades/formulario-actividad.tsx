import { Formulario } from "@/components/formulario";
import type { Activity } from "@/generated/prisma/client";
import { tiposActividad } from "@/lib/etiquetas";
import { fechaCampo, precioCampo } from "@/lib/formato";
import { guardarActividad } from "../../acciones";

export function FormularioActividad({ a }: { a?: Activity }) {
  return (
    <Formulario accion={guardarActividad} className="space-y-5">
      {a ? <input type="hidden" name="id" value={a.id} /> : null}
      <div>
        <label htmlFor="title" className="etiqueta">Título</label>
        <input id="title" name="title" required maxLength={150} defaultValue={a?.title} className="campo" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="type" className="etiqueta">Tipo</label>
          <select id="type" name="type" defaultValue={a?.type ?? "TALLER"} className="campo">
            {Object.entries(tiposActividad).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="startsAt" className="etiqueta">Fecha y hora</label>
          <input id="startsAt" name="startsAt" type="datetime-local" required defaultValue={a && fechaCampo(a.startsAt)} className="campo" />
        </div>
        <div>
          <label htmlFor="capacity" className="etiqueta">Cupos (vacío es sin límite)</label>
          <input id="capacity" name="capacity" type="number" min={1} max={999999} defaultValue={a?.capacity ?? ""} className="campo" />
        </div>
        <div>
          <label htmlFor="priceCents" className="etiqueta">Precio (vacío es gratis)</label>
          <input id="priceCents" name="priceCents" inputMode="decimal" defaultValue={a?.priceCents ? precioCampo(a.priceCents) : ""} className="campo" />
        </div>
      </div>
      <div>
        <label htmlFor="place" className="etiqueta">Lugar (opcional)</label>
        <input id="place" name="place" maxLength={150} defaultValue={a?.place ?? ""} className="campo" />
      </div>
      <div>
        <label htmlFor="description" className="etiqueta">Descripción</label>
        <textarea id="description" name="description" rows={5} maxLength={3000} defaultValue={a?.description} className="campo" />
      </div>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="published" defaultChecked={a?.published ?? true} /> Publicada en la tienda
      </label>
      <button className="boton">{a ? "Guardar cambios" : "Crear"}</button>
    </Formulario>
  );
}
