import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { Cabecalho, Rodape } from "@/components/site-getesp/cabecalho";
import { SITE_URL } from "@/components/site-getesp/dados";
import "@/components/site-getesp/getesp.css";

/**
 * Estrutura comum de /site/getesp (V13): uma família só, Archivo variável (peso e largura), o
 * cabeçalho das páginas internas (a inicial não tem menu) e o rodapé. Vale para todas as páginas e para o 404.
 */
const archivo = Archivo({ subsets: ["latin"], variable: "--font-ge", display: "swap", axes: ["wdth"] });

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: "#101820" };

export default function LayoutGetesp({ children }: { children: ReactNode }) {
  return (
    <div lang="pt-BR" className={`ge ${archivo.variable} flex flex-col`}>
      <a href="#conteudo" className="ge-pular">
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Rodape />
    </div>
  );
}
