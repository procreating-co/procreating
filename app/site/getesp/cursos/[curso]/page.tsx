import { notFound } from "next/navigation";
import { PaginaCurso } from "@/components/site-getesp/pagina-curso";
import { CURSOS_PUBLICADOS, INSTITUICAO, SITE_URL, TURMAS, type Curso } from "@/components/site-getesp/dados";
import { classificar, diaDaTurma, diaSP, urlCurso } from "@/components/site-getesp/cronograma";
import { ORG, ldJson, meta } from "@/components/site-getesp/seo";

/** `/site/getesp/cursos/[curso]`: uma página por curso publicado (V12: os seis). */
export const revalidate = 3600;

const achar = (id: string) => CURSOS_PUBLICADOS.find((c) => c.id === id) ?? null;

export function generateStaticParams() {
  return CURSOS_PUBLICADOS.map((c) => ({ curso: c.id }));
}

const descricaoDe = (c: Curso) => {
  const cert = c.detalhes?.certificacao;
  return `${c.resumo}${cert ? ` Certificação: ${cert.replace(/\.$/, "")}.` : ""}`;
};

export async function generateMetadata({ params }: { params: Promise<{ curso: string }> }) {
  const c = achar((await params).curso);
  if (!c) return {};
  return meta({ titulo: `Curso de ${c.titulo} | ${INSTITUICAO.sigla}`, descricao: descricaoDe(c), caminho: `/cursos/${c.id}` });
}

export default async function CursoPage({ params }: { params: Promise<{ curso: string }> }) {
  const curso = achar((await params).curso);
  if (!curso) notFound();
  const turmas = classificar(TURMAS.filter((t) => t.courseId === curso.id)).proximas;
  const json = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: curso.titulo,
    description: descricaoDe(curso),
    url: `${SITE_URL}${urlCurso(curso)}`,
    inLanguage: "pt-BR",
    provider: ORG,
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
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(json)} />
      <PaginaCurso curso={curso} hoje={diaSP(new Date())} />
    </>
  );
}
