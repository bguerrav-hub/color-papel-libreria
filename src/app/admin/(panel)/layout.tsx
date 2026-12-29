import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { exigirAdmin } from "@/server/auth";
import { salir } from "../../cuenta-acciones";

export const metadata: Metadata = { title: { default: "Panel", template: "%s | Panel" }, robots: { index: false } };

const secciones = [
  ["/admin", "Resumen"],
  ["/admin/pedidos", "Pedidos"],
  ["/admin/productos", "Productos"],
  ["/admin/categorias", "Categorías"],
  ["/admin/actividades", "Actividades"],
] as const;

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  await exigirAdmin();
  const enlace = "flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-white/15";
  return (
    <>
      <header className="bg-tinta text-white">
        <div className="contenido flex flex-wrap items-center gap-x-6 gap-y-1 py-2">
          <Logo />
          <nav aria-label="Panel" className="-mx-3 flex flex-1 flex-wrap">
            {secciones.map(([href, texto]) => (
              <Link key={href} href={href} className={enlace}>
                {texto}
              </Link>
            ))}
          </nav>
          <div className="-mx-3 flex">
            <Link href="/" className={enlace}>
              Ver tienda
            </Link>
            <form action={salir}>
              <button className={enlace}>Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main className="contenido flex-1 py-8">{children}</main>
    </>
  );
}
