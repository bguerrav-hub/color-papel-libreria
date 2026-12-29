import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import "./globals.css";

const texto = Figtree({ variable: "--fuente-texto", subsets: ["latin"] });
const titulo = Gabarito({ variable: "--fuente-titulo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Color&Papel, librería", template: "%s | Color&Papel" },
  description: "Cuadernos, lápices, papeles y materiales de arte en la librería Color&Papel.",
};

// Precios, stock y carrito se leen en cada visita.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${texto.variable} ${titulo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
