import type { Metadata } from "next";
import { Libre_Franklin } from "next/font/google";
import "./globals.css";

const libreFranklin = Libre_Franklin({
  variable: "--font-libre-franklin",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Métricas semanales de Bizarro FM",
  description: "Alcance semanal de Bizarro FM: usuarios, búsqueda orgánica, ingresos de AdSense y resumen ejecutivo.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${libreFranklin.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
