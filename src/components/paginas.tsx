import Link from "next/link";

export function Paginas({ actual, total, enlace }: { actual: number; total: number; enlace: (n: number) => string }) {
  if (total <= 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-10 flex items-center justify-between gap-4">
      {actual > 1 ? <Link href={enlace(actual - 1)} className="boton-claro">Anterior</Link> : <span />}
      <span className="text-sm text-gris">
        Página {actual} de {total}
      </span>
      {actual < total ? <Link href={enlace(actual + 1)} className="boton-claro">Siguiente</Link> : <span />}
    </nav>
  );
}

/** Lee el número de página de la dirección; cualquier otra cosa es la 1. */
export const leerPagina = (v: unknown) => (typeof v === "string" && /^[1-9]\d{0,4}$/.test(v) ? Number(v) : 1);
