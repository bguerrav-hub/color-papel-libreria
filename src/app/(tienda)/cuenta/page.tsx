import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { salir } from "@/app/cuenta-acciones";
import { EstadoPedido } from "@/components/estado";
import { fecha, fechaActividad, precio } from "@/lib/formato";
import { usuarioActual } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function Cuenta() {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  const [pedidos, inscripciones] = await Promise.all([
    db.order.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    db.enrollment.findMany({
      where: { userId: u.id, activity: { startsAt: { gt: new Date() } } },
      include: { activity: true },
      orderBy: { activity: { startsAt: "asc" } },
    }),
  ]);

  return (
    <div className="contenido pt-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Hola, {u.name}</h1>
          <p className="mt-1 text-gris">{u.email}</p>
        </div>
        <div className="flex gap-2">
          {u.role === "ADMIN" ? (
            <Link href="/admin" className="boton">
              Panel
            </Link>
          ) : null}
          <form action={salir}>
            <button className="boton-claro">Salir</button>
          </form>
        </div>
      </div>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl">Mis pedidos</h2>
          {pedidos.length > 0 ? (
            <ul className="mt-4 divide-y divide-linea border-y border-linea">
              {pedidos.map((o) => (
                <li key={o.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-papel">
                  <div className="flex-1 basis-40">
                    <Link href={`/pedido/${o.publicToken}`} className="font-semibold after:absolute after:inset-0">
                      Pedido #{o.number}
                    </Link>
                    <p className="text-sm text-gris">{fecha(o.createdAt)}</p>
                  </div>
                  <EstadoPedido estado={o.status} />
                  <span className="font-bold">{precio(o.totalCents)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-md bg-papel p-6">
              Aún no tienes pedidos.{" "}
              <Link href="/catalogo" className="enlace">
                Ver el catálogo
              </Link>
            </p>
          )}
        </section>
        <section>
          <h2 className="text-2xl">Mis próximas actividades</h2>
          {inscripciones.length > 0 ? (
            <ul className="mt-4 divide-y divide-linea border-y border-linea">
              {inscripciones.map(({ activity: a }) => (
                <li key={a.id} className="py-3">
                  {a.published ? (
                    <Link href={`/actividades/${a.slug}`} className="font-semibold hover:underline">
                      {a.title}
                    </Link>
                  ) : (
                    <span className="font-semibold">{a.title}</span>
                  )}
                  <p className={`text-sm ${a.published ? "text-gris" : "font-semibold text-rojo"}`}>
                    {a.published ? fechaActividad(a.startsAt) : "Ya no está publicada. Consúltanos antes de venir."}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-md bg-papel p-6">
              No tienes inscripciones.{" "}
              <Link href="/actividades" className="enlace">
                Ver talleres y eventos
              </Link>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
