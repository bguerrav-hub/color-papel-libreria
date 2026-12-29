import Link from "next/link";
import { ListaPedidos } from "@/components/lista-pedidos";
import { precio } from "@/lib/formato";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";

export default async function Resumen() {
  await exigirAdmin();
  const hace30 = new Date();
  hace30.setDate(hace30.getDate() - 30);
  const [pendientes, ventas, reponer, totalReponer, ultimos] = await Promise.all([
    db.order.count({ where: { status: "PENDIENTE" } }),
    db.order.aggregate({
      where: { status: { not: "CANCELADO" }, createdAt: { gte: hace30 } },
      _sum: { totalCents: true },
      _count: true,
    }),
    db.product.findMany({
      where: { active: true, stock: { lte: db.product.fields.minStock } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 10,
    }),
    db.product.count({ where: { active: true, stock: { lte: db.product.fields.minStock } } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const cifras = [
    ["Pedidos por confirmar", String(pendientes), "bg-amarillo"],
    ["Pedidos en 30 días, sin cancelados", String(ventas._count), "bg-celeste"],
    ["Total de esos pedidos", precio(ventas._sum.totalCents ?? 0), "bg-menta"],
  ];

  return (
    <>
      <h1 className="text-3xl">Resumen</h1>
      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {cifras.map(([texto, valor, fondo]) => (
          <div key={texto} className={`flex flex-col-reverse justify-end rounded-md p-5 ${fondo}`}>
            <dt className="font-semibold">{texto}</dt>
            <dd className="font-titulo text-4xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-xl">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="enlace">
              Ver todos
            </Link>
          </div>
          <ListaPedidos pedidos={ultimos} />
        </section>
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-xl">Por reponer ({totalReponer})</h2>
            {totalReponer > reponer.length ? (
              <Link href="/admin/productos?ver=reponer" className="enlace">
                Ver todos
              </Link>
            ) : null}
          </div>
          {reponer.length > 0 ? (
            <ul className="divide-y divide-linea border-y border-linea">
              {reponer.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 py-3">
                  <Link href={`/admin/productos/${p.id}`} className="font-semibold hover:underline">
                    {p.name}
                  </Link>
                  <span className={`shrink-0 font-bold ${p.stock === 0 ? "text-rojo" : ""}`}>{p.stock === 0 ? "Agotado" : `Quedan ${p.stock}`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-md bg-papel p-6 text-gris">Todos los productos tienen stock suficiente.</p>
          )}
        </section>
      </div>
    </>
  );
}
