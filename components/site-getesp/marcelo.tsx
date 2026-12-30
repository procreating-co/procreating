"use client";

import { MIDIAS } from "./dados";
import { Linhas, Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * Papéis declarados pelo próprio Marcelo no diagnóstico estratégico (5.1, 2026-12-30):
 * "fundador, enfermeiro, instrutor e gestor com experiência na área da saúde".
 * Nenhuma titulação, registro profissional, ano ou instituição além disso.
 */
const PAPEIS = ["Fundador", "Enfermeiro", "Instrutor", "Gestor"];
const NOME = ["Marcelo", "Dell'Aglio Gomes"];

/**
 * 06 · Marcelo Gomes. Bloco editorial de autoridade, sem arrogância: nome grande, papéis e uma apresentação
 * curta. Com `MIDIAS.marcelo` (foto profissional real), o retrato entra por máscara à esquerda; sem ela, a
 * composição é tipográfica. A equipe de professores vem logo abaixo (`Equipe`), só com perfis validados.
 */
export function Marcelo() {
  const foto = MIDIAS.marcelo;
  return (
    <section id="marcelo" aria-labelledby="marcelo-t" className={`relative overflow-hidden bg-[var(--azul-3)] text-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={WRAP}>
        <div className="max-w-[880px]">
          <Marcador />
          <p className="ge-rotulo mb-5 text-white/60">Quem ensina na GETESP</p>
          <Linhas id="marcelo-t" className="ge-t ge-h2" linhas={["Experiência compartilhada.", "Conhecimento aplicado."]} />
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-x-8">
          {foto && (
            <div className="lg:col-span-5">
              <div className="ge-foto relative aspect-[4/5] overflow-hidden bg-[var(--azul-2)]">
                <div className="ge-foto-interno absolute inset-0">
                  <Midia midia={foto} sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[50%_25%]" />
                </div>
              </div>
            </div>
          )}

          <div className={foto ? "lg:col-span-6 lg:col-start-7 lg:self-end" : "lg:col-span-12"}>
            <Revela>
              <h3 className="ge-t text-[clamp(2.6rem,1.2rem+5.4vw,7.2rem)] !leading-[0.9] !tracking-[-0.04em]">
                {NOME.map((n, i) => (
                  <span key={n} className={`block ${i === 1 ? "text-white/45" : ""}`}>
                    {n}
                  </span>
                ))}
              </h3>
            </Revela>

            <div className={`mt-12 grid gap-10 ${foto ? "" : "lg:grid-cols-12 lg:gap-x-8"}`}>
              <Revela atraso={0.1} className={foto ? "" : "lg:col-span-5"}>
                <ul aria-label="Atuação" className="flex flex-wrap border-t border-white/15">
                  {PAPEIS.map((p, i) => (
                    <li key={p} className="flex w-1/2 items-center gap-3 border-b border-white/15 py-4 text-[16px] font-semibold sm:w-1/4 lg:w-1/2">
                      <span className="ge-num text-[12px] font-semibold text-[var(--ouro)]">{String(i + 1).padStart(2, "0")}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </Revela>
              <Revela atraso={0.18} className={foto ? "" : "lg:col-span-6 lg:col-start-7"}>
                <p className="ge-t text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] !font-semibold !leading-[1.3] !tracking-[-0.012em]">
                  Fundador da GETESP, Marcelo reúne a experiência de enfermeiro, instrutor e gestor na área da saúde.
                </p>
                <p className="ge-corpo mt-6 max-w-[52ch] text-white/70">
                  Em sala, o compromisso é compartilhar conhecimento de forma clara, didática e aplicável à realidade profissional, ao lado de uma equipe de professores com experiência assistencial.
                </p>
              </Revela>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
