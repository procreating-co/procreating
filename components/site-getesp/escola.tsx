import { INDICADORES, MIDIAS } from "./dados";
import { Linhas, Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * 03 · A GETESP. Grande bloco institucional: título revelado por linhas e texto em coluna deslocada.
 * Com foto real, a fotografia entra por máscara; com indicadores CONFIRMADOS, uma faixa de números grandes.
 * Sem eles, nada de estatística artificial: só o texto.
 */
export function Escola() {
  const foto = MIDIAS.escola;
  return (
    <section id="sobre" aria-labelledby="sobre-t" className={`bg-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={WRAP}>
        <Marcador />
        <p className="ge-rotulo mb-5 text-[var(--tinta-suave)]">Quem somos</p>
        <Linhas
          id="sobre-t"
          className="ge-t text-[clamp(2.4rem,1.2rem+4.4vw,5.4rem)] !leading-[0.95] text-[var(--tinta)]"
          linhas={["Conheça a GETESP."]}
        />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-x-8">
          {foto && (
            <div className="ge-foto relative aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--azul-2)] lg:col-span-7">
              <div className="ge-foto-interno absolute inset-0">
                <Midia midia={foto} sizes="(min-width: 1024px) 58vw, 100vw" />
              </div>
            </div>
          )}
          <Revela atraso={0.15} className={foto ? "lg:col-span-4 lg:col-start-9 lg:self-end" : "lg:col-span-6 lg:col-start-6"}>
            <p className="ge-t text-[clamp(1.3rem,1rem+0.9vw,1.85rem)] !font-semibold !leading-[1.2] !tracking-[-0.018em] text-[var(--tinta)]">
              A GETESP é uma instituição dedicada ao ensino e treinamento em saúde e prevenção.
            </p>
            <p className="ge-corpo mt-6 max-w-[46ch] text-[var(--tinta-suave)]">
              Oferece capacitações voltadas ao desenvolvimento de conhecimentos e habilidades para estudantes e profissionais da área.
            </p>
          </Revela>
        </div>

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
