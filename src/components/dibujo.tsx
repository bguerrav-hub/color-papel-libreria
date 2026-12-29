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

/** Manchas de pintura decorativas, para rellenar espacios junto al logo. */
export function Manchas({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 60" className={className} aria-hidden>
      <path d="M14 38q-12-10-2-22t26-4q10-10 22-2t4 22q12 8 2 20t-24 4q-10 10-22 2t-6-20z" fill="#e91e63" />
      <circle cx="96" cy="20" r="14" fill="#f3b400" />
      <path d="M130 44q-14-6-8-20t20-12q6-12 20-8t10 18q14 6 6 20t-22 8q-8 10-20 4t-6-10z" fill="#0098b2" />
      <circle cx="196" cy="34" r="11" fill="#0d7a48" />
      <circle cx="60" cy="46" r="7" fill="#a9e8ec" />
    </svg>
  );
}

/** Manchas de pintura en patrón repetible, para rellenar una franja completa (p.ej. el header). */
export function ManchasFondo({ className = "" }: { className?: string }) {
  return (
    <svg className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id="manchas-fondo" width="112" height="72" patternUnits="userSpaceOnUse">
          <circle cx="18" cy="38" r="17" fill="#e91e63" />
          <circle cx="58" cy="14" r="11" fill="#f3b400" />
          <circle cx="92" cy="52" r="14" fill="#0098b2" />
          <circle cx="40" cy="62" r="8" fill="#0d7a48" />
          <circle cx="78" cy="28" r="7" fill="#a9e8ec" />
          <circle cx="4" cy="4" r="6" fill="#ffeced" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#manchas-fondo)" />
    </svg>
  );
}

/** Abanico de cartulinas de la portada. */
export function Abanico() {
  const hojas = ["#0d7a48", "#1c58d9", "#a9d8ff", "#ffffff", "#ffb3cf", "#d81b43"];
  return (
    <svg viewBox="0 0 520 400" className="h-full w-full overflow-visible" aria-hidden>
      {hojas.map((color, i) => (
        <g key={color} transform={`rotate(${-50 + i * 19} 270 430)`}>
          <rect x="196" y="62" width="150" height="340" fill={T} opacity=".14" />
          <rect x="190" y="56" width="150" height="340" fill={color} />
          <path d="M190 56h150v9H190z" fill="#fff" opacity=".28" />
        </g>
      ))}
      <g transform="rotate(24 330 260)">
        <path d="M318 96h36v220l-18 46-18-46z" fill={T} opacity=".2" />
        <rect x="308" y="66" width="36" height="24" rx="8" fill="#ff8fb5" />
        <rect x="308" y="84" width="36" height="16" fill="#c9cddc" />
        <path d="M308 92h36" stroke="#8d92ab" strokeWidth="3" />
        <path d="M308 100h12v214h-12z" fill="#ffd84a" />
        <path d="M320 100h12v214h-12z" fill="#ffc800" />
        <path d="M332 100h12v214h-12z" fill="#dba400" />
        <path d="M308 314h36l-18 46z" fill="#ffe3bd" />
        <path d="M319.500 343h13l-6.500 17z" fill={T} />
      </g>
    </svg>
  );
}
