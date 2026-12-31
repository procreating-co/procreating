import Link from "next/link";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { CATEGORIAS, CURSOS_PUBLICADOS, TURMAS } from "@/components/site-getesp/dados";
import { classificar, dataLista, proximaDoCurso, urlCurso } from "@/components/site-getesp/cronograma";
import { Faq, perguntasFrequentes } from "@/components/site-getesp/faq";
import { ldJson, meta } from "@/components/site-getesp/seo";

export const revalidate = 3600;

export const metadata = meta({
  titulo: "Cursos | GETESP",
  descricao: "Os seis cursos presenciais da GETESP em saúde: APH e Suporte Básico de Vida, Emergências Clínicas, Neonatal e Pediátrica, Punção e Coleta Venosa, Sala de Vacinas e Primeiros Socorros Pediátricos.",
  caminho: "/cursos",
});

export default function CursosPage() {
  const { proximas } = classificar(TURMAS);
  const faqJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: perguntasFrequentes()
      .filter((p) => typeof p.resposta === "string")
      .map((p) => ({ "@type": "Question", name: p.pergunta, acceptedAnswer: { "@type": "Answer", text: p.resposta } })),
  };
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(faqJson)} />
      <h1 className="ge-t ge-h1">Cursos</h1>
      <p className="ge-corpo mt-5 max-w-[48ch] ge-suave">Seis cursos presenciais, com teoria e prática orientada.</p>
      {CATEGORIAS.map((cat) => {
        const cursos = CURSOS_PUBLICADOS.filter((c) => c.categoria === cat.id);
        if (!cursos.length) return null;
        return (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mt-14">
            <h2 id={`cat-${cat.id}`} className="ge-rotulo border-b border-[var(--tinta)] pb-3 ge-suave">
              {cat.nome}
            </h2>
            <ul>
              {cursos.map((c) => {
                const t = proximaDoCurso(c.id, proximas);
                return (
                  <li key={c.id} className="border-b border-[var(--linha)]">
                    <Link href={urlCurso(c)} className="group grid items-center gap-x-6 gap-y-1 py-7 md:grid-cols-[1fr_auto_auto]">
                      <span className="text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] font-bold leading-tight tracking-[-0.015em]">{c.titulo}</span>
                      <span className="text-[14.5px] ge-suave md:text-right">
                        {t ? (
                          <>
                            Próxima: {t.city}, <span className="ge-estreito font-bold text-[var(--tinta)]">{dataLista(t)}</span>
                          </>
                        ) : (
                          "Sem turma programada"
                        )}
                      </span>
                      <span aria-hidden="true" className="ge-seta hidden text-[22px] md:inline-block">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <div className="mt-24">
        <Faq />
      </div>
    </div>
  );
}
