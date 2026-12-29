import Link from "next/link";
import { Ayuda } from "@/components/ayuda";
import { ManchaBlob } from "@/components/dibujo";
import { Logo } from "@/components/logo";
import { tienda } from "@/lib/tienda";
import { enlacesContacto } from "@/server/asistente";
import { usuarioActual } from "@/server/auth";
import { verCarrito } from "@/server/carrito";

export default async function TiendaLayout({ children }: LayoutProps<"/">) {
  const [{ unidades }, usuario] = await Promise.all([verCarrito(), usuarioActual()]);
  const enlace = "flex min-h-11 items-center px-2 underline-offset-4 hover:underline";
  const contacto = [
    tienda.direccion,
    tienda.horario,
    tienda.telefono && <a key="t" className="underline" href={`tel:${tienda.telefono.replace(/[^\d+]/g, "")}`}>{tienda.telefono}</a>,
    tienda.whatsapp && <a key="w" className="underline" href={`https://wa.me/${tienda.whatsapp}`}>Escríbenos por WhatsApp</a>,
    tienda.telegram && <a key="g" className="underline" href={`https://t.me/${encodeURIComponent(tienda.telegram)}`}>Escríbenos por Telegram</a>,
    tienda.email && <a key="e" className="underline" href={`mailto:${tienda.email}`}>{tienda.email}</a>,
  ].filter(Boolean);

  return (
    <>
      <header className="relative overflow-hidden bg-papel">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          {[
            { color: "text-rojo", left: "-4%", top: "8%", size: 150, rotate: -10 },
            { color: "text-verde", left: "15%", top: "-18%", size: 92, rotate: 15 },
            { color: "text-[#f59e0b]", left: "23%", top: "28%", size: 78, rotate: -20 },
            { color: "text-[#8b5cf6]", left: "31%", top: "-10%", size: 42, rotate: 30 },
            { color: "text-azul", left: "35%", top: "20%", size: 112, rotate: 8 },
            { color: "text-amarillo", left: "47%", top: "-12%", size: 100, rotate: -16 },
            { color: "text-rojo", left: "41%", top: "68%", size: 22, rotate: 0 },
            { color: "text-verde", left: "44%", top: "18%", size: 16, rotate: 0 },
            { color: "text-[#f59e0b]", left: "52%", top: "55%", size: 18, rotate: 0 },
            { color: "text-azul", left: "18%", top: "62%", size: 16, rotate: 0 },
          ].map(({ color, left, top, size, rotate }, i) => (
            <ManchaBlob
              key={i}
              className={`absolute ${color}`}
              style={{ left, top, width: size, height: size, transform: `rotate(${rotate}deg)` }}
            />
          ))}
        </div>
        <div className="contenido relative flex flex-wrap items-center gap-x-4 py-3">
          <Link
            href="/"
            aria-label="Color&Papel, inicio"
            className="mr-auto flex min-h-11 items-center rounded-xl bg-rojo px-4 font-titulo font-bold text-white"
          >
            Color&amp;Papel
          </Link>
          <nav aria-label="Secciones" className="-mx-2 flex font-semibold max-md:order-last max-md:basis-full">
            {[
              ["/catalogo", "Catálogo"],
              ["/ofertas", "Ofertas"],
              ["/actividades", "Talleres y eventos"],
            ].map(([href, texto]) => (
              <Link key={href} href={href} className={enlace}>
                {texto}
              </Link>
            ))}
          </nav>
          <Link
            href={usuario ? "/cuenta" : "/entrar"}
            className={`${enlace} rounded-full border border-linea px-4 font-semibold`}
          >
            {usuario ? "Mi cuenta" : "Entrar"}
          </Link>
          <Link href="/carrito" className="flex min-h-11 items-center gap-2 rounded-full bg-tinta px-4 font-semibold text-white hover:bg-azul">
            Carrito
            {unidades > 0 ? (
              <span className="min-w-6 rounded-full bg-white px-1.5 text-center text-sm text-tinta">{unidades}</span>
            ) : null}
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-20 bg-tinta pt-10 pb-24 text-white">
        <div className="contenido flex flex-wrap items-start justify-between gap-8">
          <div>
            <Logo />
            <p className="mt-2 text-white/75">Librería y materiales de arte</p>
          </div>
          {contacto.length > 0 ? (
            <ul className="space-y-1">
              {contacto.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </footer>
      <Ayuda contacto={enlacesContacto()} />
    </>
  );
}
