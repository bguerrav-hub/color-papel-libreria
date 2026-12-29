import type { Metadata } from "next";
import Link from "next/link";
import { cupos, incluirCupos } from "@/components/lista-actividades";
import { tiposActividad } from "@/lib/etiquetas";
import { fechaActividad } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Actividades" };

export default async function ActividadesAdmin() {
  await exigirAdmin();
  const ahora = new Date();
  const [proximas, pasadas] = await Promise.all([
    db.activity.findMany({ where: { startsAt: { gt: ahora } }, include: incluirCupos, orderBy: { startsAt: "asc" } }),
    db.activity.findMany({ where: { startsAt: { lte: ahora } }, include: incluirCupos, orderBy: { startsAt: "desc" }, take: 20 }),
  ]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Talleres, eventos y actividades</h1>
        <Link href="/admin/actividades/nueva" className="boton">
          Agregar
        </Link>
      </div>
      {[["Próximas", proximas] as const, ["Pasadas", pasadas] as const].map(([titulo, lista]) =>
        lista.length > 0 || titulo === "Próximas" ? (
          <section key={titulo} className="mt-8">
            <h2 className="mb-3 text-xl">{titulo}</h2>
            {lista.length === 0 ? <p className="rounded-md bg-papel p-6 text-gris">No hay nada programado.</p> : null}
            <ul className="divide-y divide-linea border-y border-linea empty:hidden">
              {lista.map((a) => (
                <li key={a.id} className="relative flex flex-wrap items-center gap-x-6 gap-y-1 py-3 hover:bg-papel">
                  <div className="min-w-0 flex-1 basis-64">
                    <Link href={`/admin/actividades/${a.id}`} className="font-semibold after:absolute after:inset-0">
                      {a.title}
                    </Link>
                    <p className="text-sm text-gris">
                      {tiposActividad[a.type]}, {fechaActividad(a.startsAt)}
                      {a.published ? "" : ", oculta"}
                    </p>
                  </div>
                  <p className="text-right text-sm">
                    <strong className="block text-base">{a._count.enrollments === 1 ? "1 persona" : `${a._count.enrollments} personas`}</strong>
                    {cupos(a)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </>
  );
}
