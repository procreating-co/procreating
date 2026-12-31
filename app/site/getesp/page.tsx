import { Inicio } from "@/components/site-getesp/inicio";
import { CURSOS, CURSOS_PUBLICADOS, INSTITUICAO, SITE_URL, TURMAS } from "@/components/site-getesp/dados";
import { classificar, diaDaTurma, tituloDe, urlTurma } from "@/components/site-getesp/cronograma";
import { ORG, ldJson, meta } from "@/components/site-getesp/seo";

/**
 * `/site/getesp`: página inicial. Regenerada a cada hora para a agenda acompanhar a data (São Paulo).
 * O termo "cursos e treinamentos em saúde" fica no título da aba, na descrição e no texto de apoio.
 */
export const revalidate = 3600;

export const metadata = meta({
  titulo: `${INSTITUICAO.sigla} | Cursos e Treinamentos em Saúde no RS`,
  descricao:
    "Cursos e treinamentos em saúde presenciais da GETESP: APH e Suporte Básico de Vida, Punção e Coleta Venosa e mais, em Porto Alegre, Passo Fundo, Tapejara, Erechim e Santa Maria (RS).",
  caminho: "",
});

/** Dados estruturados só com o que está confirmado: organização, cursos e turmas com data e cidade. */
function DadosEstruturados({ proximas }: { proximas: typeof TURMAS }) {
  const tel = INSTITUICAO.contatos.whatsapp;
  const json = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...ORG,
        alternateName: INSTITUICAO.nome,
        ...(tel ? { telephone: `+${tel}` } : {}),
        ...(INSTITUICAO.redes.length ? { sameAs: INSTITUICAO.redes.map((r) => r.url) } : {}),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Cursos",
          itemListElement: CURSOS_PUBLICADOS.map((c) => ({ "@type": "Course", name: c.titulo, description: c.resumo, provider: ORG })),
        },
      },
      ...proximas.map((t) => ({
        "@type": "EducationEvent",
        name: `${tituloDe(t)} · ${t.city}`,
        description: CURSOS.find((c) => c.id === t.courseId)?.resumo,
        startDate: diaDaTurma(t.startDate),
        endDate: diaDaTurma(t.endDate) ?? diaDaTurma(t.startDate),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: `${t.city} / ${t.state}`, address: { "@type": "PostalAddress", addressLocality: t.city, addressRegion: t.state, addressCountry: "BR" } },
        organizer: ORG,
        url: `${SITE_URL}${urlTurma(t)}`,
      })),
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(json)} />;
}

export default function GetespPage() {
  const { proximas } = classificar(TURMAS);
  return (
    <>
      <DadosEstruturados proximas={proximas} />
      <Inicio proximas={proximas} />
    </>
  );
}
