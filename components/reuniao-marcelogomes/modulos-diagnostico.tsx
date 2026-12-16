"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import {
  APROFUNDAR_PRODUTOS, BENCHMARKS, BLOCOS, CHECKLISTS, HIPOTESES, MODULOS, PERGUNTAS, RAMOS, TOTAL_REFERENCIAS,
  type ChecklistId, type GrupoPerguntas, type ModuloId, type Pergunta,
} from "./conteudo";
import { chaveBloco, chaveCheck, chavePergunta, contarBlocos, contarChecklist, contarModulo, contarPerguntas, indicadores, textoDe } from "./estado";
import { Barra, Botao, Campo, Contador, DISPLAY, FOCO, LINHA, Marcador, Quadro, ROTULO, Subtitulo, T, dataCompleta, dois, useReuniao } from "./controles";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Checklist({ id, titulo, rotulo = "concluídos" }: { id: ChecklistId; titulo: string; rotulo?: string }) {
  const { estado } = useReuniao();
  const c = contarChecklist(estado, id);
  return (
    <section>
      <Subtitulo lado={<Contador c={c} rotulo={rotulo} />}>{titulo}</Subtitulo>
      <Barra c={c} className="mt-5" />
      <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
        {CHECKLISTS[id].map((i) => (
          <li key={i.id} className={`border-b ${LINHA}`}>
            <Marcador chave={chaveCheck(id, i.id)} className="h-full">{i.texto}</Marcador>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── 00 · Visão geral ─────────────────────────────────────────────────────────────────────────────

const PULSO = "M0 60 H520 L548 60 L566 26 L590 104 L612 8 L634 84 L650 60 H1200";

/** O batimento da proposta, agora com função: o traço branco avança com a execução real. */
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
  { n: "06", rotulo: "Vídeos", apoio: "03 Autoridade / 03 Aquisição" },
  { n: "02", rotulo: "Perfis", apoio: "GETESP / Marcelo Gomes" },
  { n: "04", rotulo: "Horas", apoio: "Captação audiovisual" },
];

export function VisaoGeral() {
  const { estado, irPara } = useReuniao();
  const i = indicadores(estado);
  const [dia, mes, ano] = dataCompleta(i.entrega).split("/");
  const linhas: [string, string, ModuloId][] = [
    ["Perguntas discutidas", `${i.perguntas.feitos} / ${i.perguntas.total}`, "posicionamento"],
    ["Decisões finais concluídas", `${i.final.feitos} / ${i.final.total}`, "checklist"],
    ["Vídeos aprovados", `${i.videos.feitos} / ${i.videos.total}`, "videos"],
    ["Etapas do cronograma", `${i.etapas.feitos} / ${i.etapas.total}`, "cronograma"],
    ["Captação", i.captacao, "captacao"],
    ["Entrega", dataCompleta(i.entrega), "cronograma"],
  ];
  return (
    <>
      <h1 tabIndex={-1} className={`${DISPLAY} text-[clamp(2.6rem,8.2vw,7.6rem)] leading-[0.92] outline-none`}>
        {["Projeto de", "Posicionamento", "Digital."].map((l, k) => (
          <span key={l} className="block overflow-hidden pb-[0.1em]">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.05 + k * 0.1, ease: EASE }}>{l}{" "}</motion.span>
          </span>
        ))}
      </h1>
      <p className={`${DISPLAY} mt-6 text-[clamp(1.25rem,2.3vw,1.9rem)] leading-tight`}>
        <span className={T.fraco}>Reunião estratégica —</span> GETESP + Marcelo Gomes
      </p>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
        <p className={`max-w-xl text-lg leading-relaxed lg:col-span-7 ${T.medio}`}>
          Um encontro para transformar conhecimento, mercado e posicionamento em uma estratégia de comunicação que gere autoridade, reconhecimento e oportunidades de negócio.
        </p>
        <div className="lg:col-span-5 lg:justify-self-end">
          <button type="button" onClick={() => irPara("conducao")} className={`group inline-flex min-h-14 items-center gap-4 bg-(--re-fg) px-6 text-base font-medium text-(color:--re-bg) ${FOCO}`}>
            Iniciar reunião estratégica
            <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-10" role="img" aria-label={`Execução do projeto: ${i.percentual}%`}>
        <PulsoProgresso percentual={i.percentual} />
      </div>
      <p className={`mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 ${T.medio}`}>
        <span className={`${DISPLAY} text-4xl tabular-nums ${T.forte}`}>{i.percentual}%</span>
        <span className="text-[15px]">da execução: {i.geral.feitos} de {i.geral.total} itens concluídos</span>
      </p>

      <ul className={`mt-12 grid grid-cols-2 border-t xl:grid-cols-4 ${LINHA}`}>
        {[...FATOS, { n: `${dia}.${mes}`, rotulo: ano, apoio: "Entrega prevista" }].map((f, k) => (
          <li key={f.apoio} className={`border-b py-6 pr-3 ${LINHA} ${k % 2 ? "border-l pl-4 sm:pl-6" : ""} ${k === 2 ? "xl:border-l xl:pl-6" : ""}`}>
            <p className={`${DISPLAY} text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.9] tabular-nums`}>{f.n}</p>
            <p className={`${ROTULO} mt-4`}>{f.rotulo}</p>
            <p className={`mt-1 text-[15px] leading-snug ${T.fraco}`}>{f.apoio}</p>
          </li>
        ))}
      </ul>

      <section className="mt-14">
        <Subtitulo>Acompanhamento</Subtitulo>
        <ul className={`mt-5 grid grid-cols-1 border-t md:grid-cols-2 md:gap-x-10 ${LINHA}`}>
          {linhas.map(([nome, valor, m]) => (
            <li key={nome} className={`border-b ${LINHA}`}>
              <button type="button" onClick={() => irPara(m)} className={`group flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left ${FOCO}`}>
                <span className={`text-[15px] sm:text-base ${T.medio}`}>{nome}</span>
                <span className="flex items-center gap-3">
                  <span className={`${DISPLAY} whitespace-nowrap text-2xl tabular-nums`} data-indicador={nome}>{valor}</span>
                  <ArrowUpRight className="size-4 opacity-50 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// ── 01 · Condução ────────────────────────────────────────────────────────────────────────────────

export function Conducao() {
  const { estado, irPara } = useReuniao();
  const c = contarBlocos(estado);
  const atual = BLOCOS.findIndex((b) => estado[chaveBloco(b.id)] !== true);
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <p className={`${DISPLAY} text-2xl`}>110 minutos, sete blocos.</p>
        <Contador c={c} rotulo="blocos" />
      </div>
      {/* régua proporcional à duração de cada bloco */}
      <div className="mt-6 flex gap-1" aria-hidden="true">
        {BLOCOS.map((b, k) => {
          const [de, ate] = b.tempo.split("–").map(Number);
          const feito = estado[chaveBloco(b.id)] === true;
          return <span key={b.id} style={{ flexGrow: ate - de }} className={`h-2 basis-0 border border-(--re-fg) transition-colors ${feito ? "bg-(--re-fg)" : k === atual ? "bg-(--re-fg)/30" : "opacity-40"}`} />;
        })}
      </div>
      <ol className={`mt-8 border-t ${LINHA}`}>
        {BLOCOS.map((b, k) => {
          const feito = estado[chaveBloco(b.id)] === true;
          const agora = k === atual;
          return (
            <li key={b.id} aria-current={agora ? "step" : undefined} className={`grid grid-cols-1 gap-x-8 gap-y-3 border-b py-5 md:grid-cols-[9.5rem_1fr_auto] md:items-center ${LINHA} ${agora ? "border-l-4 border-l-(--re-fg) bg-(--re-fg)/5 pl-4 pr-4 sm:pl-6" : ""}`}>
              <p className={`${DISPLAY} text-3xl leading-none tabular-nums ${feito ? T.fraco : ""}`}>
                {b.tempo} <span className={`${ROTULO} ${T.fraco}`}>min</span>
              </p>
              <div className="min-w-0">
                <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium">
                  {b.nome}
                  {agora && <span className={`${ROTULO} bg-(--re-fg) px-2 py-1 text-[10px] text-(color:--re-bg)`}>Etapa atual</span>}
                </h3>
                <p className={`mt-1 text-[15px] leading-relaxed sm:text-base ${T.medio}`}>{b.texto}</p>
                <p className="mt-2 flex flex-wrap gap-x-5">
                  {b.modulos.map((m) => (
                    <button key={m} type="button" onClick={() => irPara(m)} className={`inline-flex min-h-9 items-center gap-1.5 text-[14px] underline decoration-(--re-fg)/30 underline-offset-4 hover:decoration-(--re-fg) ${T.medio} ${FOCO}`}>
                      {MODULOS.find((x) => x.id === m)!.titulo}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </p>
              </div>
              <Marcador chave={chaveBloco(b.id)}>
                Concluído<span className="sr-only">: {b.nome}</span>
              </Marcador>
            </li>
          );
        })}
      </ol>
      {atual === -1 && <p className={`mt-6 text-lg ${T.medio}`}>Todos os blocos foram concluídos. Feche a reunião pelo checklist final.</p>}
      <p className={`mt-8 text-sm leading-relaxed ${T.fraco}`}>Reunião gravada e transcrita com Plaud, mediante autorização dos participantes.</p>
    </>
  );
}

// ── 02 a 05 · Perguntas ──────────────────────────────────────────────────────────────────────────

function ItemPergunta({ grupo, p, aberta, alternar }: { grupo: GrupoPerguntas; p: Pergunta; aberta: boolean; alternar: () => void }) {
  const { estado, definir } = useReuniao();
  const id = useId();
  const chave = chavePergunta(grupo, p.id);
  const situacao = estado[chave];
  const botao = (valor: "discutida" | "pendente", nome: string) => {
    const ativo = situacao === valor;
    return (
      <label className="group flex min-h-11 cursor-pointer items-center gap-2.5 pr-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--re-fg)">
        <input type="checkbox" className="sr-only" checked={ativo} onChange={() => definir({ [chave]: ativo ? null : valor })} data-chave={`${chave}:${valor}`} />
        {valor === "discutida" ? (
          <Quadro marcado={ativo} />
        ) : (
          <span aria-hidden="true" className={`flex size-7 items-center justify-center rounded-full border border-dashed transition-colors ${ativo ? "border-(--re-fg)" : "border-(color:--re-fg)/45 group-hover:border-(--re-fg)"}`}>
            <span className={`size-3 rounded-full ${ativo ? "bg-(--re-fg)" : ""}`} />
          </span>
        )}
        <span className={`text-[15px] ${ativo ? T.forte : T.medio}`}>{nome}<span className="sr-only">: pergunta {p.id}</span></span>
      </label>
    );
  };
  return (
    <li className={`border-b ${LINHA} ${aberta ? "bg-(--re-fg)/[0.04]" : ""}`}>
      <div className="px-1 py-5 sm:px-4 sm:py-6">
        <h3>
          <button type="button" onClick={alternar} aria-expanded={aberta} aria-controls={`${id}-painel`} className={`group flex w-full items-start gap-4 text-left sm:gap-6 ${FOCO}`}>
            <span className={`${DISPLAY} w-12 shrink-0 text-[clamp(2rem,4vw,3.4rem)] sm:w-20 leading-[0.95] ${situacao === "discutida" || aberta ? "" : "text-transparent [-webkit-text-stroke:1px_var(--re-fg)]"}`}>{p.id}</span>
            <span className={`${DISPLAY} min-w-0 flex-1 text-[clamp(1.2rem,2.1vw,1.75rem)] leading-[1.18] ${situacao === "discutida" && !aberta ? T.fraco : ""}`}>{p.texto}</span>
            <span aria-hidden="true" className={`mt-1 hidden size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:flex ${aberta ? "rotate-45 border-(--re-fg) bg-(--re-fg) text-(color:--re-bg)" : "border-(color:--re-fg)/30 group-hover:border-(--re-fg)"}`}>
              <Plus className="size-4" />
            </span>
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {aberta && (
            <motion.div id={`${id}-painel`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
              <div className="pt-4 sm:pl-[6.5rem]">
                {p.apoio && <p className={`max-w-2xl text-lg leading-relaxed ${T.medio}`}>{p.apoio}</p>}
                <div className="mt-3 flex flex-wrap gap-x-6">{botao("discutida", "Discutida")}{botao("pendente", "Pendente")}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {!aberta && situacao === "pendente" && <p className={`${ROTULO} mt-3 sm:pl-[6.5rem]`}>Pendente</p>}
      </div>
    </li>
  );
}

/** Uma pergunta aberta por vez: guia de entrevista, não formulário. */
export function Perguntas({ grupo }: { grupo: GrupoPerguntas }) {
  const { estado } = useReuniao();
  const lista = PERGUNTAS[grupo];
  const [aberta, setAberta] = useState<string | null>(() => lista.find((p) => estado[chavePergunta(grupo, p.id)] !== "discutida")?.id ?? null);
  const c = contarPerguntas(estado, grupo);
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <p className={`text-[15px] ${T.fraco}`}>As respostas ficam na gravação do Plaud.</p>
        <Contador c={c} rotulo="discutidas" />
      </div>
      <Barra c={c} className="mt-4" />
      <ol>
        {lista.map((p) => <ItemPergunta key={p.id} grupo={grupo} p={p} aberta={aberta === p.id} alternar={() => setAberta((a) => (a === p.id ? null : p.id))} />)}
      </ol>
    </section>
  );
}

export function Produtos() {
  return (
    <>
      <Perguntas grupo="produtos" />
      <section className="mt-14">
        <Subtitulo>Aprofundar durante a conversa</Subtitulo>
        <ul className={`mt-5 grid grid-cols-1 border-t sm:grid-cols-2 sm:gap-x-10 xl:grid-cols-3 ${LINHA}`}>
          {APROFUNDAR_PRODUTOS.map((x) => <li key={x} className={`border-b py-3.5 text-base ${LINHA} ${T.medio}`}>{x}</li>)}
        </ul>
      </section>
    </>
  );
}

export function Comunicacao() {
  return (
    <>
      <Perguntas grupo="comunicacao" />
      <div className="mt-16"><Checklist id="comunicacao" titulo="Alinhamentos" /></div>
    </>
  );
}

// ── 06 · Inteligência de mercado ─────────────────────────────────────────────────────────────────

export function Mercado() {
  const { estado } = useReuniao();
  return (
    <>
      <section>
        <Subtitulo lado={<p className={`${ROTULO} border border-dashed px-2.5 py-1.5 ${T.medio}`}>A validar</p>}>Hipóteses iniciais</Subtitulo>
        <p className={`mt-3 max-w-2xl text-[15px] leading-relaxed ${T.fraco}`}>Pontos de partida para a pesquisa. Ainda não são conclusões comprovadas.</p>
        <ol className={`mt-6 grid grid-cols-1 border-t md:grid-cols-2 md:gap-x-10 ${LINHA}`}>
          {HIPOTESES.map((h, k) => (
            <li key={h} className={`flex gap-5 border-b py-5 ${LINHA}`}>
              <span className={`${DISPLAY} text-3xl leading-none`}>{k + 1}</span>
              <p className={`text-base leading-relaxed ${T.medio}`}>{h}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-14">
        <Subtitulo>Benchmarks iniciais</Subtitulo>
        <p className={`mt-3 max-w-2xl text-[15px] leading-relaxed ${T.fraco}`}>Referências para análise. Nem todas são, necessariamente, concorrentes diretas.</p>
        <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
          {BENCHMARKS.map((b) => <li key={b} className={`${DISPLAY} text-[clamp(1.6rem,3vw,2.5rem)]`}>{b}</li>)}
        </ul>
      </section>
      <div className="mt-16"><Checklist id="mercado" titulo="Avaliação" /></div>
      <section className="mt-16">
        <Subtitulo>Referências competitivas</Subtitulo>
        <p className={`mt-3 text-[15px] ${T.fraco}`}>Até cinco, com nome e link.</p>
        <ol className="mt-6 space-y-5">
          {Array.from({ length: TOTAL_REFERENCIAS }, (_, k) => k + 1).map((n) => {
            const link = textoDe(estado, `ref.${n}.url`);
            return (
              <li key={n} className="grid grid-cols-[2rem_1fr] gap-x-4 gap-y-3 md:grid-cols-[2rem_1fr_1.6fr_2.75rem] md:items-end">
                <span className={`${DISPLAY} self-end pb-2 text-2xl leading-none`}>{n}</span>
                <Campo chave={`ref.${n}.nome`} rotulo="Nome" max={80} />
                <div className="col-start-2 md:col-start-auto"><Campo chave={`ref.${n}.url`} rotulo="Link" tipo="url" max={500} dica="https://" /></div>
                {link && (
                  <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Abrir referência ${n} em nova aba`} className={`col-start-2 flex size-11 items-center justify-center border md:col-start-auto ${LINHA} hover:border-(--re-fg) ${FOCO}`}>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

// ── 07 · Mapa mental ─────────────────────────────────────────────────────────────────────────────

/** Centro de cada nó: altura 5rem, intervalo 2rem. */
const Y = [13.2, 50, 86.8];

export function Mapa() {
  const { estado, irPara } = useReuniao();
  const [ativo, setAtivo] = useState(0);
  const ramo = RAMOS[ativo];
  const progresso = contarModulo(estado, ramo.modulo);
  const link = textoDe(estado, "mapa.url");
  const no = (k: number) => (
    <button
      key={RAMOS[k].id}
      type="button"
      aria-pressed={ativo === k}
      onClick={() => setAtivo(k)}
      className={`relative z-10 flex min-h-16 w-full items-center gap-3 border px-4 py-3 text-left transition-colors duration-200 md:min-h-20 ${FOCO} ${ativo === k ? "border-(--re-fg) bg-(--re-fg) text-(color:--re-bg)" : "border-(color:--re-fg)/40 bg-(--re-bg) hover:border-(--re-fg)"}`}
    >
      <span className={`${DISPLAY} text-2xl leading-none`}>{dois(k + 1)}</span>
      <span className="text-base font-medium lg:text-lg">{RAMOS[k].nome}</span>
    </button>
  );
  return (
    <>
      <div className="relative grid grid-cols-1 gap-6 md:grid-cols-[1fr_1.1fr_1fr] md:items-center md:gap-0">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden h-full w-full md:block" aria-hidden="true">
          {RAMOS.map((r, k) => {
            const esquerda = k < 3;
            const x = esquerda ? 32 : 68;
            const y = Y[k % 3];
            return <path key={r.id} d={`M50 50 C${esquerda ? 40 : 60} 50 ${esquerda ? 42 : 58} ${y} ${x} ${y}`} fill="none" stroke="var(--re-fg)" strokeOpacity={ativo === k ? 1 : 0.3} strokeWidth={ativo === k ? 2 : 1} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <div className="order-2 space-y-2 md:order-none md:space-y-8">{[0, 1, 2].map(no)}</div>
        <div className="relative z-10 order-1 mx-auto flex aspect-square w-40 flex-col items-center justify-center rounded-full bg-(--re-fg) p-4 text-center text-(color:--re-bg) md:order-none lg:w-52">
          <span className={`${DISPLAY} text-2xl leading-tight lg:text-3xl`}>GETESP</span>
          <span className="text-sm leading-snug lg:text-base">+ Marcelo Gomes</span>
        </div>
        <div className="order-3 -mt-4 space-y-2 md:order-none md:mt-0 md:space-y-8">{[3, 4, 5].map(no)}</div>
      </div>

      <div aria-live="polite" className={`mt-10 grid grid-cols-1 gap-6 border-y py-7 md:grid-cols-[1fr_auto] md:items-center ${LINHA}`}>
        <div>
          <p className={`${DISPLAY} text-3xl`}>{ramo.nome}</p>
          <p className={`mt-3 text-lg leading-relaxed ${T.medio}`}>{ramo.topicos.join(" · ")}</p>
        </div>
        <Botao onClick={() => irPara(ramo.modulo)}>
          {MODULOS.find((m) => m.id === ramo.modulo)!.titulo}
          {progresso && <span className="tabular-nums opacity-70">{progresso.feitos}/{progresso.total}</span>}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Botao>
      </div>

      <div className="mt-16"><Checklist id="mapa" titulo="Da gravação à estratégia" /></div>
      <section className="mt-14 grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto]">
        <Campo chave="mapa.url" rotulo="Link do mapa mental final (opcional)" tipo="url" max={500} dica="https://" />
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 border border-(--re-fg) px-4 text-[15px] hover:bg-(--re-fg) hover:text-(color:--re-bg) ${FOCO}`}>
            Abrir mapa <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
      </section>
    </>
  );
}

