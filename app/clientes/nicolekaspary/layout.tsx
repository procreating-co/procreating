import type { Metadata, Viewport } from "next";
import { Inter_Tight, Jost } from "next/font/google";
import "@/components/site-nicolekaspary/nicole.css";

/**
 * Layout isolado do site da Nicole Kaspary (`/clientes/nicolekaspary/*`).
 * Tipografia própria, restrita a esta subárvore:
 * - Jost (geométrica, variável; 200 fina + 400 de acento) — títulos.
 * - Inter Tight (variável; usada em 300–500) — texto e interface.
 * Ambas OFL (Google Fonts), servidas pelo próprio domínio via next/font.
 */
const display = Jost({
  subsets: ["latin"],
  variable: "--nk-display",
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
  return <div className={`${display.variable} ${sans.variable}`}>{children}</div>;
}
