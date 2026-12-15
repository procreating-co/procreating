import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "@/components/site-nicolekaspary/nicole.css";

/**
 * Layout isolado do site da Nicole Kaspary (`/clientes/nicolekaspary/*`).
 * Fonte própria (Archivo Variable com eixo de largura) exposta como `--nk-archivo`, restrita a
 * esta subárvore — não altera fontes, cores nem metadados de nenhuma outra página.
 * Ícones próprios em `icon.svg` / `apple-icon.tsx` desta pasta (sobrepõem os ícones da raiz).
 */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--nk-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Nicole Kaspary",
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark light",
  viewportFit: "cover",
};

export default function NicoleLayout({ children }: { children: React.ReactNode }) {
  return <div className={archivo.variable}>{children}</div>;
}
