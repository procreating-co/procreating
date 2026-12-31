import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { Catalogo } from "@/components/site-getesp/catalogo";
import { INSTITUICAO, ROTA, SITE_URL, pronto } from "@/components/site-getesp/dados";
import { diaSP } from "@/components/site-getesp/cronograma";

/** `/site/getesp/cursos`: catálogo completo e perguntas frequentes (fora da home, revelação progressiva). */
export const revalidate = 3600;

const archivo = Archivo({ subsets: ["latin"], variable: "--font-ge-titulo", display: "swap", axes: ["wdth"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-ge-texto", display: "swap" });

const titulo = `Cursos | ${INSTITUICAO.sigla}`;
const descricao = "Todos os cursos da GETESP: urgência e emergência, procedimentos e prática clínica e primeiros socorros, com as próximas turmas.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  alternates: { canonical: `${ROTA}/cursos` },
  robots: pronto() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "pt_BR", url: `${ROTA}/cursos`, siteName: INSTITUICAO.sigla, title: titulo, description: descricao, images: [{ url: `${ROTA}/opengraph-image.jpg` }] },
};

export default function CursosGetespPage() {
  return <Catalogo hojeServidor={diaSP(new Date())} classeFonte={`${archivo.variable} ${inter.variable}`} />;
}
