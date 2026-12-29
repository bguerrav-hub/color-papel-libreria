import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearCuenta } from "@/app/cuenta-acciones";
import { Formulario } from "@/components/formulario";
import { rutaSegura } from "@/lib/ruta";
import { usuarioActual } from "@/server/auth";

export const metadata: Metadata = { title: "Crear una cuenta" };

export default async function Registro({ searchParams }: PageProps<"/registro">) {
  if (await usuarioActual()) redirect("/cuenta");
  const volver = rutaSegura((await searchParams).volver) ?? "";
  return (
    <div className="contenido max-w-md pt-12">
      <h1 className="text-3xl sm:text-4xl">Crear una cuenta</h1>
      <p className="mt-3">Accede a ofertas para clientes registrados, inscríbete en talleres y revisa tus pedidos.</p>
      <Formulario accion={crearCuenta} className="mt-6 space-y-4">
        <input type="hidden" name="volver" value={volver} />
        <div>
          <label htmlFor="name" className="etiqueta">Nombre y apellido</label>
          <input id="name" name="name" autoComplete="name" required maxLength={100} className="campo" />
        </div>
        <div>
          <label htmlFor="email" className="etiqueta">Correo</label>
          <input id="email" name="email" type="email" autoComplete="username" required maxLength={200} className="campo" />
        </div>
        <div>
          <label htmlFor="phone" className="etiqueta">Teléfono</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} className="campo" />
        </div>
        <div>
          <label htmlFor="clave" className="etiqueta">Contraseña (mínimo 8 caracteres)</label>
          <input id="clave" name="clave" type="password" autoComplete="new-password" required minLength={8} maxLength={200} className="campo" />
        </div>
        <button className="boton w-full">Crear mi cuenta</button>
      </Formulario>
      <p className="mt-6">
        ¿Ya tienes cuenta?{" "}
        <Link href={volver ? `/entrar?volver=${encodeURIComponent(volver)}` : "/entrar"} className="enlace">
          Entrar
        </Link>
      </p>
    </div>
  );
}
