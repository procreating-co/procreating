"use client";

import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { APROFUNDAR_PRODUTOS, BENCHMARKS, CHECKLISTS, HIPOTESES, MODULOS, RAMOS, TOTAL_REFERENCIAS, type ChecklistId } from "./conteudo";
import { chaveCheck, contarChecklist, contarModulo, textoDe } from "./estado";
import { Barra, Botao, Campo, Contador, DISPLAY, FOCO, LINHA, Marcador, ROTULO, Subtitulo, T, dois, useReuniao } from "./controles";
import { SECOES, contarSecao } from "./portal";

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

// ── Inteligência de mercado ──────────────────────────────────────────────────────────────────────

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
        <Subtitulo>Aprofundar com Marcelo</Subtitulo>
        <p className={`mt-3 max-w-2xl text-[15px] leading-relaxed ${T.fraco}`}>Pontos comerciais para conferir se as respostas do diagnóstico não cobrirem.</p>
        <ul className={`mt-5 grid grid-cols-1 border-t sm:grid-cols-2 sm:gap-x-10 xl:grid-cols-3 ${LINHA}`}>
          {APROFUNDAR_PRODUTOS.map((x) => <li key={x} className={`border-b py-3.5 text-base ${LINHA} ${T.medio}`}>{x}</li>)}
        </ul>
      </section>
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

// ── Mapa mental ──────────────────────────────────────────────────────────────────────────────────

/** Centro de cada nó: altura 5rem, intervalo 2rem. */
const Y = [13.2, 50, 86.8];

export function Mapa() {
  const { estado, leitura, irPara } = useReuniao();
  const [ativo, setAtivo] = useState(0);
  const ramo = RAMOS[ativo];
  const secao = SECOES.find((x) => x.id === ramo.secao);
  const progresso = secao ? contarSecao(leitura.respostas, secao) : contarModulo(estado, leitura.respostas, ramo.modulo);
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
          {secao?.titulo ?? MODULOS.find((m) => m.id === ramo.modulo)!.titulo}
          {progresso && <span className="tabular-nums opacity-70">{progresso.feitos}/{progresso.total}</span>}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Botao>
      </div>

      <div className="mt-16"><Checklist id="mapa" titulo="Da escuta à estratégia" /></div>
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

