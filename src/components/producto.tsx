import Image from "next/image";
import Link from "next/link";
import { dia, precio } from "@/lib/formato";
import { disponibles, ofertaVigente } from "@/lib/precio";
import { Dibujo } from "./dibujo";

export type ProductoVista = {
  name: string;
  slug: string;
  brand: string | null;
  priceCents: number;
  offerCents: number | null;
  offerEndsAt: Date | null;
  offerMembers: boolean;
  stock: number;
  category: { name: string; icon: string };
  image: { id: string } | null;
};
export const incluirVista = { category: true, image: { select: { id: true } } } as const;

export function FotoProducto({ p, tamano, className = "" }: { p: ProductoVista; tamano: string; className?: string }) {
  if (!p.image) return <Dibujo icono={p.category.icon} className={className} />;
  return (
    <div className={`relative overflow-hidden bg-papel ${className}`}>
      <Image src={`/imagenes/${p.image.id}`} alt={p.name} fill sizes={tamano} className="object-cover" />
    </div>
  );
}

/** Precio con su oferta: aplicada, o anunciada si es solo para registrados. */
export function Precio({ p, registrado, grande }: { p: ProductoVista; registrado: boolean; grande?: boolean }) {
  const oferta = ofertaVigente(p);
  const aplica = oferta !== null && (registrado || !p.offerMembers);
  return (
    <div className={grande ? "mt-4" : "mt-1"}>
      <p className={`flex flex-wrap items-baseline gap-x-2 font-bold ${grande ? "font-titulo text-3xl" : "text-lg"}`}>
        <span className={aplica ? "text-rojo" : ""}>{precio(aplica ? oferta : p.priceCents)}</span>
        {aplica ? (
          <s className="text-base font-normal text-gris">
            <span className="sr-only">Antes </span>
            {precio(p.priceCents)}
          </s>
        ) : null}
      </p>
      {oferta !== null && !aplica ? (
        <p className="text-sm font-semibold text-rojo">
          {precio(oferta)} con tu cuenta
        </p>
      ) : null}
      {grande && oferta !== null && p.offerEndsAt ? <p className="text-sm text-gris">Oferta hasta el {dia(p.offerEndsAt)}</p> : null}
    </div>
  );
}

export function GrillaProductos({ productos, registrado }: { productos: ProductoVista[]; registrado: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {productos.map((p) => (
        <li key={p.slug} className="group relative min-w-0">
          <FotoProducto p={p} tamano="(min-width: 1024px) 270px, 50vw" className="aspect-square rounded-md" />
          <h3 className="mt-3 text-base leading-snug font-semibold">
            <Link href={`/producto/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline">
              {p.name}
            </Link>
          </h3>
          {p.brand ? <p className="text-sm text-gris">{p.brand}</p> : null}
          <Precio p={p} registrado={registrado} />
          <p className={`text-sm ${p.stock === 0 ? "font-semibold text-rojo" : "text-gris"}`}>{disponibles(p.stock)}</p>
        </li>
      ))}
    </ul>
  );
}
