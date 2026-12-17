"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowRight, Lock, Menu, X } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { SectionLabel } from "@/components/proposal-restaurantes/primitives";
import { Barra, DISPLAY, ROTULO } from "./base";
import type { Contagem } from "./portal";

/** Moldura do portal (menu, barra do celular, seções claras e escuras), igual para cliente e equipe. */
export type ItemMenu = { id: string; titulo: string; n: string; grupo: string; contagem?: Contagem | null; bloqueada?: boolean };

export const API = "/api/reuniao-estrategica";

export const tons = {
  escuro: { ["--re-fg" as string]: "#ffffff", ["--re-bg" as string]: "#0a0a0a", colorScheme: "dark" as const },
  claro: { ["--re-fg" as string]: "#0a0a0a", ["--re-bg" as string]: "#f4f3f1", colorScheme: "light" as const },
};

const assinarHash = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};

/** Seção atual no endereço (`#videos`), para o botão Voltar e links diretos funcionarem. */
export function useSecao(ids: readonly string[], inicio: string) {
  const ler = () => {
    const h = window.location.hash.slice(1);
    return ids.includes(h) ? h : inicio;
  };
  const atual = useSyncExternalStore(assinarHash, ler, () => inicio);
  const irPara = useCallback((id: string) => {
    if (window.location.hash.slice(1) !== id) window.location.hash = id;
  }, []);
  return [atual, irPara] as const;
}

export const armazemLocal = () =>
  typeof window === "undefined"
    ? null
    : {
        getItem: (k: string) => window.localStorage.getItem(k),
        setItem: (k: string, v: string) => window.localStorage.setItem(k, v),
        removeItem: (k: string) => window.localStorage.removeItem(k),
        chaves: () => Object.keys(window.localStorage),
      };

export async function encerrarAcesso() {
  await fetch(`${API}/acesso`, { method: "DELETE" }).catch(() => null);
  window.location.reload();
}

export const horaDe = (ms: number) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(ms);
export const diaHora = (ms: number) => `${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(ms)} às ${horaDe(ms)}`;

/** Estado do salvamento, sempre visível no menu (desktop) ou na barra fixa (celular). */
export function Indicador({ situacao, ativo, alerta, acao, children }: { situacao: string; ativo?: boolean; alerta?: boolean; acao?: { texto: string; fazer: () => void }; children: ReactNode }) {
  if (alerta) {
    return (
      <div role="alert" data-situacao={situacao} className="max-w-44 bg-white px-3 py-2 text-[13px] leading-snug text-black lg:max-w-none">
        <p className="font-medium">{children}</p>
        {acao && <button type="button" onClick={acao.fazer} className="mt-0.5 min-h-7 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black">{acao.texto}</button>}
      </div>
    );
  }
  return (
    <p role="status" data-situacao={situacao} className="flex items-center gap-2 text-[13px] text-white/75">
      <span aria-hidden="true" className={`size-2 rounded-full border border-white ${ativo ? "motion-safe:animate-pulse" : "bg-white"}`} />
      {children}
    </p>
  );
}

function Lista({ itens, atual, irPara }: { itens: ItemMenu[]; atual: string; irPara: (id: string) => void }) {
  return (
    <ol>
      {itens.map((m, k) => {
        const ativo = m.id === atual;
        return (
          <li key={m.id}>
            {m.grupo && m.grupo !== itens[k - 1]?.grupo && <p className={`${ROTULO} px-5 pb-2 pt-5 text-white/60`}>{m.grupo}</p>}
            <a
              href={`#${m.id}`}
              aria-current={ativo ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                irPara(m.id);
              }}
              className={`flex min-h-11 items-center gap-3 px-5 py-1 text-[14px] leading-tight transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white lg:min-h-[2.4rem] ${ativo ? "bg-white text-black" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              <span className="w-5 shrink-0 tabular-nums opacity-65">{m.n}</span>
              <span className="min-w-0 flex-1">{m.titulo}</span>
              {m.contagem && (
                <span className="shrink-0 text-[12px] tabular-nums opacity-75">
                  <span className="sr-only">concluídos: </span>
                  {m.contagem.feitos}/{m.contagem.total}
                </span>
              )}
              {m.bloqueada && (
                <>
                  <Lock className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                  <span className="sr-only">, ainda não liberada</span>
                </>
              )}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function Casca({
  itens, atual, irPara, indicador, progresso, sair, manterFoco, children,
}: {
  itens: ItemMenu[];
  atual: string;
  irPara: (id: string) => void;
  indicador: ReactNode;
  progresso: number;
  sair: () => void;
  /** Verdadeiro quando a troca de seção já levou a pessoa a um ponto específico (ex.: uma pergunta). */
  manterFoco?: () => boolean;
  children: ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const principal = useRef<HTMLElement>(null);
  const k = Math.max(itens.findIndex((m) => m.id === atual), 0);
  const escuro = k % 2 === 0;
  const ir = (id: string) => {
    setMenu(false);
    irPara(id);
  };

  // Ao trocar de seção: volta ao topo e leva o foco ao título (teclado e leitor de tela).
  const primeiro = useRef(true);
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false;
      if (k === 0) return;
    }
    if (manterFoco?.()) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    principal.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atual]);

  const marca = (
    <span className="flex items-center gap-2.5 text-white">
      <ProcreatingMark className="size-5" />
      <span className="text-[11px] font-medium uppercase tracking-[0.26em]">Procreating Co.</span>
    </span>
  );
  const barra = { feitos: progresso, total: 100 };
  const rodapeMenu = (
    <div className="space-y-4 border-t border-white/15 p-5 text-white" style={tons.escuro}>
      <div>
        <p className="flex items-baseline justify-between text-[13px] text-white/75">
          Progresso do projeto <span className={`${DISPLAY} text-2xl tabular-nums text-white`}>{progresso}%</span>
        </p>
        <Barra c={barra} className="mt-2.5" />
      </div>
      <button type="button" onClick={sair} className="min-h-9 text-[13px] text-white/75 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-white">Encerrar acesso neste dispositivo</button>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#0a0a0a] font-sans lg:pl-[17.5rem]">
        {/* Desktop: menu fixo */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17.5rem] flex-col border-r border-white/15 bg-[#0a0a0a] lg:flex">
          <div className="space-y-3 p-5">
            {marca}
            {indicador}
          </div>
          <nav aria-label="Seções do projeto" className="min-h-0 flex-1 overflow-y-auto border-t border-white/15 py-2">
            <Lista itens={itens} atual={atual} irPara={ir} />
          </nav>
          {rodapeMenu}
        </aside>

        {/* Celular e tablet: barra compacta + menu em tela cheia */}
        <div className="sticky top-0 z-30 border-b border-white/15 bg-[#0a0a0a] text-white lg:hidden">
          <div className="flex min-h-14 items-center justify-between gap-3 px-5 py-1.5 sm:px-8">
            <Dialog.Root open={menu} onOpenChange={setMenu}>
              <Dialog.Trigger className="flex min-h-11 min-w-0 items-center gap-3 text-left text-[15px] focus-visible:outline-2 focus-visible:outline-white">
                <Menu className="size-5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <span className="sr-only">Abrir menu. Seção atual: </span>
                  <span className="tabular-nums text-white/65">{itens[k].n}</span> {itens[k].titulo}
                </span>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Content aria-describedby={undefined} onCloseAutoFocus={(e) => e.preventDefault()} className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0a0a0a] font-sans text-white lg:hidden">
                  <div className="flex items-center justify-between px-5 py-3 sm:px-8">
                    {marca}
                    <Dialog.Title className="sr-only">Seções do projeto</Dialog.Title>
                    <Dialog.Close aria-label="Fechar menu" className="flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-white">
                      <X className="size-5" aria-hidden="true" />
                    </Dialog.Close>
                  </div>
                  <nav aria-label="Seções do projeto" className="flex-1 border-t border-white/15 py-2 sm:px-3">
                    <Lista itens={itens} atual={atual} irPara={ir} />
                  </nav>
                  {rodapeMenu}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <div className="shrink-0">{indicador}</div>
          </div>
          <div style={tons.escuro}>
            <Barra c={barra} />
          </div>
        </div>

        <main ref={principal} key={atual} style={escuro ? tons.escuro : tons.claro} className="flex min-h-dvh flex-col bg-(--re-bg) text-(color:--re-fg)">
          <div className="mx-auto w-full max-w-[1240px] flex-1 px-5 pb-20 pt-10 sm:px-8 lg:px-12 lg:pt-14">
            <SectionLabel n={itens[k].n || "GETESP"} tone={escuro ? "dark" : "light"}>{k === 0 ? "Portal do projeto" : itens[k].grupo}</SectionLabel>
            <div className="mt-6">
              {k > 0 && (
                <h1 tabIndex={-1} className={`${DISPLAY} mb-10 text-[clamp(2.2rem,4.8vw,4.25rem)] leading-none outline-none lg:mb-12`}>{itens[k].titulo}.</h1>
              )}
              {children}
            </div>
          </div>
          <nav aria-label="Seção anterior e próxima" className="grid grid-cols-2 border-t border-(color:--re-fg)/15">
            {[itens[k - 1], itens[k + 1]].map((m, j) =>
              m ? (
                <button key={m.id} type="button" onClick={() => ir(m.id)} className={`group flex min-h-24 items-center gap-4 px-5 py-5 transition-colors hover:bg-(--re-fg) hover:text-(color:--re-bg) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--re-fg) sm:px-8 lg:px-12 ${j ? "justify-end border-l border-(color:--re-fg)/15 text-right" : "text-left"}`}>
                  {j === 0 && <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />}
                  <span className="min-w-0">
                    <span className="block text-[13px] opacity-70">{j ? "Próximo" : "Anterior"}</span>
                    <span className={`${DISPLAY} block text-lg leading-tight sm:text-2xl`}>{m.titulo}</span>
                  </span>
                  {j === 1 && <ArrowRight className="size-5 shrink-0" aria-hidden="true" />}
                </button>
              ) : (
                <span key={j} />
              ),
            )}
          </nav>
        </main>
      </div>
    </MotionConfig>
  );
}
