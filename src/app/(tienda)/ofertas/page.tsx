import type { Metadata } from "next";
import Link from "next/link";
import { GrillaProductos, incluirVista } from "@/components/producto";
import { ofertaVigente } from "@/lib/precio";
import { usuarioActual } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Ofertas" };

export default async function Ofertas() {
  const [usuario, conOferta] = await Promise.all([
    usuarioActual(),
    db.product.findMany({ where: { active: true, offerCents: { not: null } }, include: incluirVista, orderBy: { name: "asc" } }),
  ]);
  const productos = conOferta.filter((p) => ofertaVigente(p) !== null);

  return (
    <div className="contenido pt-10">
      <h1 className="text-3xl sm:text-4xl">Ofertas</h1>
      {!usuario && productos.some((p) => p.offerMembers) ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md bg-amarillo p-5 font-semibold">
          Algunas ofertas son solo para clientes registrados.
          <Link href="/registro?volver=/ofertas" className="boton">
            Crear una cuenta
          </Link>
        </p>
      ) : null}
      <div className="mt-8">
        {productos.length > 0 ? (
          <GrillaProductos productos={productos} registrado={usuario !== null} />
        ) : (
          <p className="rounded-md bg-papel p-8">
            Ahora no hay ofertas.{" "}
            <Link href="/catalogo" className="enlace">
              Ver el catálogo
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
