"use client";

import { useState } from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import {
  CHECKLISTS, ETAPAS, FUNIL, INDICADORES_SUGERIDOS, PESSOAS, PROVAS_SOLICITADAS, RECESSO, RESPONSABILIDADES, ROTEIRO_CAPTACAO, VIDEOS, type EtapaId,
} from "./conteudo";
import {
  DATA_MAX, DATA_MIN, PUBLICOS, RESPONSAVEIS, STATUS_CAPTACAO, STATUS_DECISAO, STATUS_PROVA, STATUS_TAREFA, STATUS_VIDEO,
  atrasada, avisoCaptacao, chaveCheck, contarChecklist, contarEtapas, contarVideos, diasAte, etapa, faixaDias, listarPendencias, noRecesso, textoDe, valorValido, type Pendencia,
} from "./estado";
import {
  Aviso, Barra, Botao, Campo, Contador, DISPLAY, Entrada, FOCO, LINHA, Marcador, Quadro, ROTULO, Selecao, SelecaoLivre, Subtitulo, T, dataCompleta, diaMes, dois, useReuniao,
} from "./controles";
import { Checklist } from "./modulos-estrategia";

// ── Vídeos ──────────────────────────────────────────────────────────────────────────────────

function CardVideo({ v }: { v: (typeof VIDEOS)[number] }) {
  const { estado, definir } = useReuniao();
  const chave = `video.${v.id}.conceito`;
  const conceito = estado[chave];
  return (
    <li className={`flex flex-col border p-5 sm:p-6 ${conceito === "confirmado" ? "border-(--re-fg)" : "border-(color:--re-fg)/25"}`}>
      <p className={`${DISPLAY} text-5xl leading-none`}>{v.id}</p>
      <h4 className={`${DISPLAY} mt-5 text-2xl leading-tight`}>{v.titulo}</h4>
      <p className={`mt-3 text-base leading-relaxed ${T.medio}`}>{v.conceito}</p>
      <dl className={`mb-6 mt-5 space-y-3 border-t pt-4 text-[15px] leading-snug ${LINHA}`}>
        {[["Objetivo", v.objetivo], ["Público principal", v.publico], ["Provas", v.provas]].map(([a, b]) => (
          <div key={a}>
            <dt className={T.fraco}>{a}</dt>
            <dd className="mt-0.5">{b}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto">
        <Selecao chave={`video.${v.id}.status`} rotulo="Status" opcoes={STATUS_VIDEO} padrao="a_definir" />
        <div className="mt-4 space-y-4">
          <Campo chave={`video.${v.id}.roteiro`} rotulo="Link do roteiro" tipo="url" max={500} dica="https://" />
          <Campo chave={`video.${v.id}.previa`} rotulo="Link da prévia" tipo="url" max={500} dica="https://" />
        </div>
        <div role="group" aria-label={`Conceito ${v.id}`} className="mt-4 grid grid-cols-2 border border-(--re-fg)/40">
          {([["confirmado", "Confirmar", "Confirmado"], ["revisar", "Revisar", "Revisar"]] as const).map(([valor, acao, feito]) => {
            const ativo = conceito === valor;
            return (
              <button key={valor} type="button" aria-pressed={ativo} data-chave={`${chave}:${valor}`} onClick={() => definir({ [chave]: ativo ? null : valor })} className={`min-h-11 text-[15px] transition-colors ${FOCO} ${ativo ? "bg-(--re-fg) text-(color:--re-bg)" : `${T.medio} hover:bg-(--re-fg)/10`}`}>
                {ativo ? feito : acao}
              </button>
            );
          })}
        </div>
      </div>
    </li>
  );
}

export function Videos() {
  const { estado } = useReuniao();
  const c = contarVideos(estado);
  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <p className={`text-lg leading-relaxed lg:col-span-6 ${T.medio}`}>Territórios criativos, não roteiros definitivos. A narrativa é finalizada a partir do diagnóstico de Marcelo.</p>
        <ul className={`grid grid-cols-2 gap-x-6 lg:col-span-6`}>
          {["1 público", "1 promessa principal", "1 prova visual", "1 ação desejada"].map((x) => <li key={x} className={`border-t py-2.5 text-[15px] ${LINHA}`}>{x}</li>)}
        </ul>
      </div>
      <div className="mt-8 flex justify-end"><Contador c={c} rotulo="aprovados" /></div>
      <Barra c={c} className="mt-4" />
      {(["Autoridade", "Aquisição"] as const).map((g) => (
        <section key={g} className="mt-12">
          <Subtitulo lado={<p className={`${ROTULO} ${T.fraco}`}>03 vídeos</p>}>{g}</Subtitulo>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {VIDEOS.filter((v) => v.grupo === g).map((v) => <CardVideo key={v.id} v={v} />)}
          </ul>
        </section>
      ))}
    </>
  );
}

// ── Distribuição ────────────────────────────────────────────────────────────────────────────

export function Distribuicao() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          ["GETESP", "Marca institucional, divulgação de cursos, estrutura, experiências, inscrições e treinamentos."],
          ["Marcelo", "Autoridade pessoal, trajetória, conhecimento, liderança e relacionamento com o mercado."],
        ].map(([nome, papel]) => (
          <article key={nome} className="bg-(--re-fg) p-6 text-(color:--re-bg) sm:p-8">
            <p className={`${ROTULO} opacity-70`}>Perfil</p>
            <h3 className={`${DISPLAY} mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-none`}>{nome}</h3>
            <p className="mt-6 text-base leading-relaxed opacity-85 sm:text-lg">{papel}</p>
          </article>
        ))}
      </div>
      <div className="mt-16"><Checklist id="vitrine" titulo="Vitrine" /></div>
      <div className="mt-16"><Checklist id="comunicacao" titulo="Alinhamentos de comunicação" /></div>
      <section className="mt-16">
        <Subtitulo>Funil de conteúdo</Subtitulo>
        <ol className="mt-6 space-y-2">
          {FUNIL.map((f, k) => (
            <li key={f.etapa} style={{ ["--recuo" as string]: `${k * 9}%` }} className="border border-(--re-fg)/35 px-5 py-4 md:mx-(--recuo) md:text-center">
              <p className="text-lg"><span className={T.fraco}>{f.etapa}</span> <span className="font-medium">{f.nome}</span></p>
              <p className={`mt-1 text-[15px] ${T.medio}`}>{f.texto}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-14">
        <Subtitulo>Indicadores sugeridos</Subtitulo>
        <ul className={`mt-5 grid grid-cols-2 gap-x-8 border-t lg:grid-cols-4 ${LINHA}`}>
          {INDICADORES_SUGERIDOS.map((x) => <li key={x} className={`border-b py-3.5 text-[15px] sm:text-base ${LINHA}`}>{x}</li>)}
        </ul>
      </section>
      <div className="mt-12">
        <Aviso rotulo="Fora desta entrega">Gestão de tráfego pago, prospecção ativa e automações comerciais não fazem parte da entrega contratada.</Aviso>
      </div>
    </>
  );
}

// ── Captação ────────────────────────────────────────────────────────────────────────────────

function HorarioCaptacao() {
  const { estado } = useReuniao();
  const [a, b] = [textoDe(estado, "capt.inicio"), textoDe(estado, "capt.termino")];
  if (!a || !b) return null;
  const min = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  const d = min(b) - min(a);
  if (d <= 0) return <Aviso rotulo="Conferir horário">O término precisa ser depois do início.</Aviso>;
  if (d < 240) return <Aviso rotulo="Conferir horário">O intervalo tem {Math.floor(d / 60)}h{d % 60 ? dois(d % 60) : ""}. A captação contratada prevê quatro horas.</Aviso>;
  return null;
}

export function Captacao() {
  const { estado, hoje } = useReuniao();
  const aviso = avisoCaptacao(estado, hoje);
  return (
    <>
      <section>
        <Subtitulo>Agenda da gravação</Subtitulo>
        <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
          <Campo chave="capt.data" rotulo="Data da gravação" tipo="date" />
          <Campo chave="capt.inicio" rotulo="Início" tipo="time" />
          <Campo chave="capt.termino" rotulo="Término" tipo="time" />
          <Selecao chave="capt.status" rotulo="Status da captação" opcoes={STATUS_CAPTACAO} padrao="a_definir" />
          <div className="sm:col-span-2"><Campo chave="capt.local" rotulo="Endereço ou local" max={200} /></div>
          <div className="sm:col-span-2"><Campo chave="capt.organizador" rotulo="Responsável pela organização" max={80} sugestoes={PESSOAS} /></div>
        </div>
        <div className="mt-7 space-y-5">
          {aviso && <Aviso rotulo="Atenção à data">{aviso}</Aviso>}
          <HorarioCaptacao />
        </div>
      </section>
      <section className="mt-16">
        <Subtitulo lado={<p className={`${ROTULO} ${T.fraco}`}>240 minutos</p>}>Quatro horas presenciais</Subtitulo>
        <ol className={`mt-6 border-t ${LINHA}`}>
          {ROTEIRO_CAPTACAO.map((b) => (
            <li key={b.de} className={`grid grid-cols-1 gap-x-8 gap-y-2 border-b py-4 sm:grid-cols-[10rem_1fr] sm:items-center lg:grid-cols-[10rem_1fr_14rem] ${LINHA}`}>
              <p className={`${DISPLAY} text-2xl tabular-nums`}>{dois(b.de)}–{b.ate} <span className={`${ROTULO} ${T.fraco}`}>min</span></p>
              <p className="text-base leading-snug">{b.texto}</p>
              <div className="relative hidden h-px bg-(--re-fg)/25 lg:block" aria-hidden="true">
                <span className="absolute -top-[3px] h-[7px] bg-(--re-fg)" style={{ left: `${(b.de / 240) * 100}%`, width: `${((b.ate - b.de) / 240) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className="mt-16"><Checklist id="captacao" titulo="Preparação" /></div>
    </>
  );
}

// ── Cronograma ──────────────────────────────────────────────────────────────────────────────

const HACHURA = { backgroundImage: "repeating-linear-gradient(135deg, color-mix(in srgb, var(--re-fg) 28%, transparent) 0 1px, transparent 1px 7px)" };

/** Calendário corrido: cada coluna é um dia, cada linha uma etapa. Reflete as datas registradas. */
function Regua() {
  const { estado, hoje } = useReuniao();
  const etapas = ETAPAS.map((x) => etapa(estado, x.id));
  const ini = etapas.reduce((m, x) => (x.inicio < m ? x.inicio : m), "2026-12-16");
  const fim = etapas.reduce((m, x) => (x.fim > m ? x.fim : m), "2027-01-14");
  const dias = faixaDias(ini, fim);
  const col = (d: string) => dias.indexOf(d) + 1;
  const rIni = Math.max(col(RECESSO.inicio), 1);
  const rFim = col(RECESSO.fim) || dias.length;
  const marcas = dias.length <= 45 ? new Set([ini, "2026-12-21", RECESSO.inicio, RECESSO.retorno, "2027-01-11", fim]) : new Set([ini, RECESSO.inicio, RECESSO.retorno, fim]);
  return (
    <div role="img" aria-label="Linha do tempo das etapas. Datas e situação estão detalhadas na lista a seguir." className="hidden md:block">
      <div className="relative grid gap-y-1.5 pt-7" style={{ gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))` }}>
        {dias.map((d, k) => marcas.has(d) && (
          <span key={d} className={`absolute top-0 whitespace-nowrap text-[13px] tabular-nums ${T.medio} ${k === dias.length - 1 ? "-translate-x-full" : ""}`} style={{ left: `${((k + (k === dias.length - 1 ? 1 : 0)) / dias.length) * 100}%` }}>{diaMes(d)}</span>
        ))}
        <span style={{ gridColumn: `${rIni} / ${rFim + 1}`, gridRow: `1 / ${etapas.length + 1}`, ...HACHURA }} className="flex items-center justify-center border-x border-(--re-fg)/40">
          <span className={`${ROTULO} bg-(--re-bg) px-3 py-1.5`}>Recesso</span>
        </span>
        {dias.includes(hoje) && <span style={{ gridColumn: col(hoje), gridRow: `1 / ${etapas.length + 1}` }} className="justify-self-stretch bg-(--re-fg)/10" />}
        {etapas.map((x, k) => {
          const a = col(x.inicio) || 1;
          const b = Math.max(col(x.fim) || dias.length, a);
          return (
            <span key={x.id} title={x.nome} style={{ gridColumn: `${a} / ${b + 1}`, gridRow: k + 1 }} className={`relative z-10 h-4 border border-(--re-fg) ${x.status === "concluido" ? "bg-(--re-fg)" : x.status === "andamento" ? "bg-(--re-fg)/40" : x.id === "entrega" ? "outline-2 outline-offset-2 outline-(--re-fg)" : "bg-(--re-bg)"}`} />
          );
        })}
      </div>
      <p className={`mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] ${T.medio}`}>
        <span className="flex items-center gap-2"><i className="size-3 border border-(--re-fg)" />Pendente</span>
        <span className="flex items-center gap-2"><i className="size-3 border border-(--re-fg) bg-(--re-fg)/40" />Em andamento</span>
        <span className="flex items-center gap-2"><i className="size-3 bg-(--re-fg)" />Concluído</span>
        <span className="flex items-center gap-2"><i className="size-3 bg-(--re-fg)/10" />Hoje, {diaMes(hoje)}</span>
      </p>
    </div>
  );
}

function LinhaEtapa({ id, n }: { id: EtapaId; n: number }) {
  const { estado, hoje, definir } = useReuniao();
  const [liberada, setLiberada] = useState(false);
  const x = etapa(estado, id);
  const base = ETAPAS.find((e) => e.id === id)!;
  const feito = x.status === "concluido";
  const entrega = id === "entrega";
  const gravacao = textoDe(estado, "capt.data");
  const sinais = [
    atrasada(x.fim, x.status, hoje) && "Deveria estar concluída",
    noRecesso(x.inicio, x.fim) && "Conflito com o recesso",
    x.fim < x.inicio && "Término antes do início",
    id === "captacao" && gravacao && (gravacao < x.inicio || gravacao > x.fim) && `Gravação marcada para ${diaMes(gravacao)}`,
  ].filter(Boolean) as string[];
  const periodo = x.inicio === x.fim ? diaMes(x.inicio) : `${diaMes(x.inicio)} a ${diaMes(x.fim)}`;
  const cores = entrega ? { ["--re-fg" as string]: "#ffffff", ["--re-bg" as string]: "#0a0a0a", colorScheme: "dark" as const } : undefined;
  return (
    <li style={cores} className={entrega ? "mt-6 bg-(--re-bg) p-5 text-(color:--re-fg) sm:p-7" : `border-b py-6 ${LINHA}`}>
      <div className="flex items-start gap-4 sm:gap-6">
        <label className="group -m-2 flex cursor-pointer p-2 has-focus-visible:outline-2 has-focus-visible:outline-(--re-fg)">
          <input type="checkbox" className="sr-only" checked={feito} data-chave={`crono.${id}.status:check`} onChange={(e) => definir({ [`crono.${id}.status`]: e.target.checked ? "concluido" : null })} />
          <Quadro marcado={feito} />
          <span className="sr-only">Concluir etapa: {x.nome}</span>
        </label>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-8 gap-y-2 lg:grid-cols-[15.5rem_1fr]">
          <p className={`${DISPLAY} text-[clamp(1.6rem,2.4vw,2.1rem)] whitespace-nowrap leading-none tabular-nums ${feito ? T.fraco : ""}`}>{periodo}</p>
          <div className="min-w-0">
            <h3 className={`text-lg leading-snug ${feito ? T.fraco : "font-medium"}`}><span className="sr-only">Etapa {n}: </span>{x.nome}</h3>
            {sinais.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-2">
                {sinais.map((s) => <span key={s} className="border border-(--re-fg) px-2 py-1 text-[13px] font-medium">{s}</span>)}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className={`mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:pl-[3.25rem] md:grid-cols-3 ${entrega ? "xl:grid-cols-4" : "xl:grid-cols-5"}`}>
        {entrega ? (
          <Campo chave="crono.entrega.fim" rotulo="Data de entrega" tipo="date" padrao={base.fim} desabilitado={!liberada} />
        ) : (
          <>
            <Campo chave={`crono.${id}.inicio`} rotulo="Início" tipo="date" padrao={base.inicio} />
            <Campo chave={`crono.${id}.fim`} rotulo="Término" tipo="date" padrao={base.fim} />
          </>
        )}
        <Campo chave={`crono.${id}.hora`} rotulo="Horário" tipo="time" />
        <Campo chave={`crono.${id}.responsavel`} rotulo="Responsável" max={80} sugestoes={PESSOAS} />
        <Selecao chave={`crono.${id}.status`} rotulo="Status" opcoes={STATUS_TAREFA} padrao="pendente" />
      </div>
      {entrega && (
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 sm:pl-[3.25rem]">
          <Botao onClick={() => setLiberada((l) => !l)} aria-pressed={liberada}>{liberada ? "Travar data de entrega" : "Alterar data de entrega"}</Botao>
          <p className={`max-w-xl flex-1 basis-64 text-[15px] leading-relaxed ${T.medio}`}>Meta operacional do projeto. Só altere por decisão expressa e confira a compatibilidade com a vigência contratual. Esta página não altera o contrato.</p>
        </div>
      )}
    </li>
  );
}

function Recesso() {
  return (
    <li className="my-6 border border-(--re-fg) p-5 sm:p-7" style={HACHURA}>
      <div className="inline-block bg-(--re-bg) px-4 py-3">
        <p className={`${DISPLAY} text-[clamp(1.6rem,2.4vw,2.1rem)] leading-none tabular-nums`}>23/12 a 04/01</p>
        <p className="mt-2 text-lg font-medium">Recesso da Procreating</p>
        <p className={`mt-1 text-[15px] ${T.medio}`}>Sem etapas operacionais previstas. Retorno em 05/01/2027.</p>
      </div>
    </li>
  );
}

export function Cronograma() {
  const { estado, hoje } = useReuniao();
  const c = contarEtapas(estado);
  const entrega = etapa(estado, "entrega");
  const faltam = diasAte(entrega.fim, hoje);
  const aviso = avisoCaptacao(estado, hoje);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <p className={`${DISPLAY} text-[clamp(1.6rem,3vw,2.5rem)] leading-tight`}>
          Entrega em {dataCompleta(entrega.fim)}.{" "}
          <span className={T.fraco}>
            {entrega.status === "concluido" ? "Concluída." : faltam > 1 ? `Faltam ${faltam} dias.` : faltam === 1 ? "Falta 1 dia." : faltam === 0 ? "É hoje." : "Prazo ultrapassado."}
          </span>
        </p>
        <Contador c={c} rotulo="etapas concluídas" />
      </div>
      <Barra c={c} className="mb-10 mt-5" />
      <Regua />
      {aviso && <div className="mt-10"><Aviso rotulo="Captação">{aviso}</Aviso></div>}
      <ol className={`mt-10 border-t ${LINHA}`}>
        {ETAPAS.slice(0, 4).map((x, k) => <LinhaEtapa key={x.id} id={x.id} n={k + 1} />)}
        <Recesso />
        {ETAPAS.slice(4).map((x, k) => <LinhaEtapa key={x.id} id={x.id} n={k + 5} />)}
      </ol>
      <div className="mt-12">
        <Aviso rotulo="Plano alternativo">Se a captação não acontecer até 22/12, considerar 05 ou 06/01. Esse cenário comprime o prazo de edição, aprovação e ajustes, e não muda a data de entrega sem decisão expressa.</Aviso>
      </div>
    </>
  );
}

// ── Checklist final ─────────────────────────────────────────────────────────────────────────

export function ChecklistFinal() {
  const { estado } = useReuniao();
  const c = contarChecklist(estado, "final");
  return (
    <>
      <p className={`${DISPLAY} text-[clamp(1.6rem,3.4vw,2.75rem)] leading-tight`} aria-live="polite">
        <span className="text-[clamp(4rem,11vw,9rem)] leading-[0.85] tabular-nums">{dois(c.feitos)}</span> de {c.total} definições concluídas.
      </p>
      <Barra c={c} className="mt-8" />
      <ol className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
        {CHECKLISTS.final.map((i) => <li key={i.id} className={`border-b ${LINHA}`}><Marcador chave={chaveCheck("final", i.id)} className="h-full">{i.texto}</Marcador></li>)}
      </ol>
      {c.feitos === c.total && <p className="mt-8 text-lg">Todas as definições foram concluídas. Registre os encaminhamentos em Decisões e Próximos Passos.</p>}
    </>
  );
}

// ── Decisões ────────────────────────────────────────────────────────────────────────────────

function Decisao({ titulo, apoio, children }: { titulo: string; apoio: string; children: React.ReactNode }) {
  return (
    <section className={`grid grid-cols-1 gap-x-10 gap-y-6 border-t py-9 lg:grid-cols-[15rem_1fr] ${LINHA}`}>
      <div>
        <h3 className={`${DISPLAY} text-2xl leading-tight`}>{titulo}</h3>
        <p className={`mt-2 text-[15px] leading-relaxed ${T.fraco}`}>{apoio}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function LinhaPendencia({ p }: { p: Pendencia & { chave: string } }) {
  const { definir, hoje } = useReuniao();
  const { chave, ...valor } = p;
  const [confirmar, setConfirmar] = useState(false);
  const [limite, setLimite] = useState(p.limite ?? "");
  const [erro, setErro] = useState(false);
  const [vistoLimite, setVistoLimite] = useState(p.limite);
  if (vistoLimite !== p.limite) {
    setVistoLimite(p.limite);
    setLimite(p.limite ?? "");
    setErro(false);
  }
  const mudar = (m: Partial<Pendencia>, espera?: number) => definir({ [chave]: { ...valor, ...m } }, espera);
  const feito = p.status === "concluido";
  return (
    <li className={`border-b py-5 ${LINHA}`}>
      <div className="flex items-end gap-4">
        <label className="group flex cursor-pointer pb-2 has-focus-visible:outline-2 has-focus-visible:outline-(--re-fg)">
          <input type="checkbox" className="sr-only" checked={feito} onChange={(e) => mudar({ status: e.target.checked ? "concluido" : "pendente" })} />
          <Quadro marcado={feito} />
          <span className="sr-only">Concluir pendência: {p.descricao || "sem descrição"}</span>
        </label>
        <div className="min-w-0 flex-1"><Entrada rotulo="Descrição" value={p.descricao} maxLength={160} onChange={(e) => mudar({ descricao: e.target.value }, 700)} /></div>
      </div>
      <div className="mt-4 grid grid-cols-2 items-end gap-x-6 gap-y-4 sm:pl-11 md:grid-cols-[1.2fr_1fr_1fr_auto]">
        <div className="col-span-2 md:col-span-1"><Entrada rotulo="Responsável" value={p.responsavel} maxLength={80} onChange={(e) => mudar({ responsavel: e.target.value }, 700)} /></div>
        <Entrada
          rotulo="Data limite" type="date" value={limite} min={DATA_MIN} max={DATA_MAX} aria-invalid={erro || undefined}
          onChange={(e) => {
            setLimite(e.target.value);
            if (e.target.value && valorValido(chave, { ...valor, limite: e.target.value })) {
              setErro(false);
              mudar({ limite: e.target.value });
            }
          }}
          onBlur={(e) => {
            if (e.target.validity.badInput || (limite && !valorValido(chave, { ...valor, limite }))) return setErro(true);
            setErro(false);
            if (!limite && p.limite) mudar({ limite: null });
          }}
        />
        <SelecaoLivre rotulo="Status" opcoes={STATUS_TAREFA} valor={p.status} mudar={(status) => mudar({ status })} />
        <button type="button" onClick={() => (confirmar ? definir({ [chave]: null }) : setConfirmar(true))} onBlur={() => setConfirmar(false)} className={`inline-flex min-h-11 items-center justify-center gap-2 border px-3 text-[14px] ${FOCO} ${confirmar ? "border-(--re-fg) bg-(--re-fg) text-(color:--re-bg)" : "border-(color:--re-fg)/30 hover:border-(--re-fg)"}`}>
          <Trash2 className="size-4" aria-hidden="true" />
          {confirmar ? "Confirmar remoção" : "Remover"}
        </button>
      </div>
      {erro && <p role="alert" className="mt-3 text-[13px] sm:pl-11">Data não salva: informe uma data válida.</p>}
      {p.limite && atrasada(p.limite, p.status as keyof typeof STATUS_TAREFA, hoje) && <p className="mt-3 text-[14px] font-medium sm:pl-11">Prazo vencido em {diaMes(p.limite)}.</p>}
    </li>
  );
}

function Pendencias() {
  const { estado, definir } = useReuniao();
  const lista = listarPendencias(estado);
  const abertas = lista.filter((p) => p.status !== "concluido").length;
  const [nova, setNova] = useState("");
  const adicionar = (e: React.FormEvent) => {
    e.preventDefault();
    const descricao = nova.trim();
    if (!descricao) return;
    const ok = definir({ [`pend.${crypto.randomUUID()}`]: { descricao, responsavel: "", limite: null, status: "pendente", ordem: Math.max(0, ...lista.map((p) => p.ordem + 1)) } });
    if (ok) setNova("");
  };
  return (
    <>
      <form onSubmit={adicionar} className="flex items-end gap-4">
        <div className="min-w-0 flex-1"><Entrada rotulo="Nova pendência" value={nova} maxLength={160} onChange={(e) => setNova(e.target.value)} placeholder="O que falta resolver" /></div>
        <Botao type="submit">Adicionar</Botao>
      </form>
      {lista.length > 0 && (
        <>
          <p className={`mt-7 text-[15px] ${T.fraco}`}>{abertas === 0 ? "Nenhuma pendência em aberto." : abertas === 1 ? "1 pendência em aberto." : `${abertas} pendências em aberto.`}</p>
          <ol className={`mt-3 border-t ${LINHA}`}>{lista.map((p) => <LinhaPendencia key={p.chave} p={p} />)}</ol>
        </>
      )}
    </>
  );
}

export function Decisoes() {
  const { irPara } = useReuniao();
  const duas = "grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2";
  return (
    <>
      <Decisao titulo="Prioridade comercial" apoio="Público e oferta escolhidos.">
        <div className={duas}>
          <Selecao chave="dec.publico" rotulo="Público prioritário" opcoes={PUBLICOS} padrao="a_definir" />
          <Selecao chave="dec.prioridade" rotulo="Situação" opcoes={STATUS_DECISAO} padrao="aberta" />
          <div className="sm:col-span-2"><Campo chave="dec.oferta" rotulo="Curso ou oferta prioritária" max={120} /></div>
        </div>
      </Decisao>
      <Decisao titulo="Posicionamento" apoio="Mensagem central aprovada.">
        <div className={duas}>
          <div className="sm:col-span-2"><Campo chave="dec.mensagem" rotulo="Mensagem central, em uma frase" max={240} /></div>
          <Selecao chave="dec.posicionamento" rotulo="Situação" opcoes={STATUS_DECISAO} padrao="aberta" />
        </div>
      </Decisao>
      <Decisao titulo="Provas" apoio="Materiais que devem ser disponibilizados.">
        <ul>
          {PROVAS_SOLICITADAS.map((p) => (
            <li key={p.id} className="grid grid-cols-1 items-center gap-x-8 py-2 sm:grid-cols-[1fr_13rem]">
              <span className="text-base">{p.texto}</span>
              <Selecao chave={`prova.${p.id}`} rotulo={`Situação: ${p.texto}`} opcoes={STATUS_PROVA} padrao="nao_solicitado" oculto />
            </li>
          ))}
        </ul>
      </Decisao>
      <Decisao titulo="Agenda" apoio="Data da gravação e aprovações.">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-3">
          <Campo chave="capt.data" rotulo="Gravação" tipo="date" />
          <Campo chave="dec.aprovacao-roteiros" rotulo="Aprovar roteiros até" tipo="date" />
          <Campo chave="dec.aprovacao-videos" rotulo="Aprovar vídeos até" tipo="date" />
        </div>
        <button type="button" onClick={() => irPara("cronograma")} className={`mt-5 inline-flex min-h-11 items-center gap-1.5 text-[15px] underline decoration-(--re-fg)/30 underline-offset-4 hover:decoration-(--re-fg) ${FOCO}`}>
          Ver cronograma completo <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </Decisao>
      <Decisao titulo="Responsáveis" apoio="Marcelo e Procreating.">
        <div className={duas}>{RESPONSABILIDADES.map((r) => <Selecao key={r.id} chave={`resp.${r.id}`} rotulo={r.texto} opcoes={RESPONSAVEIS} padrao="a_definir" />)}</div>
      </Decisao>
      <Decisao titulo="Pendências" apoio="O que falta, quem resolve e até quando."><Pendencias /></Decisao>
    </>
  );
}
