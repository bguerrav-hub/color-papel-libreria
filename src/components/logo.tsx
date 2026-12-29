import Image from "next/image";

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex items-center rounded border border-linea bg-papel-bajo px-3 py-1.5">
        <Image src="/logo.png" alt="Color&Papel Librería" width={640} height={640} className="h-11 w-11 sm:h-14 sm:w-14" priority />
      </span>
      <span className="sr-only">Color&amp;Papel Librería</span>
    </span>
  );
}
