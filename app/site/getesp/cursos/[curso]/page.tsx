import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo, Inter } from "next/font/google";
import { PaginaCurso } from "@/components/site-getesp/pagina-curso";
import { CURSOS, INSTITUICAO, ROTA, SITE_URL, TURMAS, paginaPronta, pronto, type Curso } from "@/components/site-getesp/dados";
import { classificar, diaDaTurma, diaSP } from "@/components/site-getesp/cronograma";

/**
 * `/site/getesp/cursos/[curso]`: página individual, gerada SOMENTE para cursos com `paginaPronta`
 * (apresentação, público, metodologia e certificação documentados pela GETESP).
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

/** Descrição curta para busca e compartilhamento: resumo do curso + certificação documentada. */
function descricaoDe(curso: Curso) {
  const cert = curso.detalhes?.certificacao;
  return `${curso.resumo}${cert ? ` Certificação: ${cert.replace(/\.$/, "")}.` : ""}`;
}

/**
 * JSON-LD `Course`: só dados documentados. Cada turma programada vira um `CourseInstance` (presencial,
 * datas e cidade). Sem preço, carga horária ou vagas: não foram informados.
 */
function DadosDoCurso({ curso }: { curso: Curso }) {
  const org = { "@type": "EducationalOrganization", name: INSTITUICAO.sigla, url: `${SITE_URL}${ROTA}` };
  const turmas = classificar(TURMAS.filter((t) => t.courseId === curso.id)).proximas;
  const json = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: curso.titulo,
    description: descricaoDe(curso),
    url: `${SITE_URL}${ROTA}/cursos/${curso.id}`,
    inLanguage: "pt-BR",
    provider: org,
    ...(curso.detalhes?.publico ? { audience: { "@type": "EducationalAudience", audienceType: curso.detalhes.publico } } : {}),
    ...(turmas.length
      ? {
          hasCourseInstance: turmas.map((t) => ({
            "@type": "CourseInstance",
            courseMode: "Onsite",
            startDate: diaDaTurma(t.startDate),
            endDate: diaDaTurma(t.endDate) ?? diaDaTurma(t.startDate),
            location: { "@type": "Place", name: `${t.city} / ${t.state}`, address: { "@type": "PostalAddress", addressLocality: t.city, addressRegion: t.state, addressCountry: "BR" } },
          })),
        }
      : {}),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}

export async function generateMetadata({ params }: { params: Promise<{ curso: string }> }): Promise<Metadata> {
  const { curso: id } = await params;
  const curso = prontos().find((c) => c.id === id);
  if (!curso) return {};
  const titulo = `Curso de ${curso.titulo} | ${INSTITUICAO.sigla}`;
  const url = `${ROTA}/cursos/${curso.id}`;
  const descricao = descricaoDe(curso);
  return {
    metadataBase: new URL(SITE_URL),
    title: titulo,
    description: descricao,
    alternates: { canonical: url },
    robots: pronto() ? { index: true, follow: true } : { index: false, follow: false },
    // Imagem de compartilhamento: a da home (foto real da GETESP), até existir foto do curso.
    openGraph: { type: "website", locale: "pt_BR", url, siteName: INSTITUICAO.sigla, title: titulo, description: descricao, images: [{ url: `${ROTA}/opengraph-image.jpg` }] },
    twitter: { card: "summary_large_image", title: titulo, description: descricao },
  };
}

export default async function CursoGetespPage({ params }: { params: Promise<{ curso: string }> }) {
  const { curso: id } = await params;
  const curso = prontos().find((c) => c.id === id);
  if (!curso) notFound();
  return (
    <>
      <DadosDoCurso curso={curso} />
      <PaginaCurso curso={curso} hojeServidor={diaSP(new Date())} classeFonte={`${archivo.variable} ${inter.variable}`} />
    </>
  );
}
