import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { cambiarInscripcion } from "@/app/cuenta-acciones";
import { Formulario } from "@/components/formulario";
import { colorTipo, cupos, incluirCupos } from "@/components/lista-actividades";
import { tiposActividad } from "@/lib/etiquetas";
import { fechaActividad, precio } from "@/lib/formato";
import { usuarioActual } from "@/server/auth";
import { db } from "@/server/db";

const buscar = cache((slug: string) => db.activity.findFirst({ where: { slug, published: true }, include: incluirCupos }));

export async function generateMetadata({ params }: PageProps<"/actividades/[slug]">): Promise<Metadata> {
  const a = await buscar((await params).slug);
  return a ? { title: a.title, description: a.description || undefined } : {};
}

export default async function Actividad({ params }: PageProps<"/actividades/[slug]">) {
  const a = await buscar((await params).slug);
  if (!a) notFound();
  const u = await usuarioActual();
  const inscrito = u
    ? (await db.enrollment.count({ where: { activityId: a.id, userId: u.id } })) > 0
    : false;
  const paso = a.startsAt <= new Date();
  const lleno = a.capacity !== null && a._count.enrollments >= a.capacity;

  return (
    <div className="contenido pt-8">
      <Link href="/actividades" className="enlace">
        Talleres y eventos
      </Link>
      <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="font-semibold">{tiposActividad[a.type]}</p>
          <h1 className="mt-1 text-3xl leading-tight sm:text-4xl">{a.title}</h1>
          <p className="mt-5 max-w-prose text-lg whitespace-pre-line">{a.description}</p>
        </div>
        <aside className={`rounded-md p-6 ${colorTipo[a.type]}`}>
          <p className="font-titulo text-xl font-bold">{fechaActividad(a.startsAt)}</p>
          {a.place ? <p className="mt-1">{a.place}</p> : null}
          <p className="mt-4 font-semibold">{a.priceCents ? `${precio(a.priceCents)}, se paga en la librería` : "Gratis"}</p>
          <p>{cupos(a)}</p>
          <div className="mt-5">
            {paso ? (
              <p className="font-semibold">Esta actividad ya empezó.</p>
            ) : lleno && !inscrito ? null : u ? (
              <Formulario accion={cambiarInscripcion} className="space-y-3">
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="slug" value={a.slug} />
                {inscrito ? <p className="font-semibold">Ya tienes tu lugar.</p> : null}
                <button name="hacer" value={inscrito ? "cancelar" : "inscribir"} className={`${inscrito ? "boton-claro" : "boton"} w-full`}>
                  {inscrito ? "Cancelar mi inscripción" : "Inscribirme"}
                </button>
              </Formulario>
            ) : (
              <Link href={`/entrar?volver=/actividades/${a.slug}`} className="boton w-full">
                Entrar para inscribirme
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
