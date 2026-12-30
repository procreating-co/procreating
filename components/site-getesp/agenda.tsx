"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { CATEGORIAS, CURSOS, ROTA, paginaPronta, type Turma } from "./dados";
import {
  FUSO,
  acaoDaTurma,
  cidadesDaAgenda,
  cursoDe,
  cursosDaAgenda,
  diasDaTurma,
  filtrarAgenda,
  linkWhatsapp,
  mesesDaAgenda,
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
  const pagina = curso && paginaPronta(curso) ? `${ROTA}/cursos/${curso.id}` : null;
  return (
    <li className="ge-ag-linha" style={{ ["--k" as string]: indice } as CSSProperties}>
      <div className="grid gap-x-8 gap-y-5 py-7 sm:grid-cols-[minmax(150px,auto)_1fr] lg:grid-cols-12 lg:items-center lg:py-8">
        <div className="lg:col-span-3">
          <Datas t={t} />
          <p className="sr-only">{quando}</p>
        </div>
        <div className="lg:col-span-4">
          <p className="ge-rotulo !text-[11px] text-[var(--vermelho)]">{nomeCategoria(t)}</p>
          <h4 className="ge-t mt-2 text-[clamp(1.35rem,1.1rem+0.8vw,1.85rem)] !leading-[1.08] !tracking-[-0.02em] text-[var(--tinta)]">{titulo}</h4>
          {pagina && (
            <a href={pagina} className="ge-link mt-3 inline-block text-[14px] font-semibold text-[var(--azul-2)]">
              Detalhes do curso <span aria-hidden="true">→</span>
            </a>
          )}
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
              rastrear("getesp_class_inquiry_click", { turma: t.id, curso: t.courseId, cidade: t.city ?? "", origem: "agenda" });
              rastrear("getesp_whatsapp_click", { local: "agenda", curso: t.courseId });
            }}
            className="ge-ag-cta whitespace-nowrap sm:col-start-2 lg:col-span-3 lg:col-start-auto lg:justify-self-end"
          >
            <span>{acao.rotulo}</span>
            <Seta />
          </a>
        )}
      </div>
    </li>
  );
}

/** Filtro compacto (select nativo): funciona igual em 375 px e em 1440 px, com teclado e leitor de tela. */
function Filtro({ id, rotulo, opcoes, valor, todos, mudar }: { id: string; rotulo: string; opcoes: { id: string; nome: string }[]; valor: string | null; todos: string; mudar: (v: string | null) => void }) {
  return (
    <label htmlFor={id} className="grid gap-1.5">
      <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--tinta-suave)]">{rotulo}</span>
      <select id={id} value={valor ?? ""} onChange={(e) => mudar(e.target.value || null)} className="ge-select">
        <option value="">{todos}</option>
        {opcoes.map((o) => (
          <option key={o.id} value={o.id}>
            {o.nome}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * 02 · Agenda. Lista editorial das turmas com data, da mais próxima para a mais distante, agrupada por mês.
 * Dados: `TURMAS` em dados.ts. Datas passadas saem sozinhas (ver `classificar`); turmas em planejamento
 * ou com data divergente nunca aparecem aqui como data definitiva.
 */
const RESUMO = 3;
const VAZIO: FiltroAgenda = { cidade: null, curso: null, mes: null };

export function Agenda({ classificacao }: { classificacao: Classificacao }) {
  const proximas = classificacao.proximas;
  const [completa, setCompleta] = useState(false);
  const [filtro, setFiltro] = useState<FiltroAgenda>(VAZIO);
  // Resumo: só as 3 próximas turmas, sem filtros. Agenda completa: tudo, com filtros.
  const filtradas = useMemo(() => filtrarAgenda(proximas, filtro), [proximas, filtro]);
  const lista = completa ? filtradas : proximas.slice(0, RESUMO);
  const meses_ = useMemo(() => mesesDaAgenda(proximas), [proximas]);
  const meses = useMemo(() => porMes(lista), [lista]);
  const cidades = useMemo(() => cidadesDaAgenda(proximas).map((c) => ({ id: c, nome: c })), [proximas]);
  const cursos = useMemo(
    () => cursosDaAgenda(proximas).map((id) => ({ id, nome: CURSOS.find((c) => c.id === id)?.curto ?? id })),
    [proximas],
  );
  const anos = [...new Set(proximas.map((t) => t.startDate?.slice(0, 4)).filter(Boolean))];

  const mudar = (campo: keyof FiltroAgenda) => (v: string | null) => {
    setFiltro((f) => ({ ...f, [campo]: v }));
    rastrear("getesp_schedule_filter", { tipo: campo, valor: v ?? "todos" });
  };

  const perguntar = linkWhatsapp(
    filtro.cidade ? `Olá! Gostaria de saber quando haverá turmas da GETESP em ${filtro.cidade}.` : "Olá! Gostaria de saber quais são as próximas turmas da GETESP.",
  );
  // Chave da lista: a cada filtro, as linhas entram de novo (resposta visual à seleção).
  const chave = `${completa}|${filtro.cidade ?? "-"}|${filtro.curso ?? "-"}|${filtro.mes ?? "-"}`;
  const filtrando = Boolean(filtro.cidade || filtro.curso || filtro.mes);
  const alternar = () => {
    if (completa) setFiltro(VAZIO);
    setCompleta(!completa);
    rastrear("getesp_schedule_filter", { tipo: "agenda", valor: completa ? "resumo" : "completa" });
    if (completa) document.getElementById("agenda")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
          <p className="ge-corpo text-[var(--tinta-suave)] lg:col-span-4 lg:col-start-9">As próximas datas programadas, com cidade e curso. Consulte a turma pelo WhatsApp: a mensagem já vai com o curso, a cidade e a data.</p>
        </Revela>

        {proximas.length === 0 ? (
          <Revela atraso={0.1} className="mt-14 border-t border-[var(--linha)] pt-10">
            <p className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)] !font-semibold text-[var(--tinta)]">As próximas datas estão sendo definidas.</p>
            {perguntar && (
              <Acao href={perguntar} className="mt-8" evento={["getesp_whatsapp_click", { local: "agenda_vazia" }]}>
                Ver próximas datas
              </Acao>
            )}
          </Revela>
        ) : (
          <>
            {completa && (
              <div className="mt-12 grid gap-4 sm:grid-cols-3 lg:mt-16 lg:max-w-[880px]" role="group" aria-label="Filtrar a agenda">
                {cidades.length > 1 && <Filtro id="ag-cidade" rotulo="Cidade" todos="Todas" opcoes={cidades} valor={filtro.cidade} mudar={mudar("cidade")} />}
                {cursos.length > 1 && <Filtro id="ag-curso" rotulo="Curso" todos="Todos" opcoes={cursos} valor={filtro.curso} mudar={mudar("curso")} />}
                {meses_.length > 1 && <Filtro id="ag-mes" rotulo="Mês" todos="Todos" opcoes={meses_} valor={filtro.mes ?? null} mudar={mudar("mes")} />}
              </div>
            )}

            <p aria-live="polite" className={`${completa ? "mt-8" : "mt-12 lg:mt-16"} text-[14px] font-medium text-[var(--tinta-suave)]`}>
              {!completa
                ? `As ${Math.min(RESUMO, proximas.length)} próximas de ${proximas.length} turmas programadas`
                : lista.length === 0
                  ? "Nenhuma turma com esses filtros"
                  : `${lista.length === 1 ? "1 turma" : `${lista.length} turmas`}${filtro.cidade ? ` em ${filtro.cidade}` : ""}`}
            </p>

            {lista.length === 0 ? (
              <div className="mt-6 border-t border-[var(--linha)] pt-10">
                <p className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)] !font-semibold text-[var(--tinta)]">Ainda não há turma com essa combinação.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setFiltro(VAZIO)} className="ge-ag-limpar">
                    Ver todas as turmas
                  </button>
                  {perguntar && (
                    <Acao href={perguntar} evento={["getesp_whatsapp_click", { local: "agenda_filtro_vazio" }]}>
                      {filtro.cidade ? `Perguntar por ${filtro.cidade}` : "Perguntar pelas próximas turmas"}
                    </Acao>
                  )}
                </div>
              </div>
            ) : (
              <div key={chave} id="agenda-lista" className="mt-4">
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

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              {proximas.length > RESUMO && (
                <button type="button" onClick={alternar} aria-expanded={completa} aria-controls="agenda-lista" className="ge-ag-limpar">
                  {completa ? "Ver só as próximas" : `Ver agenda completa (${proximas.length} turmas)`}
                </button>
              )}
              {completa && filtrando && (
                <button type="button" onClick={() => setFiltro(VAZIO)} className="ge-link text-[14px] font-semibold text-[var(--azul-2)]">
                  Limpar filtros
                </button>
              )}
            </div>

            <p className="mt-8 max-w-[60ch] text-[14px] leading-relaxed text-[var(--tinta-suave)]">
              Valores, horários, endereço e condições de inscrição são informados pela equipe da GETESP no WhatsApp. Cada botão já envia o curso, a cidade e a data da turma.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
