"use client";

export default function ErrorPagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="contenido py-24">
      <h1 className="text-4xl">Algo falló de nuestro lado</h1>
      <p className="mt-3 text-gris">Prueba de nuevo en unos segundos. Tu carrito sigue guardado.</p>
      <button onClick={reset} className="boton mt-6">
        Reintentar
      </button>
    </main>
  );
}
