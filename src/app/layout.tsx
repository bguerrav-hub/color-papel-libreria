import type { Metadata } from "next";
import { Fraunces, Geologica, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const texto = Geologica({ variable: "--fuente-texto", subsets: ["latin"] });
const titulo = Fraunces({ variable: "--fuente-titulo", subsets: ["latin"] });
const mono = Source_Code_Pro({ variable: "--fuente-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Color&Papel, librería", template: "%s | Color&Papel" },
  description: "Cuadernos, lápices, papeles y materiales de arte en la librería Color&Papel.",
};

// Precios, stock y carrito se leen en cada visita.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${texto.variable} ${titulo.variable} ${mono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
