import type { Metadata } from "next";
import { exigirAdmin } from "@/server/auth";
import { FormularioActividad } from "../formulario-actividad";

export const metadata: Metadata = { title: "Agregar actividad" };

export default async function NuevaActividad() {
  await exigirAdmin();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-3xl">Agregar taller, evento o actividad</h1>
      <FormularioActividad />
    </div>
  );
}
