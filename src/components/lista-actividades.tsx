import Link from "next/link";
import type { Activity, ActivityType } from "@/generated/prisma/client";
import { tiposActividad } from "@/lib/etiquetas";
import { fechaActividad, precio } from "@/lib/formato";

export const incluirCupos = { _count: { select: { enrollments: true } } } as const;
export type ActividadVista = Activity & { _count: { enrollments: number } };

export const colorTipo: Record<ActivityType, string> = {
  EVENTO: "bg-rosa",
  TALLER: "bg-celeste",
  ACTIVIDAD: "bg-menta",
};
export function cupos(a: ActividadVista) {
  if (a.capacity === null) return "Sin límite de cupos";
  const n = a.capacity - a._count.enrollments;
  return n <= 0 ? "Sin cupos" : n === 1 ? "Queda 1 cupo" : `Quedan ${n} cupos`;
}

export function ListaActividades({ actividades }: { actividades: ActividadVista[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {actividades.map((a) => (
        <li key={a.id} className={`group relative flex flex-col rounded-md p-6 ${colorTipo[a.type]}`}>
          <p className="text-sm font-semibold">{tiposActividad[a.type]}</p>
          <h3 className="mt-1 text-xl leading-snug">
            <Link href={`/actividades/${a.slug}`} className="after:absolute after:inset-0 group-hover:underline">
              {a.title}
            </Link>
          </h3>
          <p className="mt-2 mb-6">{fechaActividad(a.startsAt)}</p>
          <p className="mt-auto flex justify-between gap-4 font-semibold">
            <span>{a.priceCents ? precio(a.priceCents) : "Gratis"}</span>
            <span>{cupos(a)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
