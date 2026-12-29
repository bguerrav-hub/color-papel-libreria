import Image from "next/image";

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex items-center rounded-lg bg-white p-1 shadow-sm">
        <Image src="/logo.png" alt="Color&Papel Librería" width={402} height={226} className="h-10 w-auto sm:h-12" priority />
      </span>
      <span className="sr-only">Color&amp;Papel Librería</span>
    </span>
  );
}
