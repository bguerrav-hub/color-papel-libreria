import type { Metadata } from "next";
import Link from "next/link";
import { ListaPedidos } from "@/components/lista-pedidos";
import { leerPagina, Paginas } from "@/components/paginas";
import { OrderStatus } from "@/generated/prisma/enums";
import { estados } from "@/lib/etiquetas";
import { exigirAdmin } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Pedidos" };
const POR_PAGINA = 30;

export default async function Pedidos({ searchParams }: PageProps<"/admin/pedidos">) {
  await exigirAdmin();
  const sp = await searchParams;
  const estado = Object.values(OrderStatus).find((e) => e === sp.estado);
  const pagina = leerPagina(sp.pagina);
  const where = estado ? { status: estado } : {};
  const [total, pedidos] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (pagina - 1) * POR_PAGINA, take: POR_PAGINA }),
  ]);
  const enlace = (e?: string, n = 1) => {
    const p = new URLSearchParams();
    if (e) p.set("estado", e);
    if (n > 1) p.set("pagina", String(n));
    return `/admin/pedidos${p.size ? `?${p}` : ""}`;
  };
  const pestana = (activa: boolean) =>
    `flex min-h-11 items-center rounded-md px-4 font-semibold ${activa ? "bg-tinta text-white" : "bg-papel hover:bg-linea"}`;

  return (
    <>
      <h1 className="text-3xl">Pedidos</h1>
      <nav aria-label="Estados" className="mt-5 mb-6 flex flex-wrap gap-2">
        <Link href={enlace()} className={pestana(!estado)}>
          Todos
        </Link>
        {Object.values(OrderStatus).map((e) => (
          <Link key={e} href={enlace(e)} className={pestana(e === estado)}>
            {estados[e]}
          </Link>
        ))}
      </nav>
      <ListaPedidos pedidos={pedidos} />
      <Paginas actual={pagina} total={Math.ceil(total / POR_PAGINA)} enlace={(n) => enlace(estado, n)} />
    </>
  );
}
