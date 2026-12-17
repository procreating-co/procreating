"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { todayISO } from "@/lib/date";
import { DISPLAY, FOCO, LINHA, ReuniaoCtx, Subtitulo, T, dataCompleta, dois, type MudancaEtapa } from "./controles";
import { API, Casca, Indicador, armazemLocal, encerrarAcesso, horaDe, useSecao, type ItemMenu } from "./casca";
import { MODULOS, type ModuloId } from "./conteudo";
import { contarModulo, indicadores, type Leitura, type Registros } from "./estado";
import { Checklist, Mapa, Mercado } from "./modulos-estrategia";
import { DiagnosticoCliente, GerenciarEtapas } from "./modulos-equipe";
import { Captacao, ChecklistFinal, Cronograma, Decisoes, Distribuicao, Videos } from "./modulos-execucao";
import { contarDiagnostico, etapaAtual, porcento, progressoProjeto, type EtapaPortalId } from "./portal";
import { Projeto, type Acao } from "./projeto";
import { Sincronizador, type Resposta } from "./sincronizador";

const INTERVALO_ATUALIZACAO_MS = 30_000;

const transporte = {
  async enviar(itens: Registros, encerrando: boolean): Promise<Resposta> {
    const r = await fetch(`${API}/estado`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itens }),
      keepalive: encerrando,
      signal: encerrando ? undefined : AbortSignal.timeout(15_000),
    });
    return r.ok ? "ok" : r.status === 401 || r.status === 403 ? "expirada" : "erro";
  },
  async buscar(): Promise<Leitura | "expirada" | "erro"> {
    const r = await fetch(`${API}/estado`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (r.status === 401) return "expirada";
    if (!r.ok) return "erro";
    const l = (await r.json()) as Leitura;
    return l.perfil === "equipe" ? l : "expirada";
  },
};

function Perfis() {
  return (
    <>
      <p className={`mb-12 max-w-2xl text-lg leading-relaxed ${T.medio}`}>Checklist interno de configuração da GETESP e de Marcelo Gomes. Os acessos são concedidos pelos mecanismos oficiais da Meta: nunca peça nem registre senhas aqui.</p>
      <Checklist id="digital" titulo="Configuração digital" />
    </>
  );
}

const CONTEUDO: Record<Exclude<ModuloId, "projeto">, () => ReactNode> = {
  diagnostico: () => <DiagnosticoCliente />,
  etapas: () => <GerenciarEtapas />,
  mercado: () => <Mercado />,
  mapa: () => <Mapa />,
  videos: () => <Videos />,
  distribuicao: () => <Distribuicao />,
  perfis: () => <Perfis />,
  captacao: () => <Captacao />,
  cronograma: () => <Cronograma />,
  checklist: () => <ChecklistFinal />,
  decisoes: () => <Decisoes />,
};

function Situacao({ sinc }: { sinc: Sincronizador }) {
  const { situacao, salvoEm } = useSyncExternalStore(sinc.assinar, sinc.ler, sinc.ler);
  if (situacao === "erro") return <Indicador situacao="erro" alerta acao={{ texto: "Tentar novamente", fazer: sinc.tentarAgora }}>Não foi possível salvar.</Indicador>;
  if (situacao === "expirada") return <Indicador situacao="expirada" alerta acao={{ texto: "Entrar de novo", fazer: () => window.location.reload() }}>Sessão expirada. Não salvo.</Indicador>;
  if (situacao === "salvando") return <Indicador situacao="salvando" ativo>Salvando...</Indicador>;
  return <Indicador situacao="salvo">{salvoEm ? `Salvo às ${horaDe(salvoEm)}` : "Salvo"}</Indicador>;
}

/** Números do trabalho interno: não aparecem para o cliente. */
function Acompanhamento({ estado, leitura, irPara }: { estado: Registros; leitura: Leitura; irPara: (m: ModuloId) => void }) {
  const i = indicadores(estado, leitura.respostas);
  const linhas: [string, string, ModuloId][] = [
    ["Perguntas respondidas", `${i.perguntas.feitos} / ${i.perguntas.total}`, "diagnostico"],
    ["Execução interna", `${porcento(i.execucao)}%`, "checklist"],
    ["Decisões finais concluídas", `${i.final.feitos} / ${i.final.total}`, "checklist"],
    ["Vídeos aprovados", `${i.videos.feitos} / ${i.videos.total}`, "videos"],
    ["Etapas do cronograma", `${i.etapas.feitos} / ${i.etapas.total}`, "cronograma"],
    ["Captação", i.captacao, "captacao"],
    ["Aprovações de Marcelo", `${new Set(leitura.aprovacoes.map((a) => a.etapa + a.item)).size}`, "etapas"],
    ["Entrega", dataCompleta(i.entrega), "cronograma"],
  ];
  return (
    <section className="mt-20">
      <Subtitulo>Acompanhamento interno</Subtitulo>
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
  );
}

const IDS = MODULOS.map((m) => m.id);

export function PainelEquipe({ inicial, hoje: hojeInicial }: { inicial: Leitura; hoje: string }) {
  const [sinc] = useState(() => new Sincronizador(inicial, transporte, armazemLocal()));
  const { estado, leitura } = useSyncExternalStore(sinc.assinar, sinc.ler, sinc.ler);
  const [secao, ir] = useSecao(IDS, "projeto");
  const atual = secao as ModuloId;
  const irPara = useCallback((m: ModuloId) => ir(m), [ir]);
  const [hoje, setHoje] = useState(hojeInicial);

  useEffect(() => {
    sinc.restaurar();
    const atualizar = () => {
      if (document.visibilityState !== "visible") return;
      setHoje(todayISO()); // aba aberta de um dia para o outro
      void sinc.atualizar();
    };
    const aoSair = (e: BeforeUnloadEvent) => sinc.temPendencias() && e.preventDefault();
    const despedir = () => sinc.despedir();
    const t = window.setInterval(atualizar, INTERVALO_ATUALIZACAO_MS);
    document.addEventListener("visibilitychange", atualizar);
    window.addEventListener("online", sinc.tentarAgora);
    window.addEventListener("beforeunload", aoSair);
    window.addEventListener("pagehide", despedir);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", atualizar);
      window.removeEventListener("online", sinc.tentarAgora);
      window.removeEventListener("beforeunload", aoSair);
      window.removeEventListener("pagehide", despedir);
    };
  }, [sinc]);

  /** Muda status ou acesso de uma etapa. Devolve a mensagem de erro, ou null se o banco confirmou. */
  const mudarEtapa = useCallback(async (etapa: EtapaPortalId, mudanca: MudancaEtapa): Promise<string | null> => {
    try {
      const r = await fetch(`${API}/etapas`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ etapa, ...mudanca }), signal: AbortSignal.timeout(15_000) });
      if (r.ok) {
        sinc.receber((await r.json()) as Leitura);
        return null;
      }
      return r.status === 401 || r.status === 403 ? "Sessão expirada. A mudança não foi registrada." : "A mudança não foi registrada. Tente novamente.";
    } catch {
      return "Sem conexão. A mudança não foi registrada.";
    }
  }, [sinc]);

  const ctx = useMemo(() => ({ sinc, hoje, irPara, mudarEtapa }), [sinc, hoje, irPara, mudarEtapa]);
  const d = contarDiagnostico(leitura.respostas);
  const completo = d.feitos === d.total;

  const proximaAcao = (): Acao => {
    const et = etapaAtual(leitura.etapas);
    if (!et) return { chamada: "Todas as etapas foram concluídas.", texto: "O portal continua disponível para consulta." };
    if (et.id === "diagnostico") {
      return completo
        ? { chamada: "O diagnóstico está completo.", texto: "Leia as respostas, encerre a fase e inicie o planejamento.", botao: { texto: "Ler o diagnóstico", fazer: () => irPara("diagnostico") } }
        : { chamada: "Aguardando as respostas de Marcelo.", texto: `${d.feitos} de ${d.total} perguntas respondidas até agora.`, botao: { texto: "Ler o diagnóstico", fazer: () => irPara("diagnostico") } };
    }
    return { chamada: `Conduzir: ${et.titulo}.`, texto: leitura.etapas[et.id].acesso === "bloqueada" ? "Marcelo ainda não vê esta etapa. Libere quando o material estiver pronto." : "Etapa liberada para Marcelo. Atualize o status conforme o avanço.", botao: { texto: "Gerenciar etapas", fazer: () => irPara("etapas") } };
  };

  const itens: ItemMenu[] = MODULOS.map((m, k) => ({ id: m.id, titulo: m.titulo, n: dois(k), grupo: m.grupo, contagem: contarModulo(estado, leitura.respostas, m.id) }));

  const sair = async () => {
    if (sinc.temPendencias()) {
      await sinc.enviarFila();
      if (sinc.temPendencias() && !window.confirm("Há alterações que ainda não foram salvas no banco. Sair mesmo assim?")) return;
    }
    await encerrarAcesso();
  };

  return (
    <ReuniaoCtx.Provider value={ctx}>
      <Casca itens={itens} atual={atual} irPara={(id) => irPara(id as ModuloId)} indicador={<Situacao sinc={sinc} />} progresso={progressoProjeto(leitura.etapas, leitura.respostas).percentual} sair={() => void sair()}>
        {atual === "projeto" ? (
          <Projeto
            etapas={leitura.etapas}
            respostas={leitura.respostas}
            entrega={indicadores(estado, leitura.respostas).entrega}
            acao={proximaAcao()}
            abrirSecao={() => irPara("diagnostico")}
            abrirEtapa={(id) => () => irPara(id === "diagnostico" ? "diagnostico" : "etapas")}
          >
            <Acompanhamento estado={estado} leitura={leitura} irPara={irPara} />
          </Projeto>
        ) : (
          CONTEUDO[atual]()
        )}
      </Casca>
    </ReuniaoCtx.Provider>
  );
}
