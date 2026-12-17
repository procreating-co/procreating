"use client";

import { useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { Aviso, Barra, Botao, Contador, DISPLAY, FOCO, LINHA, ROTULO, SelecaoLivre, Subtitulo, T, dois, useReuniao } from "./controles";
import { API, diaHora } from "./casca";
import { VIDEOS } from "./conteudo";
import {
  ACESSO_ETAPA, ETAPAS_PORTAL, JORNADA, SECOES, STATUS_ETAPA, contarDiagnostico, contarSecao, respondida,
  type AcessoEtapa, type Aprovacao, type EtapaPortalId, type StatusEtapa,
} from "./portal";

// ── Diagnóstico do cliente ───────────────────────────────────────────────────────────────────────

const FORMATOS = [
  { id: "pdf", nome: "PDF" },
  { id: "md", nome: "Markdown (.md)" },
  { id: "txt", nome: "Texto (.txt)" },
] as const;

function Exportar() {
  const [baixando, setBaixando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const baixar = async (formato: string) => {
    setBaixando(formato);
    setErro(null);
    try {
      const r = await fetch(`${API}/exportar?formato=${formato}`, { cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 401 ? "Sessão expirada. Entre de novo para baixar." : "Não foi possível gerar o arquivo. Tente novamente.");
      const nome = /filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") ?? "")?.[1] ?? `diagnostico.${formato}`;
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = nome;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      setErro(e instanceof TypeError ? "Sem conexão. O arquivo não foi baixado." : (e as Error).message);
    }
    setBaixando(null);
  };
  return (
    <section aria-label="Exportação" className="bg-(--re-fg) p-6 text-(color:--re-bg) sm:p-8">
      <h2 className={`${DISPLAY} text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight`}>Baixar diagnóstico completo</h2>
      <p className="mt-2 max-w-2xl text-base leading-relaxed opacity-80">As palavras de Marcelo, na íntegra e na ordem das seções, com o conteúdo salvo neste momento. Use o Markdown para alimentar as ferramentas de IA.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {FORMATOS.map((f) => (
          <button key={f.id} type="button" disabled={baixando !== null} onClick={() => void baixar(f.id)} className="inline-flex min-h-12 items-center gap-2.5 border border-(--re-bg) px-5 text-base font-medium transition-colors hover:bg-(--re-bg) hover:text-(color:--re-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--re-bg) disabled:opacity-60">
            <Download className="size-4" aria-hidden="true" />
            {baixando === f.id ? "Gerando..." : f.nome}
          </button>
        ))}
      </div>
      {erro && <p role="alert" className="mt-4 border-l-2 border-(--re-bg) pl-3 text-[15px]">{erro}</p>}
    </section>
  );
}

export function DiagnosticoCliente() {
  const { leitura } = useReuniao();
  const { respostas, etapas } = leitura;
  const [modo, setModo] = useState<"secoes" | "documento">("secoes");
  const [abertas, setAbertas] = useState<string[]>(() => SECOES.map((s) => s.id));
  const c = contarDiagnostico(respostas);
  const ultima = Math.max(0, ...Object.values(respostas).map((r) => r.em));
  const documento = modo === "documento";
  return (
    <>
      <Exportar />
      <div className="mt-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className={`${DISPLAY} text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight`}>{c.feitos === c.total ? "Todas as perguntas respondidas." : `${c.feitos} de ${c.total} perguntas respondidas.`}</p>
          <p className={`mt-1.5 text-[15px] ${T.medio}`}>{ultima ? `Última alteração de Marcelo em ${diaHora(ultima)}.` : "Marcelo ainda não começou a responder."}</p>
        </div>
        <div role="group" aria-label="Modo de leitura" className="grid grid-cols-2 border border-(--re-fg)/40">
          {([["secoes", "Por seção"], ["documento", "Leitura contínua"]] as const).map(([id, nome]) => (
            <button key={id} type="button" aria-pressed={modo === id} onClick={() => setModo(id)} className={`min-h-11 px-4 text-[15px] transition-colors ${FOCO} ${modo === id ? "bg-(--re-fg) text-(color:--re-bg)" : `${T.medio} hover:bg-(--re-fg)/10`}`}>{nome}</button>
          ))}
        </div>
      </div>
      <Barra c={c} className="mt-5" />
      {!documento && (
        <div className="mt-5 flex flex-wrap gap-3">
          <Botao onClick={() => setAbertas(SECOES.map((s) => s.id))}>Expandir todas</Botao>
          <Botao onClick={() => setAbertas([])}>Recolher todas</Botao>
        </div>
      )}
      {SECOES.map((s, k) => {
        const aberta = documento || abertas.includes(s.id);
        const cs = contarSecao(respostas, s);
        return (
          <section key={s.id} className={documento ? "mx-auto mt-20 max-w-3xl" : `mt-6 border-t pt-2 ${LINHA}`}>
            {documento ? (
              <h2 className={`${DISPLAY} text-[clamp(1.8rem,3.4vw,2.9rem)] leading-tight`}>{dois(k + 1)} {s.titulo}</h2>
            ) : (
              <h2>
                <button type="button" aria-expanded={aberta} onClick={() => setAbertas((a) => (aberta ? a.filter((x) => x !== s.id) : [...a, s.id]))} className={`flex min-h-16 w-full items-center gap-4 text-left ${FOCO}`}>
                  <span className={`${DISPLAY} min-w-0 flex-1 text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight`}>{dois(k + 1)} {s.titulo}</span>
                  <Contador c={cs} rotulo="" />
                  <ChevronDown className={`size-5 shrink-0 transition-transform ${aberta ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              </h2>
            )}
            {aberta && (
              <ol className={documento ? "mt-8 space-y-10" : ""}>
                {s.perguntas.map((p) => {
                  const r = respostas[p.id];
                  const ok = respondida(respostas, p.id);
                  return (
                    <li key={p.id} data-resposta={p.id} className={documento ? "" : `grid grid-cols-1 gap-x-10 gap-y-2 border-t py-6 lg:grid-cols-[1fr_11rem] ${LINHA}`}>
                      <div className="min-w-0 max-w-3xl">
                        <h3 className="text-lg font-medium leading-snug">{p.texto}</h3>
                        <p className={`mt-2.5 whitespace-pre-wrap text-lg leading-relaxed [overflow-wrap:anywhere] ${ok ? T.forte : T.fraco}`}>{ok ? r.texto : "Ainda sem resposta."}</p>
                      </div>
                      {!documento && (
                        <div className={`flex flex-wrap gap-x-4 gap-y-1 text-[14px] leading-snug lg:flex-col lg:text-right ${T.fraco}`}>
                          <span className={ok ? T.forte : ""}>{ok ? "Respondida" : "Não respondida"}</span>
                          {p.tipo === "operacional" && <span>Operacional</span>}
                          {r && <span>Atualizada em {diaHora(r.em)}</span>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}
      <section className={`mt-16 border-t pt-8 ${LINHA}`}>
        <Encerramento encerrado={etapas.diagnostico.status === "concluida"} completo={c.feitos === c.total} />
      </section>
    </>
  );
}

function Encerramento({ encerrado, completo }: { encerrado: boolean; completo: boolean }) {
  const { leitura, mudarEtapa } = useReuniao();
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const agir = async () => {
    if (!encerrado && !confirmar) return setConfirmar(true);
    setEnviando(true);
    setErro(await mudarEtapa("diagnostico", { status: encerrado ? "em_andamento" : "concluida" }));
    setEnviando(false);
    setConfirmar(false);
  };
  return (
    <>
      <Subtitulo>{encerrado ? "Diagnóstico encerrado" : "Encerrar o diagnóstico"}</Subtitulo>
      <p className={`mt-3 max-w-2xl text-base leading-relaxed ${T.medio}`}>
        {encerrado
          ? `Encerrado em ${diaHora(leitura.etapas.diagnostico.em)}. Marcelo lê as respostas, mas não edita. Reabra se ele precisar completar algo.`
          : `Enquanto a fase estiver aberta, Marcelo pode editar as respostas. Ao encerrar, ele vê um aviso e as respostas ficam só para leitura. Nenhuma outra etapa é liberada por isso.${completo ? "" : " Ainda há perguntas sem resposta."}`}
      </p>
      <Botao className="mt-5" disabled={enviando} onClick={() => void agir()} onBlur={() => setConfirmar(false)}>{enviando ? "Registrando..." : encerrado ? "Reabrir diagnóstico" : confirmar ? "Confirmar encerramento" : "Encerrar diagnóstico"}</Botao>
      {erro && <p role="alert" className="mt-3 border-l-2 border-(--re-fg) pl-3 text-[15px]">{erro}</p>}
    </>
  );
}

// ── Gerenciar etapas ─────────────────────────────────────────────────────────────────────────────

/** O que o cliente passa a ver ao liberar, para a decisão ser consciente. */
const MOSTRA: Record<Exclude<EtapaPortalId, "diagnostico">, string> = {
  planejamento: "Mensagem central, público e oferta prioritários (de Decisões) e o link do mapa mental.",
  roteiros: "Os seis vídeos com conceito, status e link do roteiro.",
  validacao: "Os seis vídeos com link do roteiro. Em aprovação, Marcelo aprova ou pede ajustes em cada um.",
  producao: "Data, horário, local e situação da captação, e o roteiro das quatro horas.",
  pos: "Status e link da prévia de cada vídeo. Em aprovação, Marcelo avalia cada prévia.",
  digital: "Foto, bio, destaques e fixados dos dois perfis (da Vitrine). Em aprovação, Marcelo avalia o conjunto.",
  entrega: "Situação final dos seis vídeos e dos dois perfis.",
  cronograma: "Datas e status de todas as etapas do cronograma, sem os responsáveis.",
};
const APROVAVEIS: EtapaPortalId[] = ["planejamento", "validacao", "pos", "digital"];

const nomeItem = (item: string) => {
  const v = VIDEOS.find((x) => x.id === item);
  return v ? `${v.id} · ${v.titulo}` : "Conjunto da etapa";
};

function LinhaGerencia({ id, titulo, n }: { id: EtapaPortalId; titulo: string; n: string }) {
  const { leitura, mudarEtapa, irPara } = useReuniao();
  const e = leitura.etapas[id];
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const mudar = async (m: { status?: StatusEtapa; acesso?: AcessoEtapa }) => {
    setEnviando(true);
    setErro(await mudarEtapa(id, m));
    setEnviando(false);
  };
  const acessos = Object.fromEntries(Object.entries(ACESSO_ETAPA).filter(([k]) => k !== "aprovacao" || APROVAVEIS.includes(id)));
  const decisoes = [...new Map(leitura.aprovacoes.filter((a) => a.etapa === id).map((a): [string, Aprovacao] => [a.item, a])).values()];
  const diagnostico = id === "diagnostico";
  const statusPossiveis = Object.fromEntries(Object.entries(STATUS_ETAPA).filter(([k]) => k !== "bloqueada" || (!diagnostico && e.acesso === "bloqueada")));
  return (
    <li data-gerencia={id} aria-busy={enviando} className={`grid grid-cols-1 gap-x-10 gap-y-5 border-b py-7 lg:grid-cols-[1fr_24rem] ${LINHA}`}>
      <div className="flex min-w-0 gap-4 sm:gap-6">
        <span className={`${DISPLAY} w-10 shrink-0 text-3xl leading-none tabular-nums`}>{n}</span>
        <div className="min-w-0">
          <h3 className={`${DISPLAY} text-[clamp(1.35rem,2.2vw,1.75rem)] leading-tight`}>{titulo}</h3>
          <p className={`mt-2 max-w-xl text-[15px] leading-relaxed ${T.medio}`}>{diagnostico ? "Sempre visível para Marcelo. Ele edita as respostas até esta fase ser concluída." : `Ao liberar, Marcelo vê: ${MOSTRA[id as keyof typeof MOSTRA].charAt(0).toLowerCase()}${MOSTRA[id as keyof typeof MOSTRA].slice(1)}`}</p>
          {e.liberada_em && <p className={`mt-2 text-[14px] ${T.fraco}`}>Liberada pela equipe em {diaHora(e.liberada_em)}.</p>}
          {decisoes.length > 0 && (
            <ul className="mt-4 space-y-3">
              {decisoes.map((a) => (
                <li key={a.item} className="border-l-2 border-(--re-fg) pl-3 text-[15px] leading-snug">
                  <span className="font-medium">{a.decisao === "aprovado" ? "Aprovado" : "Ajustes pedidos"}</span>: {nomeItem(a.item)}, em {diaHora(a.em)}
                  {a.comentario && <span className={`mt-1 block whitespace-pre-wrap [overflow-wrap:anywhere] ${T.medio}`}>{a.comentario}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <fieldset disabled={enviando} className="min-w-0 space-y-5 pl-14 disabled:opacity-60 sm:pl-16 lg:pl-0">
        <legend className="sr-only">{titulo}</legend>
        {!diagnostico && <SelecaoLivre rotulo="Acesso de Marcelo" opcoes={acessos} valor={e.acesso} mudar={(v) => void mudar({ acesso: v as AcessoEtapa })} chave={`etapa.${id}.acesso`} />}
        {id !== "cronograma" && <SelecaoLivre rotulo="Status da etapa" opcoes={statusPossiveis} valor={e.status} mudar={(v) => void mudar({ status: v as StatusEtapa })} chave={`etapa.${id}.status`} />}
        {diagnostico && <Botao onClick={() => irPara("diagnostico")}>Ler respostas</Botao>}
        {erro && <p role="alert" className="border-l-2 border-(--re-fg) pl-3 text-[15px]">{erro}</p>}
      </fieldset>
    </li>
  );
}

export function GerenciarEtapas() {
  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <p className={`text-lg leading-relaxed ${T.medio}`}>Nada é liberado sozinho. Marcelo só vê o conteúdo de uma etapa depois que você muda o acesso dela aqui, e deixa de ver assim que você bloqueia de novo.</p>
        <Aviso rotulo="O status é visível">Marcelo acompanha o status das oito etapas na página do projeto, mesmo das que ainda estão bloqueadas. Aprovações dele ficam registradas aqui e não mudam os status de produção.</Aviso>
      </div>
      <ol className={`mt-10 border-t ${LINHA}`}>
        {ETAPAS_PORTAL.map((e) => <LinhaGerencia key={e.id} id={e.id} titulo={e.titulo} n={e.id === "cronograma" ? "" : dois(JORNADA.findIndex((j) => j.id === e.id) + 1)} />)}
      </ol>
      <p className={`${ROTULO} mt-6 ${T.fraco}`}>Alterações valem na hora para os dois lados</p>
    </>
  );
}
