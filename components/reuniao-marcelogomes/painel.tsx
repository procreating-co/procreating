"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowRight, Menu, X } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { SectionLabel } from "@/components/proposal-restaurantes/primitives";
import { todayISO } from "@/lib/date";
import { MODULOS, type ModuloId } from "./conteudo";
import { contarModulo, indicadores, type Registros } from "./estado";
import { Barra, DISPLAY, ReuniaoCtx, dois } from "./controles";
import { Sincronizador, type Leitura, type Resposta } from "./sincronizador";
import { Comunicacao, Conducao, Mapa, Mercado, Perguntas, Produtos, VisaoGeral } from "./modulos-diagnostico";
import { Captacao, ChecklistFinal, Cronograma, Decisoes, Distribuicao, Videos } from "./modulos-execucao";

const API = "/api/reuniao-estrategica";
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
    return r.ok ? "ok" : r.status === 401 ? "expirada" : "erro";
  },
  async buscar(): Promise<Leitura | "expirada" | "erro"> {
    const r = await fetch(`${API}/estado`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    return r.ok ? ((await r.json()) as Leitura) : r.status === 401 ? "expirada" : "erro";
  },
};

const CONTEUDO: Record<ModuloId, () => ReactNode> = {
  "visao-geral": () => <VisaoGeral />,
  conducao: () => <Conducao />,
  posicionamento: () => <Perguntas key="posicionamento" grupo="posicionamento" />,
  publicos: () => <Perguntas key="publicos" grupo="publicos" />,
  produtos: () => <Produtos />,
  comunicacao: () => <Comunicacao />,
  mercado: () => <Mercado />,
  mapa: () => <Mapa />,
  videos: () => <Videos />,
  distribuicao: () => <Distribuicao />,
  captacao: () => <Captacao />,
  cronograma: () => <Cronograma />,
  checklist: () => <ChecklistFinal />,
  decisoes: () => <Decisoes />,
};

const tons = {
  escuro: { ["--re-fg" as string]: "#ffffff", ["--re-bg" as string]: "#0a0a0a", colorScheme: "dark" as const },
  claro: { ["--re-fg" as string]: "#0a0a0a", ["--re-bg" as string]: "#f4f3f1", colorScheme: "light" as const },
};

const moduloDoHash = (): ModuloId => MODULOS.find((m) => `#${m.id}` === window.location.hash)?.id ?? "visao-geral";
const assinarHash = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};

function Situacao({ sinc }: { sinc: Sincronizador }) {
  const { situacao, salvoEm } = useSyncExternalStore(sinc.assinar, sinc.ler, sinc.ler);
  const hora = salvoEm ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(salvoEm) : null;
  if (situacao === "erro" || situacao === "expirada") {
    return (
      <div role="alert" data-situacao={situacao} className="bg-white px-3 py-2 text-[13px] leading-snug text-black">
        <p className="font-medium">{situacao === "erro" ? "Não foi possível salvar." : "Sessão expirada. Não salvo."}</p>
        <button type="button" onClick={situacao === "erro" ? sinc.tentarAgora : () => window.location.reload()} className="mt-0.5 min-h-7 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black">
          {situacao === "erro" ? "Tentar novamente" : "Entrar de novo"}
        </button>
      </div>
    );
  }
  return (
    <p role="status" data-situacao={situacao} className="flex items-center gap-2 text-[13px] text-white/75">
      <span aria-hidden="true" className={`size-2 rounded-full border border-white ${situacao === "salvo" ? "bg-white" : "motion-safe:animate-pulse"}`} />
      {situacao === "salvando" ? "Salvando..." : hora ? `Salvo às ${hora}` : "Salvo"}
    </p>
  );
}

function ListaModulos({ atual, estado, irPara }: { atual: ModuloId; estado: Registros; irPara: (m: ModuloId) => void }) {
  return (
    <ol>
      {MODULOS.map((m, k) => {
        const c = contarModulo(estado, m.id);
        const ativo = m.id === atual;
        return (
          <li key={m.id}>
            <a
              href={`#${m.id}`}
              aria-current={ativo ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                irPara(m.id);
              }}
              className={`flex min-h-11 items-center gap-3 px-5 text-[14px] leading-tight transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white lg:min-h-[2.4rem] ${ativo ? "bg-white text-black" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              <span className="w-5 shrink-0 tabular-nums opacity-65">{dois(k)}</span>
              <span className="min-w-0 flex-1">{m.titulo}</span>
              {c && (
                <span className="shrink-0 text-[12px] tabular-nums opacity-75">
                  <span className="sr-only">concluídos: </span>{c.feitos}/{c.total}
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function PainelReuniao({ inicial, hoje: hojeInicial }: { inicial: Leitura; hoje: string }) {
  const [sinc] = useState(() => new Sincronizador(inicial, transporte, typeof window === "undefined" ? null : {
    getItem: (k) => window.localStorage.getItem(k),
    setItem: (k, v) => window.localStorage.setItem(k, v),
    removeItem: (k) => window.localStorage.removeItem(k),
    chaves: () => Object.keys(window.localStorage),
  }));
  const { estado } = useSyncExternalStore(sinc.assinar, sinc.ler, sinc.ler);
  const atual = useSyncExternalStore(assinarHash, moduloDoHash, () => "visao-geral" as ModuloId);
  const [menu, setMenu] = useState(false);
  const [hoje, setHoje] = useState(hojeInicial);
  const principal = useRef<HTMLElement>(null);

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

  const irPara = useCallback((m: ModuloId) => {
    setMenu(false);
    if (moduloDoHash() !== m) window.location.hash = m;
  }, []);

  // Ao trocar de módulo: volta ao topo e leva o foco ao título (teclado e leitor de tela).
  const primeiro = useRef(true);
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false;
      if (atual === "visao-geral") return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    principal.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [atual]);

  const ctx = useMemo(() => ({ sinc, hoje, irPara }), [sinc, hoje, irPara]);
  const n = MODULOS.findIndex((m) => m.id === atual);
  const escuro = n % 2 === 0;
  const ind = indicadores(estado);
  const [anterior, proximo] = [MODULOS[n - 1], MODULOS[n + 1]];

  const sair = async () => {
    if (sinc.temPendencias()) {
      await sinc.enviarFila();
      if (sinc.temPendencias() && !window.confirm("Há alterações que ainda não foram salvas no banco. Sair mesmo assim?")) return;
    }
    await fetch(`${API}/acesso`, { method: "DELETE" }).catch(() => null);
    window.location.reload();
  };

  const marca = (
    <span className="flex items-center gap-2.5 text-white">
      <ProcreatingMark className="size-5" />
      <span className="text-[11px] font-medium uppercase tracking-[0.26em]">Procreating Co.</span>
    </span>
  );
  const rodapeMenu = (
    <div className="space-y-4 border-t border-white/15 p-5 text-white" style={tons.escuro}>
      <div>
        <p className="flex items-baseline justify-between text-[13px] text-white/75">Progresso geral <span className={`${DISPLAY} text-2xl tabular-nums text-white`}>{ind.percentual}%</span></p>
        <Barra c={ind.geral} className="mt-2.5" />
      </div>
      <button type="button" onClick={() => void sair()} className="min-h-9 text-[13px] text-white/75 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-white">Encerrar acesso neste dispositivo</button>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <ReuniaoCtx.Provider value={ctx}>
        <div className="min-h-dvh bg-[#0a0a0a] font-sans lg:pl-[17.5rem]">
          {/* Desktop: menu fixo */}
          <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17.5rem] flex-col border-r border-white/15 bg-[#0a0a0a] lg:flex">
            <div className="space-y-3 p-5">{marca}<Situacao sinc={sinc} /></div>
            <nav aria-label="Módulos da reunião" className="min-h-0 flex-1 overflow-y-auto border-t border-white/15 py-2">
              <ListaModulos atual={atual} estado={estado} irPara={irPara} />
            </nav>
            {rodapeMenu}
          </aside>

          {/* Celular e tablet: barra compacta + menu em tela cheia */}
          <div className="sticky top-0 z-30 border-b border-white/15 bg-[#0a0a0a] text-white lg:hidden">
            <div className="flex min-h-14 items-center justify-between gap-3 px-5 py-1.5 sm:px-8">
              <Dialog.Root open={menu} onOpenChange={setMenu}>
                <Dialog.Trigger className="flex min-h-11 min-w-0 items-center gap-3 text-left text-[15px] focus-visible:outline-2 focus-visible:outline-white">
                  <Menu className="size-5 shrink-0" aria-hidden="true" />
                  <span className="truncate"><span className="sr-only">Abrir menu. Módulo atual: </span><span className="tabular-nums text-white/65">{dois(n)}</span> {MODULOS[n].titulo}</span>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Content aria-describedby={undefined} onCloseAutoFocus={(e) => e.preventDefault()} className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0a0a0a] font-sans text-white lg:hidden">
                    <div className="flex items-center justify-between px-5 py-3 sm:px-8">
                      {marca}
                      <Dialog.Title className="sr-only">Módulos da reunião</Dialog.Title>
                      <Dialog.Close aria-label="Fechar menu" className="flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-white"><X className="size-5" aria-hidden="true" /></Dialog.Close>
                    </div>
                    <nav aria-label="Módulos da reunião" className="flex-1 border-t border-white/15 py-2 sm:px-3"><ListaModulos atual={atual} estado={estado} irPara={irPara} /></nav>
                    {rodapeMenu}
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
              <div className="shrink-0"><Situacao sinc={sinc} /></div>
            </div>
            <div style={tons.escuro}><Barra c={ind.geral} /></div>
          </div>

          <main ref={principal} key={atual} style={escuro ? tons.escuro : tons.claro} className="flex min-h-dvh flex-col bg-(--re-bg) text-(color:--re-fg)">
            <div className="mx-auto w-full max-w-[1240px] flex-1 px-5 pb-20 pt-10 sm:px-8 lg:px-12 lg:pt-14">
              <SectionLabel n={dois(n)} tone={escuro ? "dark" : "light"}>{n === 0 ? "Visão geral" : MODULOS[n].titulo}</SectionLabel>
              <div className="mt-6">
                {n > 0 && <h1 tabIndex={-1} className={`${DISPLAY} mb-10 text-[clamp(2.2rem,4.8vw,4.25rem)] leading-none outline-none lg:mb-12`}>{MODULOS[n].titulo}.</h1>}
                {CONTEUDO[atual]()}
              </div>
            </div>
            <nav aria-label="Módulo anterior e próximo" className="grid grid-cols-2 border-t border-(color:--re-fg)/15">
              {[anterior, proximo].map((m, k) => m ? (
                <button key={m.id} type="button" onClick={() => irPara(m.id)} className={`group flex min-h-24 items-center gap-4 px-5 py-5 transition-colors hover:bg-(--re-fg) hover:text-(color:--re-bg) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--re-fg) sm:px-8 lg:px-12 ${k ? "justify-end border-l border-(color:--re-fg)/15 text-right" : "text-left"}`}>
                  {k === 0 && <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />}
                  <span className="min-w-0"><span className="block text-[13px] opacity-70">{k ? "Próximo" : "Anterior"}</span><span className={`${DISPLAY} block text-lg leading-tight sm:text-2xl`}>{m.titulo}</span></span>
                  {k === 1 && <ArrowRight className="size-5 shrink-0" aria-hidden="true" />}
                </button>
              ) : <span key={k} />)}
            </nav>
          </main>
        </div>
      </ReuniaoCtx.Provider>
    </MotionConfig>
  );
}
