"use client";

import { MotionConfig } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { CATEGORIAS, EQUIPE, TURMAS, equipePublicada, type Curso } from "./dados";
import { acaoDaTurma, classificar, diaSP, periodo } from "./cronograma";
import { Rodape } from "./fechamento";
import { Acao, Marca, Marcador, Midia, PX, Revela, WRAP, useRevelar } from "./primitivos";
import "./getesp.css";

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Revela as="div" className="grid gap-4 border-t border-[var(--linha)] py-10 lg:grid-cols-12 lg:gap-x-8">
      <h2 className="ge-t text-[clamp(1.3rem,1.1rem+0.6vw,1.7rem)] text-[var(--tinta)] lg:col-span-4">{titulo}</h2>
      <div className="text-[16.5px] leading-relaxed text-[var(--tinta-suave)] lg:col-span-7 lg:col-start-6">{children}</div>
    </Revela>
  );
}

const Lista = ({ itens }: { itens: string[] }) => (
  <ul className="space-y-2.5">
    {itens.map((i) => (
      <li key={i} className="flex gap-3">
        <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-[var(--vermelho)]" />
        {i}
      </li>
    ))}
  </ul>
);

/**
 * Página individual de curso (`/site/getesp/cursos/[id]`). Só é gerada quando `paginaPronta(curso)`:
 * todos os campos vêm de `curso.detalhes`, documentados pela GETESP. Campos opcionais vazios não aparecem.
 */
export function PaginaCurso({ curso, classeFonte }: { curso: Curso; classeFonte: string }) {
  const d = curso.detalhes!;
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);
  const hoje = diaSP(new Date());
  const turmas = classificar(TURMAS.filter((t) => t.courseId === curso.id), hoje).proximas;
  const geral = acaoDaTurma(turmas[0] ?? null, curso);
  const professores = equipePublicada(EQUIPE.filter((p) => d.professores.includes(p.id)));
  const categoria = CATEGORIAS.find((c) => c.id === curso.categoria)?.nome;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={raiz} className={`ge overflow-x-clip ${classeFonte}`}>
        <header className={`bg-[var(--azul)] text-white ${PX} pb-20 pt-8 lg:pb-28 lg:pt-12`}>
          <div className={WRAP}>
            <a href="/site/getesp" aria-label="Voltar ao site da GETESP">
              <Marca tamanho="pequena" />
            </a>
            <p className="ge-rotulo mt-20 text-white/70">{categoria}</p>
            <h1 className="ge-t ge-h1 mt-5 max-w-[16ch]">{curso.titulo}</h1>
            {d.apresentacao && <p className="ge-corpo mt-7 max-w-[56ch] text-white/85">{d.apresentacao}</p>}
            {geral && (
              <Acao href={geral.href} className="mt-10" evento={["getesp_whatsapp", { local: "pagina-curso", curso: curso.id }]}>
                {geral.rotulo}
              </Acao>
            )}
          </div>
        </header>

        <main className={`bg-white ${PX} py-20 lg:py-28`}>
          <div className={WRAP}>
            {turmas.length > 0 && (
              <Bloco titulo="Próximas turmas">
                <ul className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
                  {turmas.map((t) => {
                    const a = acaoDaTurma(t, curso);
                    return (
                      <li key={t.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                        <span className="font-semibold text-[var(--tinta)]">
                          {periodo(t)} · {t.city}
                        </span>
                        {a && (
                          <a href={a.href} target="_blank" rel="noopener noreferrer" className="ge-ag-cta">
                            {a.rotulo}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Bloco>
            )}
            {d.publico && <Bloco titulo="Para quem é indicado">{d.publico}</Bloco>}
            {d.competencias.length > 0 && (
              <Bloco titulo="Competências desenvolvidas">
                <Lista itens={d.competencias} />
              </Bloco>
            )}
            {d.conteudo.length > 0 && (
              <Bloco titulo="Conteúdo programático">
                <Lista itens={d.conteudo} />
              </Bloco>
            )}
            {d.metodologia && <Bloco titulo="Metodologia">{d.metodologia}</Bloco>}
            {d.cargaHoraria && <Bloco titulo="Carga horária">{d.cargaHoraria}</Bloco>}
            {d.requisitos && <Bloco titulo="Requisitos de participação">{d.requisitos}</Bloco>}
            {d.certificacao && <Bloco titulo="Certificação">{d.certificacao}</Bloco>}
            {professores.length > 0 && (
              <Bloco titulo="Professores">
                <Lista itens={professores.map((p) => `${p.nome}${p.cargo ? `, ${p.cargo}` : ""}`)} />
              </Bloco>
            )}
            {d.midias.length > 0 && (
              <ul className="grid gap-5 border-t border-[var(--linha)] py-10 sm:grid-cols-2">
                {d.midias.map((m) => (
                  <li key={m.src} className="ge-foto relative aspect-[4/3] overflow-hidden bg-[var(--azul-2)]">
                    <div className="ge-foto-interno absolute inset-0">
                      <Midia midia={m} sizes="(min-width: 640px) 50vw, 100vw" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {d.perguntas.length > 0 && (
              <Bloco titulo="Perguntas frequentes">
                <dl className="space-y-6">
                  {d.perguntas.map((p) => (
                    <div key={p.pergunta}>
                      <dt className="font-semibold text-[var(--tinta)]">{p.pergunta}</dt>
                      <dd className="mt-1.5">{p.resposta}</dd>
                    </div>
                  ))}
                </dl>
              </Bloco>
            )}
            <div className="border-t border-[var(--linha)] pt-12">
              <Marcador />
              <p className="ge-t ge-h3 max-w-[22ch] text-[var(--tinta)]">Quer participar de uma turma de {curso.titulo}?</p>
              {geral && (
                <Acao href={geral.href} className="mt-8" evento={["getesp_whatsapp", { local: "pagina-curso-fim", curso: curso.id }]}>
                  {geral.rotulo}
                </Acao>
              )}
            </div>
          </div>
        </main>
        <Rodape nav={[{ href: "/site/getesp#agenda", rotulo: "Próximas turmas" }, { href: "/site/getesp#cursos", rotulo: "Todos os cursos" }]} ano={hoje.slice(0, 4)} />
      </div>
    </MotionConfig>
  );
}
