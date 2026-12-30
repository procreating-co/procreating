"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { CATEGORIAS, CURSOS, type Turma } from "./dados";
import {
  FUSO,
  acaoDaTurma,
  cidadesDaAgenda,
  cursoDe,
  cursosDaAgenda,
  diasDaTurma,
  filtrarAgenda,
  linkWhatsapp,
  periodo,
  porMes,
  tituloDe,
  type Classificacao,
  type FiltroAgenda,
} from "./cronograma";
import { Acao, Marcador, PX, Revela, Seta, WRAP, rastrear } from "./primitivos";

const semana = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "short" });
/** "sáb" a partir de "AAAA-MM-DD" (meio-dia UTC: nunca cai no dia vizinho). */
const diaDaSemana = (d: string) => semana.format(new Date(`${d}T15:00:00Z`)).replace(".", "");

const nomeCategoria = (t: Turma) => CATEGORIAS.find((c) => c.id === t.category)?.nome ?? "";

/** Datas fortes: "09 e 10", com os dias da semana embaixo. */
function Datas({ t }: { t: Turma }) {
  const dias = diasDaTurma(t);
  const visiveis = dias.length > 2 ? [dias[0], dias[dias.length - 1]] : dias;
  const sep = dias.length > 2 ? "a" : "e";
  return (
    <div aria-hidden="true" className="flex items-start gap-3">
      {visiveis.map((d, i) => (
        <span key={d} className="flex items-start gap-3">
          {i > 0 && <span className="pt-[0.6em] text-[15px] font-medium text-[var(--tinta-suave)]">{sep}</span>}
          <span className="flex flex-col">
            <span className="ge-t ge-num text-[clamp(2.6rem,1.9rem+2.2vw,3.9rem)] !leading-[0.9] text-[var(--tinta)]">{d.slice(8)}</span>
            <span className="mt-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--tinta-suave)]">{diaDaSemana(d)}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

function Linha({ t, indice }: { t: Turma; indice: number }) {
  const curso = cursoDe(t);
  const acao = curso ? acaoDaTurma(t, curso) : null;
  const titulo = tituloDe(t);
  const quando = periodo(t);
  return (
    <li className="ge-ag-linha" style={{ ["--k" as string]: indice } as CSSProperties}>
      <div className="grid gap-x-8 gap-y-5 py-7 sm:grid-cols-[minmax(150px,auto)_1fr] lg:grid-cols-12 lg:items-center lg:py-8">
        <div className="lg:col-span-3">
          <Datas t={t} />
          <p className="sr-only">{quando}</p>
        </div>
        <div className="lg:col-span-5">
          <p className="ge-rotulo !text-[11px] text-[var(--vermelho)]">{nomeCategoria(t)}</p>
          <h4 className="ge-t mt-2 text-[clamp(1.35rem,1.1rem+0.8vw,1.85rem)] !leading-[1.08] !tracking-[-0.02em] text-[var(--tinta)]">{titulo}</h4>
        </div>
        <p className="flex items-center gap-2.5 text-[15.5px] font-medium text-[var(--tinta)] sm:col-start-2 lg:col-span-2 lg:col-start-auto">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--ouro)]" />
          {t.city}
          {t.state && <span className="text-[var(--tinta-suave)]">/ {t.state}</span>}
        </p>
        {acao && (
          <a
            href={acao.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${acao.rotulo}: ${titulo} em ${t.city}, ${quando}`}
            onClick={() => {
              rastrear("getesp_turma", { turma: t.id, curso: t.courseId, cidade: t.city ?? "", origem: "agenda" });
              rastrear("getesp_whatsapp", { local: "agenda", curso: t.courseId });
            }}
            className="ge-ag-cta sm:col-start-2 lg:col-span-2 lg:col-start-auto lg:justify-self-end"
          >
            <span>{acao.rotulo}</span>
            <Seta />
          </a>
        )}
      </div>
    </li>
  );
}

function Filtro({ rotulo, opcoes, valor, todos, mudar }: { rotulo: string; opcoes: { id: string; nome: string }[]; valor: string | null; todos: string; mudar: (v: string | null) => void }) {
  return (
    <div role="group" aria-label={rotulo} className="ge-ag-filtros -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <button type="button" aria-pressed={valor === null} onClick={() => mudar(null)} className="ge-filtro">
        {todos}
      </button>
      {opcoes.map((o) => (
        <button key={o.id} type="button" aria-pressed={valor === o.id} onClick={() => mudar(valor === o.id ? null : o.id)} className="ge-filtro">
          {o.nome}
        </button>
      ))}
    </div>
  );
}

/**
 * 02 · Agenda. Lista editorial das turmas com data, da mais próxima para a mais distante, agrupada por mês.
 * Dados: `TURMAS` em dados.ts. Datas passadas saem sozinhas (ver `classificar`); turmas em planejamento
 * ou com data divergente nunca aparecem aqui como data definitiva.
 */
export function Agenda({ classificacao }: { classificacao: Classificacao }) {
  const proximas = classificacao.proximas;
  const [filtro, setFiltro] = useState<FiltroAgenda>({ cidade: null, curso: null });
  const lista = useMemo(() => filtrarAgenda(proximas, filtro), [proximas, filtro]);
  const meses = useMemo(() => porMes(lista), [lista]);
  const cidades = useMemo(() => cidadesDaAgenda(proximas).map((c) => ({ id: c, nome: c })), [proximas]);
  const cursos = useMemo(
    () => cursosDaAgenda(proximas).map((id) => ({ id, nome: CURSOS.find((c) => c.id === id)?.curto ?? id })),
    [proximas],
  );
  const anos = [...new Set(proximas.map((t) => t.startDate?.slice(0, 4)).filter(Boolean))];

  const mudar = (campo: keyof FiltroAgenda) => (v: string | null) => {
    setFiltro((f) => ({ ...f, [campo]: v }));
    rastrear("getesp_agenda_filtro", { tipo: campo, valor: v ?? "todos" });
  };

  const perguntar = linkWhatsapp(
    filtro.cidade ? `Olá! Gostaria de saber quando haverá turmas da GETESP em ${filtro.cidade}.` : "Olá! Gostaria de saber quais são as próximas turmas da GETESP.",
  );
  // Chave da lista: a cada filtro, as linhas entram de novo (resposta visual à seleção).
  const chave = `${filtro.cidade ?? "-"}|${filtro.curso ?? "-"}`;

  return (
    <section id="agenda" aria-labelledby="agenda-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Marcador />
            <p className="ge-rotulo mb-5 text-[var(--tinta-suave)]">Agenda {anos.length ? anos.join(" e ") : ""}</p>
            <h2 id="agenda-t" className="ge-t ge-h2 text-[var(--tinta)]">
              Próximas turmas.
            </h2>
          </div>
          <p className="ge-corpo text-[var(--tinta-suave)] lg:col-span-4 lg:col-start-9">Encontre sua próxima capacitação e consulte as informações de inscrição.</p>
        </Revela>

        {proximas.length === 0 ? (
          <Revela atraso={0.1} className="mt-14 border-t border-[var(--linha)] pt-10">
            <p className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)] !font-semibold text-[var(--tinta)]">As próximas datas estão sendo definidas.</p>
            {perguntar && (
              <Acao href={perguntar} className="mt-8" evento={["getesp_whatsapp", { local: "agenda_vazia" }]}>
                Consultar próximas turmas
              </Acao>
            )}
          </Revela>
        ) : (
          <>
            <Revela atraso={0.05} className="mt-12 grid gap-4 lg:mt-16">
              {cidades.length > 1 && <Filtro rotulo="Filtrar turmas por cidade" todos="Todas as cidades" opcoes={cidades} valor={filtro.cidade} mudar={mudar("cidade")} />}
              {cursos.length > 1 && <Filtro rotulo="Filtrar turmas por curso" todos="Todos os cursos" opcoes={cursos} valor={filtro.curso} mudar={mudar("curso")} />}
            </Revela>

            <p aria-live="polite" className="mt-8 text-[14px] font-medium text-[var(--tinta-suave)]">
              {lista.length === 0 ? "Nenhuma turma com esses filtros" : `${lista.length === 1 ? "1 turma" : `${lista.length} turmas`}${filtro.cidade ? ` em ${filtro.cidade}` : ""}`}
            </p>

            {lista.length === 0 ? (
              <div className="mt-6 border-t border-[var(--linha)] pt-10">
                <p className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)] !font-semibold text-[var(--tinta)]">Ainda não há turma com essa combinação.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setFiltro({ cidade: null, curso: null })} className="ge-ag-limpar">
                    Ver todas as turmas
                  </button>
                  {perguntar && (
                    <Acao href={perguntar} evento={["getesp_whatsapp", { local: "agenda_filtro_vazio" }]}>
                      {filtro.cidade ? `Perguntar por ${filtro.cidade}` : "Perguntar pelas próximas turmas"}
                    </Acao>
                  )}
                </div>
              </div>
            ) : (
              <div key={chave} className="mt-4">
                {meses.map((m, gi) => (
                  <section key={m.chave} aria-labelledby={`ag-m-${m.chave}`} className="ge-ag-mes">
                    <h3 id={`ag-m-${m.chave}`} className="flex items-center gap-4 pt-10 pb-2 lg:pt-14">
                      <span className="ge-t text-[15px] !tracking-[0.02em] uppercase text-[var(--vermelho)]">{m.mes}</span>
                      <span className="ge-num text-[13px] font-semibold text-[var(--tinta-suave)]">{m.ano}</span>
                    </h3>
                    <ol className="border-t border-[var(--azul)]">
                      {m.turmas.map((t, i) => (
                        <Linha key={t.id} t={t} indice={gi * 2 + i} />
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            )}

            <p className="mt-10 max-w-[60ch] text-[14px] leading-relaxed text-[var(--tinta-suave)]">
              Valores, horários, endereço e condições de inscrição são informados pela equipe da GETESP no WhatsApp. Cada botão já envia o curso, a cidade e a data da turma.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
