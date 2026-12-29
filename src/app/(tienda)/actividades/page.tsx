import type { Metadata } from "next";
import { incluirCupos, ListaActividades } from "@/components/lista-actividades";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Talleres y eventos" };

export default async function Actividades() {
  const actividades = await db.activity.findMany({
    where: { published: true, startsAt: { gt: new Date() } },
    include: incluirCupos,
    orderBy: { startsAt: "asc" },
  });
  return (
    <div className="contenido pt-10">
      <h1 className="mb-8 text-3xl sm:text-4xl">Talleres, eventos y actividades</h1>
      {actividades.length > 0 ? (
        <ListaActividades actividades={actividades} />
      ) : (
        <p className="rounded-md bg-papel p-8">Ahora no hay nada programado. Vuelve pronto.</p>
      )}
    </div>
  );
}
