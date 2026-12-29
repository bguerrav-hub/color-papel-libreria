import Link from "next/link";
import { Ayuda } from "@/components/ayuda";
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
      <header className="sticky top-0 z-30 overflow-hidden border-b border-linea bg-papel-bajo">
        <svg
          aria-hidden
          viewBox="0 0 1280 96"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path d="M18,22 C34,6 68,14 62,36 C56,56 84,58 70,78 C54,96 14,82 12,56 C10,36 4,34 18,22 Z" fill="#E91E63" opacity="0.88" />
          <path d="M96,12 C112,2 134,18 122,34 C110,50 86,38 96,12 Z" fill="#F4B400" opacity="0.9" />
          <path d="M142,54 C162,40 198,52 188,74 C178,94 146,88 138,70 C134,62 136,58 142,54 Z" fill="#00A8B5" opacity="0.85" />
          <circle cx="84" cy="64" r="5" fill="#7C3AED" opacity="0.85" />
          <circle cx="128" cy="22" r="4" fill="#84CC16" opacity="0.9" />

          <path d="M292,14 C316,2 346,16 338,38 C332,54 352,66 334,82 C314,96 284,78 286,52 C288,36 274,24 292,14 Z" fill="#84CC16" opacity="0.82" />
          <path d="M366,46 C384,32 414,42 406,66 C398,86 364,84 360,64 C358,54 360,50 366,46 Z" fill="#F97316" opacity="0.86" />
          <path d="M446,10 C468,4 488,22 478,42 C468,58 438,50 438,30 C438,20 440,12 446,10 Z" fill="#7C3AED" opacity="0.8" />
          <circle cx="422" cy="24" r="5" fill="#E91E63" opacity="0.85" />
          <circle cx="352" cy="18" r="4" fill="#00A8B5" opacity="0.85" />

          <path d="M548,20 C572,6 604,20 594,44 C584,64 606,74 584,86 C560,96 534,74 538,48 C540,34 536,28 548,20 Z" fill="#00A8B5" opacity="0.84" />
          <path d="M636,48 C656,36 688,48 678,72 C668,92 632,88 626,68 C624,58 628,52 636,48 Z" fill="#F4B400" opacity="0.9" />
          <path d="M686,10 C708,2 732,18 722,36 C712,52 680,46 680,26 C680,18 682,12 686,10 Z" fill="#E91E63" opacity="0.86" />
          <circle cx="618" cy="22" r="5" fill="#F97316" opacity="0.88" />
          <circle cx="718" cy="68" r="4" fill="#84CC16" opacity="0.88" />

          <path d="M842,14 C864,4 892,18 884,40 C876,60 844,56 838,36 C834,26 836,18 842,14 Z" fill="#7C3AED" opacity="0.82" />
          <path d="M926,48 C948,36 978,50 968,74 C958,94 920,88 916,66 C914,56 918,52 926,48 Z" fill="#84CC16" opacity="0.84" />
          <circle cx="904" cy="24" r="5" fill="#F4B400" opacity="0.9" />

          <path d="M1116,18 C1138,4 1172,18 1162,42 C1152,62 1174,72 1152,86 C1128,96 1104,74 1108,48 C1110,34 1104,26 1116,18 Z" fill="#F97316" opacity="0.86" />
          <path d="M1196,42 C1218,28 1254,42 1244,68 C1234,90 1194,88 1188,64 C1186,54 1188,46 1196,42 Z" fill="#E91E63" opacity="0.88" />
          <path d="M1236,8 C1256,2 1276,18 1266,36 C1256,50 1230,44 1230,24 C1230,16 1232,10 1236,8 Z" fill="#00A8B5" opacity="0.85" />
          <circle cx="1182" cy="18" r="5" fill="#7C3AED" opacity="0.84" />
          <circle cx="1264" cy="68" r="4" fill="#F4B400" opacity="0.9" />
        </svg>

        <div className="contenido relative z-10 flex flex-wrap items-center justify-between gap-4 py-3">
          <Link
            href="/"
            aria-label="Color&Papel, inicio"
            className="flex min-h-11 items-center rounded-md border border-linea bg-papel px-4 font-titulo font-semibold text-tinta hover:bg-papel-bajo"
          >
            Color&amp;Papel
          </Link>

          <nav aria-label="Secciones" className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-4 rounded-md border border-linea bg-papel px-4 py-2 md:flex">
              {[
                ["/catalogo", "Catálogo"],
                ["/ofertas", "Ofertas"],
                ["/actividades", "Talleres y eventos"],
              ].map(([href, texto]) => (
                <Link key={href} href={href} className="font-semibold hover:text-azul">
                  {texto}
                </Link>
              ))}
            </div>

            <Link
              href={usuario ? "/cuenta" : "/entrar"}
              className="flex min-h-11 items-center rounded-md border border-linea bg-papel px-4 font-semibold hover:bg-papel-bajo"
            >
              {usuario ? "Mi cuenta" : "Entrar"}
            </Link>
            <Link href="/carrito" className="flex min-h-11 items-center gap-2 rounded-md bg-tinta px-4 font-semibold text-white hover:bg-azul">
              Carrito
              <span className="font-mono text-sm tabular-nums">{unidades}</span>
            </Link>
          </nav>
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
