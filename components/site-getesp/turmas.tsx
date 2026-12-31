"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CURSOS, ROTA, paginaPronta, type Turma } from "./dados";
import { acaoDaTurma, dataLinha, escolher, linkWhatsapp, mensagemCurso, opcoesExplorador, quandoFrase, resultadoExplorador, tituloDe, type Classificacao, type Escolha } from "./cronograma";
import { Seletor } from "./seletor";
import { PX, Revela, Seta, WRAP, rastrear } from "./primitivos";

const ease = [0.22, 1, 0.36, 1] as const;

/** Uma linha: curso · cidade e data · seta. O nome leva à página do curso (se houver); a seta consulta a turma. */
function Linha({ t, anoRef }: { t: Turma; anoRef: string }) {
  const curso = CURSOS.find((c) => c.id === t.courseId)!;
  const acao = acaoDaTurma(t, curso);
  const pagina = paginaPronta(curso) ? `${ROTA}/cursos/${curso.id}` : null;
  const titulo = tituloDe(t);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.18 } }}
      transition={{ duration: 0.55, ease }}
      className="ge-tl group"
    >
      <div className="flex items-center gap-5 py-6 sm:gap-8 sm:py-7">
        <div className="min-w-0 flex-1">
          {pagina ? (
            <a href={pagina} className="ge-tl-titulo ge-t block text-[clamp(1.35rem,1.05rem+1.1vw,2.25rem)] !leading-[1.05] text-[var(--tinta)]">
              {titulo}
            </a>
          ) : (
            <span className="ge-t block text-[clamp(1.35rem,1.05rem+1.1vw,2.25rem)] !leading-[1.05] text-[var(--tinta)]">{titulo}</span>
          )}
          <p className="mt-2 text-[15px] text-[var(--tinta-suave)]">
            {t.city} <span aria-hidden="true">·</span> <span className="ge-num">{dataLinha(t, anoRef)}</span>
          </p>
        </div>
        {acao && (
          <a
            href={acao.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Consultar a turma de ${titulo} em ${t.city}, ${quandoFrase(t) ?? ""}, pelo WhatsApp`}
            onClick={() => {
              rastrear("getesp_class_inquiry_click", { turma: t.id, curso: t.courseId, cidade: t.city ?? "", origem: "explorador" });
              rastrear("getesp_whatsapp_click", { local: "explorador", curso: t.courseId });
            }}
            data-magnetico="0.18"
            className="ge-tl-cta"
          >
            <span className="hidden sm:inline">Consultar</span>
            <Seta />
          </a>
        )}
      </div>
    </motion.li>
  );
}

/**
 * 02 · Encontre sua próxima turma. Único ponto de entrada para cursos e cidades na home.
 * Estado inicial: as 3 próximas turmas, sem exigir escolha. As opções são contextuais (`opcoesExplorador`)
 * e uma combinação sem turma é desfeita de forma previsível (`escolher`).
 */
export function Turmas({ classificacao }: { classificacao: Classificacao }) {
  const proximas = classificacao.proximas;
  const [e, setE] = useState<Escolha>({ cidade: null, curso: null });
  const [todas, setTodas] = useState(false);
  const opcoes = useMemo(() => opcoesExplorador(proximas, e), [proximas, e]);
  const base = useMemo(() => resultadoExplorador(proximas, e), [proximas, e]);
  const turmas = todas && !e.cidade && !e.curso ? proximas : base.turmas;
  const anoRef = proximas[0]?.startDate?.slice(0, 4) ?? "";
  const escolhido = e.curso ? CURSOS.find((c) => c.id === e.curso) : null;

  const mudar = (m: Partial<Escolha>) => {
    setE((x) => escolher(proximas, x, m));
    const [k, v] = Object.entries(m)[0];
    rastrear("getesp_schedule_filter", { tipo: k, valor: v ?? "todos" });
  };

  const status = !e.cidade && !e.curso ? (todas ? `${proximas.length} turmas programadas` : "Próximas turmas") : base.total === 1 ? "1 turma" : `${base.total} turmas`;

  return (
    <section id="turmas" aria-labelledby="turmas-t" className={`bg-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:gap-x-8`}>
        <Revela as="header" className="lg:col-span-4">
          <p className="ge-rotulo text-[var(--tinta-suave)]">Agenda {anoRef}</p>
          <h2 id="turmas-t" className="ge-t ge-h2 mt-5 text-[var(--tinta)]">
            Encontre sua próxima turma.
          </h2>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <Seletor
              rotulo="Onde você quer estudar?"
              valor={e.cidade}
              mudar={(v) => mudar({ cidade: v })}
              opcoes={[{ valor: null, rotulo: "Todas as cidades" }, ...opcoes.cidades.map((c) => ({ valor: c, rotulo: c }))]}
            />
            <Seletor
              rotulo="Qual curso procura?"
              valor={e.curso}
              mudar={(v) => mudar({ curso: v })}
              opcoes={[
                { valor: null, rotulo: "Todos os cursos" },
                ...opcoes.cursos.map(({ curso, turmas: n }) => ({
                  valor: curso.id,
                  rotulo: curso.titulo,
                  detalhe: n ? undefined : e.cidade ? "sem turma nesta cidade" : "sem data programada",
                  apagada: n === 0,
                })),
              ]}
            />
          </div>
          <a href={`${ROTA}/cursos`} className="ge-link mt-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[var(--tinta)]">
            Explorar todos os cursos <Seta />
          </a>
        </Revela>

        <div className="lg:col-span-7 lg:col-start-6">
          <p aria-live="polite" className="ge-rotulo flex items-center justify-between text-[var(--tinta-suave)]">
            <span>{status}</span>
            {(e.cidade || e.curso) && (
              <button type="button" onClick={() => setE({ cidade: null, curso: null })} className="ge-link normal-case tracking-normal text-[14px] font-semibold text-[var(--tinta)]">
                Limpar
              </button>
            )}
          </p>
          <LayoutGroup>
            <motion.ol layout className="mt-4 border-t border-[var(--tinta)]">
              <AnimatePresence mode="popLayout" initial={false}>
                {turmas.map((t) => (
                  <Linha key={t.id} t={t} anoRef={anoRef} />
                ))}
              </AnimatePresence>
            </motion.ol>
          </LayoutGroup>

          {turmas.length === 0 && escolhido && (
            <div className="border-b border-[var(--linha)] py-8">
              <p className="ge-t text-[clamp(1.3rem,1.1rem+0.8vw,1.8rem)] !leading-[1.15] text-[var(--tinta)]">{escolhido.titulo} ainda não tem data programada.</p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px] font-semibold">
                {linkWhatsapp(mensagemCurso(escolhido.titulo)) && (
                  <a href={linkWhatsapp(`Olá! Gostaria de saber quando haverá a próxima turma de ${escolhido.titulo}.`)!} target="_blank" rel="noopener noreferrer" className="ge-link inline-flex items-center gap-2 text-[var(--vermelho)]" onClick={() => rastrear("getesp_whatsapp_click", { local: "explorador-vazio", curso: escolhido.id })}>
                    Avise-me da próxima turma <Seta />
                  </a>
                )}
                {paginaPronta(escolhido) && (
                  <a href={`${ROTA}/cursos/${escolhido.id}`} className="ge-link inline-flex items-center gap-2 text-[var(--tinta)]">
                    Conhecer o curso <Seta />
                  </a>
                )}
              </div>
            </div>
          )}

          {!e.cidade && !e.curso && proximas.length > 3 && (
            <button type="button" onClick={() => setTodas(!todas)} aria-expanded={todas} className="ge-link mt-8 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[var(--tinta)]">
              {todas ? "Mostrar só as próximas" : `Ver todas as ${proximas.length} turmas`}
              <Seta direcao="baixo" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
