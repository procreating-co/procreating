import Image from "next/image";
import { INSTITUICAO, MIDIAS } from "./dados";
import { Capitulo, Linhas, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * A escola: uma frase, a fotografia real (ou o brasão) e nada além do que está documentado.
 * Os números já aparecem no hero; aqui não se repetem.
 */
export function Escola({ numero }: { numero: string }) {
  const b = INSTITUICAO.brasao;
  return (
    <section id="escola" aria-labelledby="escola-t" className={`ge-claro bg-[var(--papel)] text-[var(--azul)] ${PX} py-24 lg:py-32`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10`}>
        <div className="lg:col-span-6">
          <Capitulo n={numero} claro>
            A escola
          </Capitulo>
          <Linhas id="escola-t" className="ge-titulo ge-h2 mt-7" linhas={["Desde 2008,", <span key="s" className="ge-serif">ensino com prática.</span>]} />
          <Revela atraso={0.1}>
            <p className="mt-8 max-w-[44ch] text-[clamp(1.1rem,1.5vw,1.3rem)] leading-relaxed text-[var(--tinta-suave)]">
              A {INSTITUICAO.sigla} oferece capacitações em saúde e prevenção voltadas à prática profissional, com estrutura de equipamentos e simuladores.
            </p>
          </Revela>
        </div>

        <Revela className="lg:col-span-5 lg:col-start-8" atraso={0.15}>
          <figure className="m-0">
            <div className="ge-quadro relative aspect-[4/5] rounded-[4px]">
              {MIDIAS.escola ? (
                <Midia midia={MIDIAS.escola} sizes="(min-width:1024px) 40vw, 100vw" />
              ) : (
                <div className="absolute inset-0 bg-[var(--azul)] text-white">
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_30%,#000080_0%,transparent_70%)]" />
                  <div aria-hidden="true" className="absolute inset-6 border border-[var(--ouro)]/35" />
                  {b ? (
                    <Image src={b.src} alt={b.alt} fill sizes="360px" className="object-contain p-[22%]" />
                  ) : (
                    <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between p-10">
                      <span className="ge-rotulo max-w-[24ch] leading-relaxed text-[var(--gelo)]">{INSTITUICAO.nome}</span>
                      <span className="ge-titulo text-[clamp(3.5rem,8vw,6.5rem)] leading-[0.85]">{INSTITUICAO.sigla}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            {MIDIAS.escola?.legenda && <figcaption className="ge-rotulo mt-3 text-[var(--tinta-suave)]">{MIDIAS.escola.legenda}</figcaption>}
          </figure>
        </Revela>
      </div>
    </section>
  );
}
