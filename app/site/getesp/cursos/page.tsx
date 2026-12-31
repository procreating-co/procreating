import Link from "next/link";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { CATEGORIAS, CURSOS_PUBLICADOS, TURMAS } from "@/components/site-getesp/dados";
import { classificar, dataLinha, proximaDoCurso, urlCurso } from "@/components/site-getesp/cronograma";
import { Faq, perguntasFrequentes } from "@/components/site-getesp/faq";
import { Gesto } from "@/components/site-getesp/gesto";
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
      <p className="ge-corpo mt-5 max-w-[48ch] ge-suave">Seis cursos presenciais. Cada um começa por um gesto, treinado com prática orientada.</p>
      {CATEGORIAS.map((cat) => {
        const cursos = CURSOS_PUBLICADOS.filter((c) => c.categoria === cat.id);
        if (!cursos.length) return null;
        return (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mt-14">
            <h2 id={`cat-${cat.id}`} className="border-b-2 border-[var(--noite)] pb-3 text-[15px] font-semibold">
              {cat.nome}
            </h2>
            <ul>
              {cursos.map((c) => {
                const t = proximaDoCurso(c.id, proximas);
                return (
                  <li key={c.id} className="border-b border-[var(--linha)]">
                    <Link href={urlCurso(c)} className="group grid grid-cols-[72px_1fr] items-center gap-x-6 gap-y-1 py-6 md:grid-cols-[96px_12rem_1fr_auto]">
                      <Gesto curso={c} className="row-span-2 w-[72px] md:row-span-1 md:w-[96px]" />
                      <span className="ge-t ge-largo hidden text-[1.6rem] text-[#2b4fb8] md:block">{c.verbo}</span>
                      <span className="text-[19px] font-bold leading-tight group-hover:underline">{c.titulo}</span>
                      <span className="text-[14.5px] ge-suave md:text-right">
                        {t ? (
                          <>
                            Próxima: {t.city}, <span className="ge-estreito font-bold text-[var(--noite)]">{dataLinha(t)}</span>
                          </>
                        ) : (
                          "Sem turma programada"
                        )}
                      </span>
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
