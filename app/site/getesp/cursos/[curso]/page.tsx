import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo, Inter } from "next/font/google";
import { PaginaCurso } from "@/components/site-getesp/pagina-curso";
import { CURSOS, INSTITUICAO, ROTA, SITE_URL, paginaPronta } from "@/components/site-getesp/dados";

/**
 * `/site/getesp/cursos/[curso]`: página individual, gerada SOMENTE para cursos com `paginaPronta`
 * (conteúdo programático, carga horária, público, metodologia e certificação documentados pela GETESP).
 * Qualquer outro endereço responde 404: nenhuma página incompleta vai ao ar como se estivesse pronta.
 */
export const dynamicParams = false;
export const revalidate = 3600;

const archivo = Archivo({ subsets: ["latin"], variable: "--font-ge-titulo", display: "swap", axes: ["wdth"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-ge-texto", display: "swap" });

const prontos = () => CURSOS.filter((c) => paginaPronta(c));

export function generateStaticParams() {
  return prontos().map((c) => ({ curso: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ curso: string }> }): Promise<Metadata> {
  const { curso: id } = await params;
  const curso = prontos().find((c) => c.id === id);
  if (!curso) return {};
  const titulo = `${curso.titulo} | ${INSTITUICAO.sigla}`;
  const url = `${ROTA}/cursos/${curso.id}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: titulo,
    description: curso.detalhes?.apresentacao ?? curso.resumo,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "pt_BR", url, siteName: INSTITUICAO.sigla, title: titulo, description: curso.resumo },
  };
}

export default async function CursoGetespPage({ params }: { params: Promise<{ curso: string }> }) {
  const { curso: id } = await params;
  const curso = prontos().find((c) => c.id === id);
  if (!curso) notFound();
  return <PaginaCurso curso={curso} classeFonte={`${archivo.variable} ${inter.variable}`} />;
}
