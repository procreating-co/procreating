"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Lock } from "lucide-react";
import { Barra, Contador, DISPLAY, FOCO, LINHA, ROTULO, Subtitulo, T, dataCompleta, dois } from "./base";
import {
  DATAS, ENTREGA_PREVISTA, JORNADA, SECOES, STATUS_ETAPA, contarDiagnostico, contarSecao, etapaAtual, porcento, progressoProjeto,
  type Etapas, type JornadaId,
} from "./portal";

const EASE = [0.22, 1, 0.36, 1] as const;
const PULSO = "M0 60 H520 L548 60 L566 26 L590 104 L612 8 L634 84 L650 60 H1200";

/** O batimento da proposta com função: o traço cheio avança com o progresso registrado. */
function PulsoProgresso({ percentual }: { percentual: number }) {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="h-14 w-full sm:h-20" aria-hidden="true">
      <path d={PULSO} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <svg x="0" y="0" width={12 * percentual} height="120" viewBox={`0 0 ${Math.max(12 * percentual, 0.01)} 120`} preserveAspectRatio="none">
        <path d={PULSO} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </svg>
  );
}

const FATOS = [
  { n: "06", rotulo: "Vídeos estratégicos", apoio: "03 Autoridade / 03 Aquisição" },
  { n: "02", rotulo: "Perfis digitais", apoio: "GETESP / Marcelo Gomes" },
  { n: "04h", rotulo: "Captação audiovisual", apoio: "Presencial" },
];

export type Acao = { chamada: string; texto: string; botao?: { texto: string; fazer: () => void } };

/** Primeira página do portal, igual para cliente e equipe: muda a próxima ação e o que cada um pode abrir. */
export function Projeto({
  etapas, respostas, entrega, acao, abrirSecao, abrirEtapa, avisoDiagnostico, acoesDiagnostico, children,
}: {
  etapas: Etapas;
  respostas: Record<string, { texto: string } | undefined>;
  entrega: string;
  acao: Acao;
  abrirSecao: (id: string) => void;
  abrirEtapa: (id: JornadaId) => (() => void) | null;
  avisoDiagnostico?: string | null;
  acoesDiagnostico?: ReactNode;
  children?: ReactNode;
}) {
  const p = progressoProjeto(etapas, respostas);
  const d = contarDiagnostico(respostas);
  const atual = etapaAtual(etapas);
  const [dia, mes, ano] = dataCompleta(entrega).split("/");
  return (
    <>
      <h1 tabIndex={-1} className={`${DISPLAY} text-[clamp(2.6rem,8.2vw,7.6rem)] leading-[0.92] outline-none`}>
        {["Projeto de", "Posicionamento", "Digital."].map((l, k) => (
          <span key={l} className="block overflow-hidden pb-[0.1em]">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.05 + k * 0.1, ease: EASE }}>{l}{" "}</motion.span>
          </span>
        ))}
      </h1>
      <p className={`${DISPLAY} mt-5 text-[clamp(1.25rem,2.3vw,1.9rem)] leading-tight`}>GETESP + Marcelo Gomes</p>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <p className={`max-w-xl text-lg leading-relaxed ${T.medio}`}>
          Da estratégia à execução. Um espaço para construir, acompanhar e transformar o posicionamento digital da GETESP e de Marcelo Gomes.
        </p>
        <section aria-label="Próxima ação" className="border-l-2 border-(--re-fg) pl-5">
          <p className={`${ROTULO} leading-relaxed ${T.fraco}`}>{atual ? `Etapa ${dois(JORNADA.indexOf(atual) + 1)} de 08 · ${atual.titulo}` : "Projeto concluído"}</p>
          <p className={`${DISPLAY} mt-3 text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight`}>{acao.chamada}</p>
          <p className={`mt-2 text-base leading-relaxed ${T.medio}`}>{acao.texto}</p>
          {acao.botao && (
            <button type="button" onClick={acao.botao.fazer} className={`group mt-5 inline-flex min-h-14 items-center gap-4 bg-(--re-fg) px-6 text-left text-base font-medium text-(color:--re-bg) ${FOCO}`}>
              {acao.botao.texto}
              <ArrowRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </button>
          )}
        </section>
      </div>

      <div className="mt-10" role="img" aria-label={`Progresso do projeto: ${p.percentual}%`}>
        <PulsoProgresso percentual={p.percentual} />
      </div>
      <p className={`mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 ${T.medio}`}>
        <span className={`${DISPLAY} text-4xl tabular-nums ${T.forte}`} data-indicador="progresso">{p.percentual}%</span>
        <span className="text-[15px]">
          do projeto: {p.concluidas} de {p.total} etapas concluídas{etapas.diagnostico.status !== "concluida" && `, diagnóstico em ${porcento(d)}%`}
        </span>
      </p>

      <ul className={`mt-12 grid grid-cols-2 border-t xl:grid-cols-4 ${LINHA}`}>
        {[...FATOS, { n: `${dia}.${mes}`, rotulo: "Entrega prevista", apoio: `${dia}/${mes}/${ano}` }].map((f, k) => (
          <li key={f.rotulo} className={`border-b py-6 pr-3 ${LINHA} ${k % 2 ? "border-l pl-4 sm:pl-6" : ""} ${k === 2 ? "xl:border-l xl:pl-6" : ""}`}>
            <p className={`${DISPLAY} text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.9] tabular-nums`}>{f.n}</p>
            <p className="mt-4 text-base font-medium leading-snug">{f.rotulo}</p>
            <p className={`mt-1 text-[15px] leading-snug ${T.fraco}`}>{f.apoio}</p>
          </li>
        ))}
      </ul>

      <section className="mt-16">
        <Subtitulo lado={<Contador c={d} rotulo="respondidas" />}>Diagnóstico</Subtitulo>
        <Barra c={d} className="mt-5" />
        <p className={`mt-4 text-[15px] ${T.medio}`}>
          <span data-indicador="diagnostico">{d.feitos} de {d.total}</span> perguntas respondidas. {porcento(d)}% concluído.
        </p>
        {avisoDiagnostico && <p className={`${DISPLAY} mt-4 max-w-3xl text-[clamp(1.3rem,2.2vw,1.75rem)] leading-snug`}>{avisoDiagnostico}</p>}
        <ol className={`mt-5 grid grid-cols-1 border-t md:grid-cols-2 md:gap-x-10 ${LINHA}`}>
          {SECOES.map((s, k) => {
            const c = contarSecao(respostas, s);
            return (
              <li key={s.id} className={`border-b ${LINHA}`}>
                <button type="button" onClick={() => abrirSecao(s.id)} className={`group flex min-h-16 w-full items-center gap-4 py-3 text-left ${FOCO}`}>
                  <span className={`${DISPLAY} w-8 shrink-0 text-2xl tabular-nums ${T.fraco}`}>{dois(k + 1)}</span>
                  <span className="min-w-0 flex-1 text-base sm:text-lg">{s.titulo}</span>
                  <span className={`shrink-0 text-[15px] tabular-nums ${T.medio}`}>
                    {c.feitos}/{c.total}
                    <span className="sr-only"> respondidas</span>
                  </span>
                  {c.feitos === c.total ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <ArrowRight className="size-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>
        {acoesDiagnostico && <div className="mt-6 flex flex-wrap gap-3">{acoesDiagnostico}</div>}
      </section>

      <section className="mt-20">
        <h2 className={`${DISPLAY} text-[clamp(2rem,4.4vw,3.75rem)] leading-none`}>O que acontece agora.</h2>
        <p className={`mt-4 max-w-2xl text-lg leading-relaxed ${T.medio}`}>Cada etapa aproxima a GETESP de um posicionamento digital mais forte.</p>
        <ol className={`mt-9 border-t ${LINHA}`}>
          {JORNADA.map((j, k) => {
            const e = etapas[j.id];
            const ativa = atual?.id === j.id;
            const feita = e.status === "concluida";
            const abrir = abrirEtapa(j.id);
            return (
              <li key={j.id} data-etapa={j.id} aria-current={ativa ? "step" : undefined} className={`grid grid-cols-[3rem_1fr] gap-x-4 gap-y-3 border-b py-6 sm:grid-cols-[5rem_1fr] md:grid-cols-[5rem_1fr_13rem] md:items-center ${LINHA} ${ativa ? "border-l-4 border-l-(--re-fg) bg-(--re-fg)/5 pl-4 pr-4" : ""}`}>
                <span className={`${DISPLAY} text-[clamp(2rem,4vw,3.4rem)] leading-none tabular-nums ${feita || ativa ? "" : "text-transparent [-webkit-text-stroke:1px_var(--re-fg)]"}`}>{dois(k + 1)}</span>
                <div className="min-w-0">
                  <h3 className={`${DISPLAY} text-[clamp(1.3rem,2.1vw,1.75rem)] leading-tight`}>{j.titulo}</h3>
                  <p className={`mt-1.5 max-w-2xl text-[15px] leading-relaxed sm:text-base ${T.medio}`}>{j.texto}</p>
                </div>
                <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 md:col-start-3 md:flex-col md:items-end">
                  <span className={`${ROTULO} inline-flex items-center gap-2 ${e.status === "bloqueada" ? T.fraco : T.forte}`} data-status={e.status}>
                    {feita ? <Check className="size-3.5" aria-hidden="true" /> : e.status === "bloqueada" ? <Lock className="size-3.5" aria-hidden="true" /> : <span aria-hidden="true" className="size-2 rounded-full bg-(--re-fg)" />}
                    {STATUS_ETAPA[e.status]}
                  </span>
                  {abrir && (
                    <button type="button" onClick={abrir} className={`min-h-11 text-[15px] underline decoration-(--re-fg)/30 underline-offset-4 hover:decoration-(--re-fg) ${FOCO}`}>
                      Abrir<span className="sr-only"> {j.titulo}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-20">
        <Subtitulo>Datas do projeto</Subtitulo>
        <dl className={`mt-6 border-t ${LINHA}`}>
          {[...DATAS, { quando: dataCompleta(entrega), nome: entrega === ENTREGA_PREVISTA ? "Entrega prevista" : "Entrega prevista, conforme alteração registrada" }].map((x) => (
            <div key={x.nome} className={`flex flex-col gap-x-8 gap-y-1 border-b py-4 sm:flex-row sm:items-baseline ${LINHA}`}>
              <dt className={`${DISPLAY} shrink-0 text-2xl tabular-nums sm:w-60`}>{x.quando}</dt>
              <dd className={`text-base ${T.medio}`}>{x.nome}</dd>
            </div>
          ))}
        </dl>
      </section>
      {children}
    </>
  );
}
