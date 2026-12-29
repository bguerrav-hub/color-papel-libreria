import type { Metadata } from "next";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { FormularioProducto } from "../formulario-producto";

export const metadata: Metadata = { title: "Agregar producto" };

export default async function NuevoProducto() {
  await exigirAdmin();
  const categorias = await db.category.findMany({ orderBy: { position: "asc" } });
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-3xl">Agregar producto</h1>
      <FormularioProducto categorias={categorias} />
    </div>
  );
}
