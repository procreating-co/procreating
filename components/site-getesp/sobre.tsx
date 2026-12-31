"use client";

import { MIDIAS } from "./dados";
import { Linhas, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * 04 · A GETESP e Marcelo. Instituição e fundador numa só leitura: retrato (quando houver foto real
 * autorizada) ou o nome em grande formato, e um texto breve. Papéis conforme o diagnóstico (5.1):
 * fundador, enfermeiro, instrutor e gestor. Nada além disso é afirmado.
 */
export function Sobre() {
  const foto = MIDIAS.marcelo;
  return (
    <section id="sobre" aria-labelledby="sobre-t" className={`bg-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:gap-x-8`}>
        <div className="lg:col-span-5">
          {foto ? (
            <div className="ge-foto relative aspect-[4/5] overflow-hidden bg-[var(--papel)]">
              <div className="ge-foto-interno absolute inset-0">
                <Midia midia={foto} sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover object-[50%_25%]" />
              </div>
            </div>
          ) : (
            <Revela>
              <p aria-hidden="true" className="ge-t text-[clamp(3.4rem,1.6rem+6vw,7.5rem)] !leading-[0.86] !tracking-[-0.05em] text-[var(--tinta)]">
                Marcelo
                <br />
                <span className="text-[var(--tinta)]/25">Dell&apos;Aglio</span>
                <br />
                Gomes
              </p>
            </Revela>
          )}
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:self-end">
          <p className="ge-rotulo text-[var(--tinta-suave)]">A GETESP</p>
          <Linhas id="sobre-t" className="ge-t ge-h2 mt-5 text-[var(--tinta)]" linhas={["Quem ensina também", "conhece a prática."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-8 max-w-[48ch] text-[var(--tinta-suave)]">
              Fundada por Marcelo Dell&apos;Aglio Gomes, enfermeiro, instrutor e gestor na área da saúde, a GETESP forma estudantes e profissionais com conteúdo técnico, prática e
              professores com experiência assistencial.
            </p>
          </Revela>
        </div>
      </div>
    </section>
  );
}
