import Link from "next/link";

export default function NoEncontrada() {
  return (
    <main className="contenido py-24">
      <h1 className="text-4xl">No encontramos esta página</h1>
      <p className="mt-3 text-gris">Puede que el enlace haya cambiado o que el producto ya no esté a la venta.</p>
      <Link href="/catalogo" className="boton mt-6">
        Ver el catálogo
      </Link>
    </main>
  );
}
