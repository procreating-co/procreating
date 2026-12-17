"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, Check, Lock, Plus } from "lucide-react";
import { Aviso, Barra, Botao, CAMPO, Contador, DISPLAY, FOCO, LINHA, Quadro, ROTULO, Subtitulo, T, dois } from "./base";
import { API, Casca, Indicador, armazemLocal, diaHora, encerrarAcesso, horaDe, useSecao, type ItemMenu } from "./casca";
import {
  ETAPAS_PORTAL, JORNADA, PERGUNTAS_IDS, SECOES, STATUS_ETAPA, TEXTO_MAX, contarDiagnostico, contarSecao, etapaAtual, primeiraPendente,
  progressoProjeto, respondida, secaoDaPergunta, ultimaDecisao,
  type Aprovacao, type EtapaPortalId, type LeituraCliente, type Pergunta, type Secao, type Vista,
} from "./portal";
import { Projeto, type Acao } from "./projeto";
import { FilaRespostas, type RetornoEnvio, type RetratoRespostas, type TransporteRespostas } from "./respostas";

const INTERVALO_ATUALIZACAO_MS = 30_000;
/** Limite dos navegadores para requisições que sobrevivem ao fechamento da página: 64 KB. */
const KEEPALIVE_MAX_BYTES = 60_000;

const transporte: TransporteRespostas = {
  async enviar(itens) {
    const corpo = JSON.stringify({ itens });
    let r: Response;
    try {
      r = await fetch(`${API}/respostas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: corpo,
        keepalive: new Blob([corpo]).size < KEEPALIVE_MAX_BYTES,
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      return { situacao: "offline" };
    }
    if (r.status === 401 || r.status === 403) return { situacao: "expirada" };
    if (r.status === 409) return { situacao: "encerrado" };
    return r.ok ? ((await r.json()) as RetornoEnvio) : { situacao: "erro" };
  },
  async buscar() {
    const r = await fetch(`${API}/estado`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (r.status === 401) return "expirada";
    if (!r.ok) return "erro";
    const l = (await r.json()) as LeituraCliente;
    return l.perfil === "cliente" ? l : "expirada";
  },
};

// ── Perguntas ────────────────────────────────────────────────────────────────────────────────────

/**
 * Altura acompanha o texto sem medir nem zerar a altura (o que faria a página pular no celular): um
 * espelho invisível com o mesmo texto define o tamanho da célula, e o campo a preenche.
 */
function CampoResposta({ id, valor, mudar, sair, rotulo, descricao, somenteLeitura }: {
  id: string; valor: string; mudar: (v: string) => void; sair: () => void; rotulo: string; descricao: string; somenteLeitura: boolean;
}) {
  const forma = "col-start-1 row-start-1 min-h-40 w-full min-w-0 whitespace-pre-wrap border p-4 text-lg leading-relaxed [overflow-wrap:anywhere] sm:p-5";
  return (
    <div className="grid grid-cols-1">
      <div aria-hidden="true" className={`${forma} invisible border-transparent`}>{`${valor}\n​`}</div>
      <textarea
        id={id}
        value={valor}
        onChange={(e) => mudar(e.target.value)}
        onBlur={sair}
        readOnly={somenteLeitura}
        maxLength={TEXTO_MAX}
        placeholder={somenteLeitura ? "Sem resposta" : "Escreva sua resposta..."}
        aria-label={rotulo}
        aria-describedby={descricao}
        autoCapitalize="sentences"
        className={`${forma} resize-none overflow-hidden rounded-none border-(color:--re-fg)/35 bg-transparent outline-none transition-colors placeholder:text-(color:--re-fg)/55 hover:border-(--re-fg) focus:border-(--re-fg) focus-visible:shadow-[inset_0_0_0_1px_var(--re-fg)]`}
      />
    </div>
  );
}

function textoSituacao(r: RetratoRespostas, id: string) {
  if (!r.pendentes.has(id)) {
    const em = r.leitura.respostas[id]?.em;
    return em ? `Salvo automaticamente. Última alteração em ${diaHora(em)}.` : "O que você escrever é salvo automaticamente.";
  }
  const local = r.guardadoLocal ? "A resposta está guardada neste aparelho e será enviada sozinha." : "Mantenha esta página aberta até a conexão voltar.";
  switch (r.situacao) {
    case "offline": return `Sem conexão. ${local}`;
    case "erro": return `Não foi possível sincronizar. ${local}`;
    case "expirada": return r.guardadoLocal ? "Sessão expirada. A resposta está guardada neste aparelho: entre de novo para enviar." : "Sessão expirada. Copie a resposta antes de entrar de novo.";
    case "encerrado": return "O diagnóstico foi encerrado antes desta alteração ser enviada. Fale com a Procreating para reabrir.";
    default: return "Salvando...";
  }
}

function ItemPergunta({ n, p, aberta, alternar, proxima, fila, r, encerrado }: {
  n: number; p: Pergunta; aberta: boolean; alternar: () => void; proxima: { texto: string; ir: () => void }; fila: FilaRespostas; r: RetratoRespostas; encerrado: boolean;
}) {
  const id = useId();
  const texto = r.textos[p.id]?.texto ?? "";
  const ok = respondida(r.textos, p.id);
  const conflito = r.conflitos[p.id];
  return (
    <li id={`pergunta-${p.id}`} data-pergunta={p.id} className={`scroll-mt-20 border-b lg:scroll-mt-6 ${LINHA} ${aberta ? "bg-(--re-fg)/[0.04]" : ""}`}>
      <div className="px-1 py-5 sm:px-4 sm:py-6">
        <h2>
          <button type="button" onClick={alternar} aria-expanded={aberta} aria-controls={`${id}-painel`} className={`group flex w-full items-start gap-4 text-left sm:gap-6 ${FOCO}`}>
            <span className={`${DISPLAY} w-11 shrink-0 text-[clamp(2rem,4vw,3.4rem)] leading-[0.95] sm:w-20 ${ok || aberta ? "" : "text-transparent [-webkit-text-stroke:1px_var(--re-fg)]"}`}>{dois(n)}</span>
            <span className="min-w-0 flex-1">
              <span className={`${DISPLAY} block text-[clamp(1.25rem,2.1vw,1.75rem)] leading-[1.18]`}>{p.texto}</span>
              {!aberta && ok && <span className={`mt-2 line-clamp-2 text-base leading-relaxed [overflow-wrap:anywhere] ${T.fraco}`}>{texto.trim()}</span>}
            </span>
            <span aria-hidden="true" className={`mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:size-10 ${aberta ? "rotate-45 border-(--re-fg) bg-(--re-fg) text-(color:--re-bg)" : ok ? "border-(--re-fg)" : "border-(color:--re-fg)/30 group-hover:border-(--re-fg)"}`}>
              {ok && !aberta ? <Check className="size-4" /> : <Plus className="size-4" />}
            </span>
            <span className="sr-only">{ok ? "Respondida" : "Não respondida"}</span>
          </button>
        </h2>
        {aberta && (
          <div id={`${id}-painel`} className="pt-4 sm:pl-[6.5rem]">
            <p id={`${id}-apoio`} className={`max-w-2xl text-base leading-relaxed sm:text-lg ${T.medio}`}>{p.apoio}</p>
            <div className="mt-5">
              <CampoResposta id={`${id}-campo`} valor={texto} rotulo={p.texto} descricao={`${id}-apoio`} somenteLeitura={encerrado} mudar={(v) => fila.definir(p.id, v)} sair={fila.enviarAgora} />
            </div>
            {conflito && (
              <div role="alert" className="mt-4 border border-(--re-fg) p-4 sm:p-5">
                <p className="text-base font-medium">Esta resposta também foi alterada em outro aparelho, em {diaHora(conflito.em)}.</p>
                <p className={`mt-1 text-[15px] ${T.medio}`}>Nada foi apagado. Compare com o texto acima e escolha qual fica.</p>
                <p className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap border-l-2 border-(--re-fg) pl-4 text-base leading-relaxed [overflow-wrap:anywhere]">{conflito.texto || "(resposta vazia)"}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Botao onClick={() => fila.resolver(p.id, "esta")}>Manter a deste aparelho</Botao>
                  <Botao onClick={() => fila.resolver(p.id, "outra")}>Usar a do outro aparelho</Botao>
                </div>
              </div>
            )}
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <p className={`max-w-md text-[14px] leading-snug ${r.pendentes.has(p.id) ? T.forte : T.fraco}`} data-salvamento={r.pendentes.has(p.id) ? r.situacao : "salvo"}>{conflito ? "Aguardando sua escolha." : textoSituacao(r, p.id)}</p>
              <Botao onClick={proxima.ir} className="w-full shrink-0 max-sm:min-h-12 sm:w-auto">
                {proxima.texto}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Botao>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

const Encerrado = ({ em }: { em: number }) => (
  <div className="mb-8">
    <Aviso rotulo="Diagnóstico encerrado">A Procreating encerrou esta fase em {diaHora(em)}. Suas respostas continuam disponíveis para leitura. Se precisar mudar algo, fale com a equipe.</Aviso>
  </div>
);

function TelaSecao({ secao, aberta, abrir, fila, r }: { secao: Secao; aberta: string | null; abrir: (id: string | null) => void; fila: FilaRespostas; r: RetratoRespostas }) {
  const c = contarSecao(r.textos, secao);
  const encerrado = r.leitura.etapas.diagnostico.status === "concluida";
  const seguinte = (id: string) => {
    const prox = PERGUNTAS_IDS[PERGUNTAS_IDS.indexOf(id) + 1];
    if (!prox) return { texto: "Revisar minhas respostas", ir: () => abrir("revisar") };
    return { texto: secao.perguntas.some((p) => p.id === prox) ? "Próxima pergunta" : "Próxima seção", ir: () => abrir(prox) };
  };
  return (
    <>
      {encerrado && <Encerrado em={r.leitura.etapas.diagnostico.em} />}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className={`max-w-xl text-lg leading-relaxed ${T.medio}`}>{secao.texto}</p>
        <Contador c={c} rotulo="respondidas" />
      </div>
      <Barra c={c} className="mt-4" />
      {secao.id === "execucao" && <p className={`my-5 text-[15px] leading-relaxed ${T.medio}`}>Por segurança, não escreva senhas, códigos de recuperação ou dados de acesso em nenhuma resposta.</p>}
      <ol>
        {secao.perguntas.map((p, k) => (
          <ItemPergunta key={p.id} n={k + 1} p={p} aberta={aberta === p.id} alternar={() => abrir(aberta === p.id ? null : p.id)} proxima={seguinte(p.id)} fila={fila} r={r} encerrado={encerrado} />
        ))}
      </ol>
    </>
  );
}

function Revisar({ r, abrir }: { r: RetratoRespostas; abrir: (id: string) => void }) {
  const d = contarDiagnostico(r.textos);
  const encerrado = r.leitura.etapas.diagnostico.status === "concluida";
  const completo = d.feitos === d.total;
  return (
    <>
      {encerrado && <Encerrado em={r.leitura.etapas.diagnostico.em} />}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className={`max-w-xl text-lg leading-relaxed ${T.medio}`}>
          {encerrado
            ? "Todas as suas respostas, na ordem do diagnóstico."
            : completo
              ? "Seu diagnóstico está completo. Nossa equipe já pode iniciar a próxima etapa. Você ainda pode editar até a Procreating encerrar esta fase."
              : "Releia tudo de uma vez. Toque em editar para completar ou mudar uma resposta."}
        </p>
        <Contador c={d} rotulo="respondidas" />
      </div>
      <Barra c={d} className="mt-4" />
      {SECOES.map((s, k) => (
        <section key={s.id} className="mt-14">
          <Subtitulo lado={<Contador c={contarSecao(r.textos, s)} rotulo="respondidas" />}>{dois(k + 1)} {s.titulo}</Subtitulo>
          <ol className={`mt-5 border-t ${LINHA}`}>
            {s.perguntas.map((p) => {
              const ok = respondida(r.textos, p.id);
              return (
                <li key={p.id} className={`grid grid-cols-1 gap-x-8 gap-y-2 border-b py-5 md:grid-cols-[1fr_auto] ${LINHA}`}>
                  <div className="min-w-0 max-w-3xl">
                    <h3 className="text-lg font-medium leading-snug">{p.texto}</h3>
                    <p className={`mt-2 whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere] ${ok ? T.medio : T.fraco}`}>{ok ? r.textos[p.id].texto : "Ainda sem resposta."}</p>
                  </div>
                  {!encerrado && (
                    <button type="button" onClick={() => abrir(p.id)} className={`min-h-11 justify-self-start text-[15px] underline decoration-(--re-fg)/30 underline-offset-4 hover:decoration-(--re-fg) ${FOCO}`}>
                      {ok ? "Editar" : "Responder"}
                      <span className="sr-only">: {p.texto}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}

// ── Etapas ───────────────────────────────────────────────────────────────────────────────────────

function Decidir({ etapa, item, decisao, liberada, receber }: { etapa: EtapaPortalId; item: Vista["aprovar"][number]; decisao: Aprovacao | null; liberada: boolean; receber: () => Promise<void> }) {
  const id = useId();
  const [ajustes, setAjustes] = useState(false);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const enviar = async (d: Aprovacao["decisao"]) => {
    if (d === "ajustes" && !comentario.trim()) return setErro("Descreva o que precisa mudar.");
    setEnviando(true);
    setErro(null);
    try {
      const r = await fetch(`${API}/aprovacoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ etapa, item: item.item, decisao: d, comentario: d === "ajustes" ? comentario : "" }),
        signal: AbortSignal.timeout(15_000),
      });
      if (r.ok) {
        await receber();
        setAjustes(false);
        setComentario("");
      } else {
        setErro(r.status === 403 ? "Esta etapa não está aberta para aprovação no momento." : r.status === 401 ? "Sessão expirada. Entre de novo para registrar." : "Não foi registrado. Tente novamente.");
      }
    } catch {
      setErro("Sem conexão. Sua decisão não foi registrada.");
    }
    setEnviando(false);
  };
  return (
    <li data-aprovar={item.item} className={`border-b py-6 ${LINHA}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h3 className="text-lg font-medium leading-snug">{item.titulo}</h3>
          <p className={`mt-1 text-[15px] ${decisao ? T.forte : T.fraco}`}>{decisao ? `${decisao.decisao === "aprovado" ? "Aprovado" : "Ajustes solicitados"} em ${diaHora(decisao.em)}.` : "Aguardando sua avaliação."}</p>
          {decisao?.comentario && <p className={`mt-2 max-w-2xl whitespace-pre-wrap text-[15px] leading-relaxed [overflow-wrap:anywhere] ${T.medio}`}>{decisao.comentario}</p>}
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className={`mt-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] underline underline-offset-4 ${FOCO}`}>
              Abrir material
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
        {liberada && (
          <div className="flex flex-wrap gap-3">
            {decisao?.decisao !== "aprovado" && <Botao disabled={enviando} onClick={() => void enviar("aprovado")}>Aprovar</Botao>}
            <Botao disabled={enviando} aria-expanded={ajustes} onClick={() => setAjustes((a) => !a)}>Solicitar ajustes</Botao>
          </div>
        )}
      </div>
      {liberada && ajustes && (
        <div className="mt-4 max-w-2xl">
          <label htmlFor={id} className={`${ROTULO} ${T.fraco}`}>O que precisa mudar</label>
          <textarea id={id} rows={4} maxLength={5000} value={comentario} onChange={(e) => setComentario(e.target.value)} className={`${CAMPO} mt-1 leading-relaxed`} />
          <Botao className="mt-4" disabled={enviando} onClick={() => void enviar("ajustes")}>{enviando ? "Enviando..." : "Enviar pedido de ajustes"}</Botao>
        </div>
      )}
      {erro && <p role="alert" className="mt-3 border-l-2 border-(--re-fg) pl-3 text-[15px]">{erro}</p>}
    </li>
  );
}

function TelaEtapa({ id, leitura, receber }: { id: EtapaPortalId; leitura: LeituraCliente; receber: () => Promise<void> }) {
  const e = leitura.etapas[id];
  const texto = JORNADA.find((j) => j.id === id)?.texto ?? "Datas e situação de cada etapa do projeto.";
  const vista = leitura.vistas[id];
  if (e.acesso === "bloqueada" || !vista) {
    const preparando = e.status !== "bloqueada" && e.status !== "disponivel";
    return (
      <div data-bloqueada={id}>
        <p className={`max-w-2xl text-lg leading-relaxed ${T.medio}`}>{texto}</p>
        <div className={`mt-10 flex items-center gap-5 border-y py-9 ${LINHA}`}>
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-(color:--re-fg)/40">
            <Lock className="size-5" aria-hidden="true" />
          </span>
          <p className={`${DISPLAY} text-[clamp(1.35rem,2.4vw,1.9rem)] leading-tight`}>{preparando ? "Estamos preparando esta etapa." : "Esta etapa será liberada conforme avançamos no projeto."}</p>
        </div>
      </div>
    );
  }
  const decididos = vista.aprovar.some((a) => ultimaDecisao(leitura.aprovacoes, id, a.item));
  return (
    <div data-liberada={id}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className={`max-w-2xl text-lg leading-relaxed ${T.medio}`}>{texto}</p>
        {id !== "cronograma" && <p className={`${ROTULO} border border-(--re-fg)/40 px-3 py-2`}>{STATUS_ETAPA[e.status]}</p>}
      </div>
      {vista.aprovar.length > 0 && (e.acesso === "aprovacao" || decididos) && (
        <section className="mt-12">
          <Subtitulo>{e.acesso === "aprovacao" ? "Sua aprovação" : "Aprovações registradas"}</Subtitulo>
          {e.acesso === "aprovacao" && <p className={`mt-3 max-w-2xl text-[15px] leading-relaxed ${T.medio}`}>Avalie cada item. Sua decisão fica registrada com data e você pode mudar enquanto a etapa estiver aberta.</p>}
          <ul className={`mt-5 border-t ${LINHA}`}>
            {vista.aprovar.map((a) => (
              <Decidir key={a.item} etapa={id} item={a} decisao={ultimaDecisao(leitura.aprovacoes, id, a.item)} liberada={e.acesso === "aprovacao"} receber={receber} />
            ))}
          </ul>
        </section>
      )}
      {vista.blocos.map((b) => (
        <section key={b.titulo} className="mt-12">
          <Subtitulo>{b.titulo}</Subtitulo>
          {b.texto && <p className={`mt-3 max-w-2xl text-base leading-relaxed ${T.medio}`}>{b.texto}</p>}
          {b.linhas.length > 0 && (
            <ul className={`mt-5 border-t ${LINHA}`}>
              {b.linhas.map((l) => (
                <li key={l.rotulo + l.titulo} className={`flex items-start gap-4 border-b py-5 sm:gap-6 ${LINHA}`}>
                  {l.feito !== undefined && <Quadro marcado={l.feito} />}
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-8 gap-y-1.5 md:grid-cols-[1fr_auto] md:items-baseline">
                    <div className="min-w-0">
                      {l.rotulo && <p className={`${DISPLAY} mb-2 text-2xl leading-none tabular-nums`}>{l.rotulo}</p>}
                      <p className="text-lg leading-snug">
                        {l.titulo}
                        {l.feito !== undefined && <span className="sr-only">{l.feito ? ": concluído" : ": pendente"}</span>}
                      </p>
                      {l.texto && <p className={`mt-1 max-w-2xl text-base leading-relaxed [overflow-wrap:anywhere] ${T.medio}`}>{l.texto}</p>}
                      {l.link && (
                        <a href={l.link.url} target="_blank" rel="noopener noreferrer" className={`mt-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] underline underline-offset-4 ${FOCO}`}>
                          {l.link.texto}
                          <span className="sr-only">: {l.titulo}</span>
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    {l.lado && <p className={`text-base tabular-nums [overflow-wrap:anywhere] ${T.medio}`}>{l.lado}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

// ── Painel ───────────────────────────────────────────────────────────────────────────────────────

const POSTERIORES = ETAPAS_PORTAL.filter((e) => e.id !== "diagnostico");
const IDS = ["projeto", ...SECOES.map((s) => s.id), "revisar", ...POSTERIORES.map((e) => `etapa-${e.id}`)];

function Situacao({ fila, r, irAoConflito }: { fila: FilaRespostas; r: RetratoRespostas; irAoConflito: () => void }) {
  switch (r.situacao) {
    case "expirada": return <Indicador situacao="expirada" alerta acao={{ texto: "Entrar de novo", fazer: () => window.location.reload() }}>Sessão expirada</Indicador>;
    case "offline": return <Indicador situacao="offline" alerta acao={{ texto: "Tentar agora", fazer: fila.enviarAgora }}>Sem conexão</Indicador>;
    case "erro": return <Indicador situacao="erro" alerta acao={{ texto: "Tentar agora", fazer: fila.enviarAgora }}>Não foi possível sincronizar</Indicador>;
    case "conflito": return <Indicador situacao="conflito" alerta acao={{ texto: "Escolher", fazer: irAoConflito }}>Duas versões</Indicador>;
    case "encerrado": return <Indicador situacao="encerrado" alerta>Alteração não enviada</Indicador>;
    case "salvando": return <Indicador situacao="salvando" ativo>Salvando...</Indicador>;
    default: return <Indicador situacao="salvo">{r.salvoEm ? `Salvo às ${horaDe(r.salvoEm)}` : "Salvo"}</Indicador>;
  }
}

export function PainelCliente({ inicial }: { inicial: LeituraCliente }) {
  const [fila] = useState(() => new FilaRespostas(inicial, transporte, armazemLocal()));
  const r = useSyncExternalStore(fila.assinar, fila.ler, fila.ler);
  const [atual, irPara] = useSecao(IDS, "projeto");
  const [escolhida, setEscolhida] = useState<{ secao: string; id: string | null } | null>(null);
  const [entrada, setEntrada] = useState<{ secao: string; id: string } | null>(null);
  const alvo = useRef<string | null>(null);
  const { leitura, textos } = r;

  useEffect(() => {
    fila.restaurar();
    const atualizar = () => {
      if (document.visibilityState === "visible") void fila.atualizar();
    };
    const visibilidade = () => {
      if (document.visibilityState === "hidden") return fila.despedir(); // no celular, é o último aviso antes de a aba ser descartada
      fila.enviarAgora();
      atualizar();
    };
    const aoSair = (e: BeforeUnloadEvent) => {
      const s = fila.ler();
      if (fila.temPendencias() && (!s.guardadoLocal || s.situacao === "offline" || s.situacao === "erro")) e.preventDefault();
    };
    const t = window.setInterval(atualizar, INTERVALO_ATUALIZACAO_MS);
    document.addEventListener("visibilitychange", visibilidade);
    window.addEventListener("online", fila.enviarAgora);
    window.addEventListener("pagehide", fila.despedir);
    window.addEventListener("beforeunload", aoSair);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", visibilidade);
      window.removeEventListener("online", fila.enviarAgora);
      window.removeEventListener("pagehide", fila.despedir);
      window.removeEventListener("beforeunload", aoSair);
    };
  }, [fila]);

  // Ao entrar numa seção abre a primeira pergunta sem resposta, e ela fica fixa enquanto a pessoa estiver lá.
  const secao = SECOES.find((s) => s.id === atual);
  if (secao && entrada?.secao !== secao.id) {
    setEntrada({ secao: secao.id, id: (secao.perguntas.find((p) => !respondida(textos, p.id)) ?? secao.perguntas[0]).id });
  }
  const aberta = !secao ? null : escolhida?.secao === secao.id ? escolhida.id : entrada?.secao === secao.id ? entrada.id : null;

  const abrirPergunta = (id: string | null) => {
    if (id === "revisar") return irPara("revisar");
    alvo.current = id;
    if (!id) return setEscolhida(secao ? { secao: secao.id, id: null } : null);
    const s = secaoDaPergunta(id)!;
    setEscolhida({ secao: s.id, id });
    irPara(s.id);
  };
  // Leva à pergunta escolhida: rola até ela e põe o cursor no campo.
  useLayoutEffect(() => {
    if (!alvo.current || aberta !== alvo.current) return;
    const li = document.getElementById(`pergunta-${alvo.current}`);
    li?.scrollIntoView({ block: "start", behavior: "instant" });
    const campo = li?.querySelector("textarea");
    campo?.focus({ preventScroll: true });
    campo?.setSelectionRange(campo.value.length, campo.value.length); // continua de onde o texto parou
  }, [aberta, atual]);

  const abrirSecao = (id: string) => {
    setEscolhida(null);
    setEntrada(null);
    alvo.current = null;
    irPara(id);
  };
  const navegar = (id: string) => (SECOES.some((s) => s.id === id) ? abrirSecao(id) : irPara(id));

  const d = contarDiagnostico(textos);
  const pendente = primeiraPendente(textos);
  const encerrado = leitura.etapas.diagnostico.status === "concluida";
  const comecou = d.feitos > 0;
  const continuar = () => abrirPergunta(pendente ?? PERGUNTAS_IDS[0]);

  const proximaAcao = (): Acao => {
    if (!encerrado && pendente) {
      return {
        chamada: comecou ? "Continue seu diagnóstico." : "Primeiro passo: complete seu diagnóstico.",
        texto: comecou
          ? `${d.total - d.feitos === 1 ? "Falta 1" : `Faltam ${d.total - d.feitos}`} de ${d.total} perguntas. Você pode parar e voltar quando quiser.`
          : `São ${d.total} perguntas em seis seções. Responda no seu ritmo: tudo é salvo sozinho e você continua quando quiser.`,
        botao: { texto: comecou ? "Continuar de onde parei" : "Começar o diagnóstico", fazer: continuar },
      };
    }
    const aprovar = POSTERIORES.find((e) => leitura.etapas[e.id].acesso === "aprovacao" && leitura.vistas[e.id]?.aprovar.some((a) => !ultimaDecisao(leitura.aprovacoes, e.id, a.item)));
    if (aprovar) return { chamada: `Sua aprovação: ${aprovar.titulo}.`, texto: "Há itens liberados aguardando sua avaliação.", botao: { texto: "Avaliar agora", fazer: () => irPara(`etapa-${aprovar.id}`) } };
    const espera = JORNADA.find((j) => j.id !== "diagnostico" && leitura.etapas[j.id].status === "aguardando_cliente");
    if (espera) {
      const visivel = leitura.etapas[espera.id].acesso !== "bloqueada";
      return {
        chamada: "Precisamos de um retorno seu.",
        texto: `A etapa ${espera.titulo} está aguardando você. ${visivel ? "Veja o que já está disponível." : "A equipe da Procreating vai falar com você."}`,
        botao: visivel ? { texto: "Abrir etapa", fazer: () => irPara(`etapa-${espera.id}`) } : undefined,
      };
    }
    if (!encerrado) {
      return {
        chamada: "Seu diagnóstico está completo.",
        texto: "Nossa equipe já pode iniciar a próxima etapa. Você pode revisar e editar até encerrarmos esta fase.",
        botao: { texto: "Revisar minhas respostas", fazer: () => irPara("revisar") },
      };
    }
    const et = etapaAtual(leitura.etapas);
    return et
      ? { chamada: "Nenhuma ação sua no momento.", texto: `A etapa ${et.titulo} está com a Procreating. Avisaremos quando precisarmos de você.` }
      : { chamada: "Todas as etapas foram concluídas.", texto: "O material liberado continua disponível aqui para consulta." };
  };

  const itens: ItemMenu[] = [
    { id: "projeto", titulo: "Projeto", n: "00", grupo: "" },
    ...SECOES.map((s, k) => ({ id: s.id, titulo: s.titulo, n: dois(k + 1), grupo: "Diagnóstico", contagem: contarSecao(textos, s) })),
    { id: "revisar", titulo: "Revisar Respostas", n: "", grupo: "Diagnóstico", contagem: d },
    ...POSTERIORES.map((e) => ({
      id: `etapa-${e.id}`,
      titulo: e.titulo,
      n: e.id === "cronograma" ? "" : dois(JORNADA.findIndex((j) => j.id === e.id) + 1),
      grupo: "Etapas do projeto",
      bloqueada: leitura.etapas[e.id].acesso === "bloqueada",
    })),
  ];

  const sair = async () => {
    if (fila.temPendencias()) {
      await fila.enviar();
      if (fila.temPendencias() && !window.confirm("Há respostas que ainda não chegaram ao servidor. Elas continuam guardadas neste aparelho. Sair mesmo assim?")) return;
    }
    await encerrarAcesso();
  };
  const etapaId = atual.startsWith("etapa-") ? (atual.slice(6) as EtapaPortalId) : null;

  return (
    <Casca
      itens={itens}
      atual={atual}
      irPara={navegar}
      sair={() => void sair()}
      progresso={progressoProjeto(leitura.etapas, textos).percentual}
      indicador={<Situacao fila={fila} r={r} irAoConflito={() => abrirPergunta(Object.keys(r.conflitos)[0])} />}
      manterFoco={() => {
        const ficar = alvo.current !== null && secao !== undefined;
        alvo.current = null;
        return ficar;
      }}
    >
      {atual === "projeto" && (
        <Projeto
          etapas={leitura.etapas}
          respostas={textos}
          entrega={leitura.entrega}
          acao={proximaAcao()}
          abrirSecao={abrirSecao}
          abrirEtapa={(id) => {
            if (id === "diagnostico") return encerrado || !pendente ? () => irPara("revisar") : continuar;
            return leitura.etapas[id].acesso !== "bloqueada" ? () => irPara(`etapa-${id}`) : null;
          }}
          avisoDiagnostico={!encerrado && !pendente ? "Seu diagnóstico está completo. Nossa equipe já pode iniciar a próxima etapa." : null}
          acoesDiagnostico={comecou && (
            <>
              {!encerrado && pendente && <Botao onClick={continuar}>Continuar de onde parei</Botao>}
              <Botao onClick={() => irPara("revisar")}>Revisar minhas respostas</Botao>
            </>
          )}
        />
      )}
      {secao && <TelaSecao secao={secao} aberta={aberta} abrir={abrirPergunta} fila={fila} r={r} />}
      {atual === "revisar" && <Revisar r={r} abrir={abrirPergunta} />}
      {etapaId && <TelaEtapa id={etapaId} leitura={leitura} receber={() => fila.atualizar()} />}
    </Casca>
  );
}
