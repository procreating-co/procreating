import { INDICADORES, MIDIAS } from "./dados";
import { Linhas, Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/** Compromissos ditos pelo próprio Marcelo no diagnóstico (2.4), sem números nem datas. */
const PILARES = [
  { nome: "Qualidade do ensino", texto: "Professores qualificados, com experiência prática, e conteúdos atualizados constantemente." },
  { nome: "Ética profissional", texto: "O resultado financeiro não vem antes da qualidade: quem estuda aqui vai cuidar de vidas." },
  { nome: "Atendimento humanizado", texto: "Respeito ao ritmo de cada aluno e um ambiente seguro para aprender, perguntar e praticar." },
];

/**
 * 05 · História e posicionamento. Sem ano de fundação (2008 × 2010 em aberto) e sem estatística: o bloco
 * apresenta o momento da instituição e seus compromissos. A foto/vídeo histórico entra em `MIDIAS.escola`.
 */
export function Escola() {
  const foto = MIDIAS.escola;
  return (
    <section id="sobre" aria-labelledby="sobre-t" className={`bg-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={WRAP}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <Marcador />
            <p className="ge-rotulo mb-5 text-[var(--tinta-suave)]">A GETESP</p>
            <Linhas
              id="sobre-t"
              className="ge-t text-[clamp(2.3rem,1.2rem+3.9vw,4.9rem)] !leading-[0.96] text-[var(--tinta)]"
              linhas={["Experiência na saúde.", "Compromisso com quem aprende."]}
            />
          </div>
          <Revela atraso={0.15} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="ge-t text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] !font-semibold !leading-[1.25] !tracking-[-0.015em] text-[var(--tinta)]">
              A GETESP forma estudantes e profissionais da saúde com conteúdo técnico, prática intensiva e professores com experiência assistencial.
            </p>
            <p className="ge-corpo mt-6 text-[var(--tinta-suave)]">
              Hoje vive um momento de maturidade: consolida sua gestão e sua estrutura sem abrir mão do que a define, o compromisso com o aprendizado de cada aluno.
            </p>
          </Revela>
        </div>

        {foto && (
          <div className="ge-foto relative mt-16 aspect-[16/9] overflow-hidden rounded-[2px] bg-[var(--azul-2)] lg:mt-24">
            <div className="ge-foto-interno absolute inset-0">
              <Midia midia={foto} sizes="(min-width: 1024px) 90vw, 100vw" />
            </div>
          </div>
        )}

        <ol className="mt-16 grid border-t border-[var(--azul)] lg:mt-24 lg:grid-cols-3">
          {PILARES.map((p, i) => (
            <Revela as="li" key={p.nome} atraso={i * 0.08} className="border-b border-[var(--linha)] py-8 lg:border-b-0 lg:border-r lg:px-8 lg:py-10 lg:first:pl-0 lg:last:border-r-0">
              <span className="ge-num text-[13px] font-semibold text-[var(--vermelho)]">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="ge-t mt-4 text-[clamp(1.3rem,1.1rem+0.6vw,1.65rem)] !tracking-[-0.018em] text-[var(--tinta)]">{p.nome}</h3>
              <p className="mt-3 max-w-[36ch] text-[15.5px] leading-relaxed text-[var(--tinta-suave)]">{p.texto}</p>
            </Revela>
          ))}
        </ol>

        {INDICADORES.length > 0 && (
          <dl className="mt-20 grid grid-cols-2 border-t border-[var(--linha)] lg:grid-cols-4">
            {INDICADORES.map((n, i) => (
              <Revela key={n.rotulo} atraso={i * 0.08} className="border-b border-[var(--linha)] py-8 pr-6 lg:border-b-0">
                <dt className="sr-only">{n.rotulo}</dt>
                <dd className="ge-t ge-num text-[clamp(2.6rem,1.6rem+3vw,4.6rem)] text-[var(--azul)]">{n.valor}</dd>
                <dd className="mt-2 text-[15px] text-[var(--tinta-suave)]">{n.rotulo}</dd>
              </Revela>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
