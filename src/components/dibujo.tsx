/** Dibujos de cartulina recortada para productos sin foto y categorías. */
const fondos: Record<string, string> = {
  cuaderno: "bg-celeste",
  lapiz: "bg-amarillo",
  pincel: "bg-rosa",
  papel: "bg-menta",
  tijeras: "bg-[#ffcfa3]",
  libro: "bg-[#d3c6ff]",
};
export const iconos = Object.keys(fondos);

const T = "#1b1a3f";
const dibujos: Record<string, React.ReactNode> = {
  cuaderno: (
    <g transform="rotate(-8 100 100)">
      <rect x="58" y="42" width="96" height="124" rx="5" fill={T} opacity=".18" />
      <rect x="50" y="34" width="96" height="124" rx="5" fill="#1c58d9" />
      <rect x="50" y="34" width="20" height="124" rx="5" fill="#1546b0" />
      <rect x="84" y="56" width="46" height="26" rx="2" fill="#fff" />
      <path d="M91 65h32M91 73h20" stroke={T} strokeWidth="3" />
      {[46, 64, 82, 100, 118, 136].map((y) => (
        <path key={y} d={`M42 ${y + 4}h16`} stroke={T} strokeWidth="5" strokeLinecap="round" />
      ))}
    </g>
  ),
  lapiz: (
    <g transform="rotate(38 100 100)">
      <path d="M92 38h28v96l-14 32-14-32z" fill={T} opacity=".16" />
      <rect x="84" y="24" width="28" height="16" rx="5" fill="#ff8fb5" />
      <rect x="84" y="38" width="28" height="11" fill="#c9cddc" />
      <path d="M84 49h10v82H84z" fill="#d81b43" />
      <path d="M94 49h9v82h-9z" fill="#ef4a6b" />
      <path d="M103 49h9v82h-9z" fill="#b01235" />
      <path d="M84 131h28l-14 34z" fill="#ffe3bd" />
      <path d="M93 153h10l-5 12z" fill={T} />
    </g>
  ),
  pincel: (
    <g>
      <path d="M34 142c22-26 48 10 74-8s34-8 54 4c-14 24-42 30-66 26-22-4-44 2-62-22z" fill="#d81b43" />
      <path d="M52 143c16-13 34 6 52-1" stroke="#ff8fa6" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g transform="rotate(32 100 100)">
        <path d="M94 12q6-6 12 0l3 74H91z" fill="#1c58d9" />
        <path d="M100 9q4 0 6 3l3 74h-9z" fill="#1546b0" />
        <rect x="90" y="86" width="20" height="22" fill="#c9cddc" />
        <path d="M90 108h20c5 16-3 26-10 38-7-12-15-22-10-38z" fill={T} />
        <path d="M91 128q9 6 18 0-3 9-9 18-6-9-9-18z" fill="#d81b43" />
      </g>
    </g>
  ),
  papel: (
    <g>
      <rect x="56" y="46" width="88" height="118" fill={T} opacity=".16" transform="rotate(8 100 100)" />
      <rect x="54" y="40" width="88" height="118" fill="#1c58d9" transform="rotate(-14 100 100)" />
      <rect x="54" y="40" width="88" height="118" fill="#ffc800" transform="rotate(-4 100 100)" />
      <g transform="rotate(7 100 100)">
        <path d="M56 40h66l22 22v96H56z" fill="#fff" />
        <path d="M122 40v22h22z" fill="#cfcde0" />
        <path d="M70 82h60M70 98h60M70 114h38" stroke="#b9b6cf" strokeWidth="4" />
      </g>
    </g>
  ),
  tijeras: (
    <g strokeLinecap="round">
      <path d="M66 36l54 88" stroke="#8d92ab" strokeWidth="14" />
      <path d="M134 36l-54 88" stroke="#c9cddc" strokeWidth="14" />
      <circle cx="68" cy="142" r="20" fill="none" stroke="#d81b43" strokeWidth="13" />
      <circle cx="132" cy="142" r="20" fill="none" stroke="#b01235" strokeWidth="13" />
      <circle cx="100" cy="91" r="5" fill={T} />
    </g>
  ),
  libro: (
    <g>
      <path d="M30 60l70 16 70-16v92l-70 16-70-16z" fill={T} />
      <path d="M38 52q34-6 62 18v86q-28-22-62-16z" fill="#fff" />
      <path d="M162 52q-34-6-62 18v86q28-22 62-16z" fill="#e4e1f0" />
      <path d="M50 76q20-2 38 10M50 94q20-2 38 10M112 86q18-12 38-10M112 104q18-12 38-10" stroke="#9f9bbd" strokeWidth="4" fill="none" />
      <path d="M126 56l16-4v44l-8-8-8 10z" fill="#d81b43" />
    </g>
  ),
};

export function Dibujo({ icono, className = "" }: { icono: string; className?: string }) {
  const k = icono in dibujos ? icono : "papel";
  return (
    <div className={`${fondos[k]} ${className}`} aria-hidden>
      <svg viewBox="0 0 200 200" className="size-full">
        {dibujos[k]}
      </svg>
    </div>
  );
}

/** Abanico de cartulinas y lápiz de la portada. */
export function Abanico() {
  return (
    <svg viewBox="0 0 360 280" className="h-auto w-full max-w-sm" role="img" aria-label="Hojas de papel de colores y lápiz amarillo">
      <g transform="translate(180, 220)">
        <rect x="-125" y="-140" width="95" height="165" rx="3" fill="#0B7A4B" transform="rotate(-42)" />
        <rect x="-95" y="-165" width="95" height="175" rx="3" fill="#1D56D8" transform="rotate(-24)" />
        <rect x="-65" y="-180" width="95" height="185" rx="3" fill="#9FD3F7" transform="rotate(-8)" />
        <rect x="-35" y="-185" width="95" height="190" rx="3" fill="#FFFFFF" transform="rotate(8)" />
        <rect x="-5" y="-175" width="95" height="180" rx="3" fill="#F9C6D7" transform="rotate(24)" />
        <rect x="25" y="-160" width="95" height="170" rx="3" fill="#DF1748" transform="rotate(38)" />
      </g>
      <g transform="translate(238, 66) rotate(22)">
        <rect x="0" y="0" width="24" height="16" rx="4" fill="#F9A8B8" />
        <rect x="0" y="14" width="24" height="8" fill="#D1D5DB" />
        <rect x="0" y="22" width="24" height="108" fill="#F4C400" />
        <rect x="7" y="22" width="10" height="108" fill="#FBD338" />
        <polygon points="0,130 24,130 12,158" fill="#F3D2B3" />
        <polygon points="8,148 16,148 12,158" fill={T} />
      </g>
    </svg>
  );
}
