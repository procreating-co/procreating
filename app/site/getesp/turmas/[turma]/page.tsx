import { notFound } from "next/navigation";
import { PaginaTurma } from "@/components/site-getesp/pagina-turma";
import { CURSOS, INSTITUICAO, ROTA, SITE_URL, TURMAS } from "@/components/site-getesp/dados";
import { diaDaTurma, diaSP, periodo, tituloDe, turmaPorId, turmasComPagina, urlTurma } from "@/components/site-getesp/cronograma";
import { ORG, ldJson, meta } from "@/components/site-getesp/seo";

/** `/site/getesp/turmas/[turma]`: uma página por turma com data, inclusive as já realizadas. */
export const revalidate = 3600;

export function generateStaticParams() {
  return turmasComPagina(TURMAS).map((t) => ({ turma: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ turma: string }> }) {
  const t = turmaPorId((await params).turma);
  if (!t) return {};
  const titulo = `${tituloDe(t)} em ${t.city}, ${periodo(t)} | ${INSTITUICAO.sigla}`;
  const curso = CURSOS.find((c) => c.id === t.courseId);
  return meta({
    titulo,
    descricao: `Turma de ${tituloDe(t)} da GETESP em ${t.city} (${t.state}), ${periodo(t)}. ${curso?.resumo ?? ""}`.trim(),
    caminho: `/turmas/${t.id}`,
    // Imagem própria da turma (curso, cidade e data), gerada por opengraph-image.tsx.
    imagem: `${ROTA}/turmas/${t.id}/opengraph-image`,
  });
}

export default async function TurmaPage({ params }: { params: Promise<{ turma: string }> }) {
  const t = turmaPorId((await params).turma);
  if (!t) notFound();
  const json = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: `${tituloDe(t)} · ${t.city}`,
    startDate: diaDaTurma(t.startDate),
    endDate: diaDaTurma(t.endDate) ?? diaDaTurma(t.startDate),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: `${t.city} / ${t.state}`, address: { "@type": "PostalAddress", addressLocality: t.city, addressRegion: t.state, addressCountry: "BR" } },
    organizer: ORG,
    url: `${SITE_URL}${urlTurma(t)}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(json)} />
      <PaginaTurma turma={t} hoje={diaSP(new Date())} />
    </>
  );
}
