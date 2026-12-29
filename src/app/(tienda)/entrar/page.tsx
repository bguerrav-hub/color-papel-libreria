import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { entrar } from "@/app/cuenta-acciones";
import { Formulario } from "@/components/formulario";
import { rutaSegura } from "@/lib/ruta";
import { usuarioActual } from "@/server/auth";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  if (await usuarioActual()) redirect("/cuenta");
  const volver = rutaSegura((await searchParams).volver) ?? "";
  return (
    <div className="contenido max-w-md pt-12">
      <h1 className="text-3xl sm:text-4xl">Entrar a tu cuenta</h1>
      <Formulario accion={entrar} className="mt-6 space-y-4">
        <input type="hidden" name="volver" value={volver} />
        <div>
          <label htmlFor="email" className="etiqueta">Correo</label>
          <input id="email" name="email" type="email" autoComplete="username" required className="campo" />
        </div>
        <div>
          <label htmlFor="clave" className="etiqueta">Contraseña</label>
          <input id="clave" name="clave" type="password" autoComplete="current-password" required className="campo" />
        </div>
        <button className="boton w-full">Entrar</button>
      </Formulario>
      <p className="mt-6">
        ¿Todavía no tienes cuenta?{" "}
        <Link href={volver ? `/registro?volver=${encodeURIComponent(volver)}` : "/registro"} className="enlace">
          Crear una cuenta
        </Link>
      </p>
    </div>
  );
}
