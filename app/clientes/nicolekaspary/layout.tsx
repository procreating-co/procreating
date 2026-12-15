import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import "@/components/site-nicolekaspary/nicole.css";

/**
 * Layout isolado do site da Nicole Kaspary (`/clientes/nicolekaspary/*`).
 * Tipografia própria, restrita a esta subárvore:
 * - Bodoni Moda (didone de alto contraste, eixo óptico) — títulos.
 * - Inter Tight (variável; usada em 300–500) — texto e interface.
 * Ambas OFL (Google Fonts), servidas pelo próprio domínio via next/font.
 */
const serif = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--nk-serif",
  display: "swap",
});

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--nk-sans",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Nicole Kaspary",
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function NicoleLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${serif.variable} ${sans.variable}`}>{children}</div>;
}
