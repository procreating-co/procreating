import type { Metadata } from "next";
import { INSTITUICAO, ROTA, SITE_URL, pronto } from "./dados";

/** Metadados de uma página da GETESP: título, descrição, canonical, OG e indexação (só com canal oficial). */
export function meta({ titulo, descricao, caminho, imagem, indexar = true }: { titulo: string; descricao: string; caminho: string; imagem?: string; indexar?: boolean }): Metadata {
  const url = `${ROTA}${caminho}`;
  const pode = indexar && pronto();
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: url },
    robots: pode ? { index: true, follow: true } : { index: false, follow: false, googleBot: { index: false, follow: false } },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url,
      siteName: INSTITUICAO.sigla,
      title: titulo,
      description: descricao,
      images: [{ url: imagem ?? `${ROTA}/opengraph-image.jpg` }],
    },
    twitter: { card: "summary_large_image", title: titulo, description: descricao },
  };
}

export const ldJson = (dados: unknown) => ({ __html: JSON.stringify(dados).replace(/</g, "\\u003c") });
export const ORG = { "@type": "EducationalOrganization", name: INSTITUICAO.sigla, url: `${SITE_URL}${ROTA}` };
