import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formulario } from "@/components/formulario";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { eliminarActividad } from "../../../acciones";
import { FormularioActividad } from "../formulario-actividad";

export const metadata: Metadata = { title: "Editar actividad" };

export default async function EditarActividad({ params }: PageProps<"/admin/actividades/[id]">) {
  await exigirAdmin();
  const a = await db.activity.findUnique({
    where: { id: (await params).id },
    include: {
      enrollments: { orderBy: { createdAt: "asc" }, include: { user: { select: { name: true, email: true, phone: true } } } },
    },
  });
  if (!a) notFound();
  return (
    <>
      <Link href="/admin/actividades" className="enlace">
        Actividades
      </Link>
      <h1 className="mt-2 mb-6 text-3xl">{a.title}</h1>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
        <FormularioActividad a={a} />
        <aside className="space-y-8">
          <section className="rounded-md bg-papel p-6">
            <h2 className="text-lg">
              Personas inscritas: {a.enrollments.length}
              {a.capacity === null ? "" : ` de ${a.capacity}`}
            </h2>
            <ul className="mt-3 divide-y divide-linea">
              {a.enrollments.map(({ id, user }) => (
                <li key={id} className="py-2 break-words">
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm">{user.phone}</p>
                  <p className="text-sm">{user.email}</p>
                </li>
              ))}
            </ul>
          </section>
          {a.enrollments.length === 0 ? (
            <details>
              <summary className="font-semibold text-rojo">Eliminar</summary>
              <Formulario accion={eliminarActividad} className="mt-3">
                <input type="hidden" name="id" value={a.id} />
                <button className="boton w-full bg-rojo">Sí, eliminar</button>
              </Formulario>
            </details>
          ) : null}
        </aside>
      </div>
    </>
  );
}
