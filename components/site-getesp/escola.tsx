import { MIDIAS } from "./dados";
import { Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

const TEXTO = [
  "Somos uma instituição dedicada ao ensino e treinamento em saúde e prevenção.",
  "Oferecemos capacitações voltadas ao desenvolvimento de conhecimentos e habilidades para a atuação profissional.",
];

/** 03 · A GETESP. Com foto real: composição editorial com revelação por máscara. Sem foto: só o texto. */
export function Escola() {
  const foto = MIDIAS.escola;
  return (
    <section id="sobre" aria-labelledby="sobre-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12 lg:gap-x-8`}>
        <Revela className="lg:col-span-5">
          <Marcador />
          <h2 id="sobre-t" className="ge-t ge-h2 text-[var(--tinta)]">
            A GETESP.
          </h2>
        </Revela>

        <Revela atraso={0.12} className={foto ? "lg:col-span-5 lg:col-start-1 lg:row-start-2" : "lg:col-span-6 lg:col-start-7 lg:pt-12"}>
          <p className="ge-t text-[clamp(1.35rem,1rem+1.1vw,2rem)] !font-semibold !leading-[1.18] !tracking-[-0.02em] text-[var(--tinta)]">{TEXTO[0]}</p>
          <p className="ge-corpo mt-6 max-w-[48ch] text-[var(--tinta-suave)]">{TEXTO[1]}</p>
        </Revela>

        {foto && (
          <div className="ge-foto relative aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--azul-2)] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <div className="ge-foto-interno absolute inset-0">
              <Midia midia={foto} sizes="(min-width: 1024px) 58vw, 100vw" />
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
