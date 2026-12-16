"use client";

import { createContext, useContext, useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { DATA_MAX, DATA_MIN, valorValido, type Contagem, type Registros } from "./estado";
import type { Sincronizador } from "./sincronizador";
import type { ModuloId } from "./conteudo";

/**
 * Controles da reunião, na linguagem da proposta (display leve, rótulos mono, traço fino, preto e
 * branco). As cores vêm de `--re-fg`/`--re-bg`, definidas por módulo, então o mesmo controle serve
 * às seções claras e escuras.
 */
export const ROTULO = "font-mono text-[11px] uppercase tracking-[0.18em]";
export const DISPLAY = "font-display font-light tracking-tight";
export const T = { forte: "text-(color:--re-fg)", medio: "text-(color:--re-fg)/75", fraco: "text-(color:--re-fg)/65" };
export const LINHA = "border-(color:--re-fg)/15";
export const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--re-fg)";
export const dois = (n: number) => String(n).padStart(2, "0");
export const diaMes = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const dataCompleta = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

type Ctx = { sinc: Sincronizador; hoje: string; irPara: (m: ModuloId) => void };
export const ReuniaoCtx = createContext<Ctx | null>(null);

export function useReuniao() {
  const ctx = useContext(ReuniaoCtx);
  if (!ctx) throw new Error("useReuniao fora do painel");
  const { estado } = useSyncExternalStore(ctx.sinc.assinar, ctx.sinc.ler, ctx.sinc.ler);
  const definir = (itens: Registros, esperaMs?: number) => ctx.sinc.definir(itens, esperaMs);
  return { ...ctx, estado, definir };
}

export function Quadro({ marcado, className = "" }: { marcado: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-7 shrink-0 items-center justify-center border transition-colors duration-200 ${
        marcado ? "border-(--re-fg) bg-(--re-fg) text-(color:--re-bg)" : "border-(color:--re-fg)/45 text-transparent group-hover:border-(--re-fg)"
      } ${className}`}
    >
      <Check className="size-4" strokeWidth={2.5} />
    </span>
  );
}

/** Checkbox nativo (teclado e leitor de tela) com a linha inteira clicável. */
export function Marcador({ chave, children, className = "" }: { chave: string; children: ReactNode; className?: string }) {
  const { estado, definir } = useReuniao();
  const marcado = estado[chave] === true;
  return (
    <label className={`group flex min-h-12 cursor-pointer items-center gap-4 py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--re-fg) ${className}`}>
      <input type="checkbox" className="sr-only" checked={marcado} onChange={(e) => definir({ [chave]: e.target.checked ? true : null })} data-chave={chave} />
      <Quadro marcado={marcado} />
      <span className={`text-[15px] leading-snug transition-colors sm:text-base ${marcado ? T.fraco : T.forte}`}>{children}</span>
    </label>
  );
}

export function Contador({ c, rotulo }: { c: Contagem; rotulo: string }) {
  return (
    <p className={`${ROTULO} ${T.fraco} tabular-nums`}>
      <span className={T.forte}>{dois(c.feitos)}</span> / {dois(c.total)} {rotulo}
    </p>
  );
}

export function Barra({ c, className = "" }: { c: Contagem; className?: string }) {
  return (
    <div className={`h-px w-full bg-(--re-fg)/20 ${className}`} aria-hidden="true">
      <div className="h-[3px] -translate-y-px bg-(--re-fg) transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${c.total ? (c.feitos / c.total) * 100 : 0}%` }} />
    </div>
  );
}

const CAMPO = `min-h-11 w-full border-b bg-transparent py-2 text-base ${T.forte} border-(color:--re-fg)/35 outline-none transition-colors placeholder:text-(color:--re-fg)/45 hover:border-(--re-fg) focus:border-(--re-fg) focus-visible:shadow-[0_1px_0_0_var(--re-fg)] disabled:cursor-not-allowed disabled:opacity-60`;

function Moldura({ id, rotulo, erro, oculto, children }: { id: string; rotulo: string; erro?: string | null; oculto?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={oculto ? "sr-only" : `${ROTULO} ${T.fraco} block`}>{rotulo}</label>
      {children}
      {erro && (
        <p id={`${id}-erro`} role="alert" className={`mt-1.5 border-l-2 border-(--re-fg) pl-2 text-[13px] leading-snug ${T.forte}`}>{erro}</p>
      )}
    </div>
  );
}

const ERRO = {
  date: `Não salvo: informe uma data válida entre ${dataCompleta(DATA_MIN)} e ${dataCompleta(DATA_MAX)}.`,
  time: "Não salvo: informe um horário válido.",
  url: "Não salvo: informe um link completo, começando com https://",
  text: "Não salvo: valor inválido.",
};

/**
 * Campo com rascunho: só grava valores válidos. Enquanto a digitação está incompleta, nada é enviado,
 * e ao sair do campo inválido a pessoa é avisada de que aquilo NÃO foi salvo.
 */
export function Campo({
  chave, rotulo, tipo = "text", padrao = "", max, dica, sugestoes, desabilitado, oculto,
}: {
  chave: string; rotulo: string; tipo?: "text" | "date" | "time" | "url"; padrao?: string; max?: number; dica?: string; sugestoes?: string[]; desabilitado?: boolean; oculto?: boolean;
}) {
  const { estado, definir } = useReuniao();
  const id = useId();
  const salvo = typeof estado[chave] === "string" ? (estado[chave] as string) : padrao;
  const [rascunho, setRascunho] = useState(salvo);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    setRascunho(salvo);
    setErro(null);
  }, [salvo]);

  const mudar = (v: string) => {
    setRascunho(v);
    const limpo = v.trim();
    if (limpo === "" ) {
      // data/hora nativas emitem "" também enquanto estão incompletas: só limpa ao sair do campo
      if (tipo === "text" || tipo === "url") definir({ [chave]: null }, 700);
      return;
    }
    if (valorValido(chave, limpo)) {
      setErro(null);
      if (limpo !== salvo) definir({ [chave]: limpo }, tipo === "text" || tipo === "url" ? 700 : 150);
    }
  };
  const sair = (el: HTMLInputElement) => {
    const limpo = rascunho.trim();
    if (el.validity.badInput || (limpo !== "" && !valorValido(chave, limpo))) return setErro(ERRO[tipo]);
    setErro(null);
    if (limpo === "") {
      if (estado[chave] !== undefined) definir({ [chave]: null });
      setRascunho(padrao);
    } else setRascunho(limpo);
  };

  return (
    <Moldura id={id} rotulo={rotulo} erro={erro} oculto={oculto}>
      <input
        id={id}
        type={tipo}
        value={rascunho}
        onChange={(e) => mudar(e.target.value)}
        onBlur={(e) => sair(e.target)}
        disabled={desabilitado}
        maxLength={max}
        min={tipo === "date" ? DATA_MIN : undefined}
        max={tipo === "date" ? DATA_MAX : undefined}
        placeholder={dica}
        list={sugestoes ? `${id}-lista` : undefined}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        autoComplete="off"
        data-chave={chave}
        className={`${CAMPO} tabular-nums`}
      />
      {sugestoes && <datalist id={`${id}-lista`}>{sugestoes.map((s) => <option key={s} value={s} />)}</datalist>}
    </Moldura>
  );
}

export function Selecao({ chave, rotulo, opcoes, padrao, oculto }: { chave: string; rotulo: string; opcoes: Record<string, string>; padrao: string; oculto?: boolean }) {
  const { estado, definir } = useReuniao();
  const valor = typeof estado[chave] === "string" ? (estado[chave] as string) : padrao;
  return <SelecaoLivre rotulo={rotulo} opcoes={opcoes} valor={valor} oculto={oculto} chave={chave} mudar={(v) => definir({ [chave]: v === padrao ? null : v })} />;
}

export function SelecaoLivre({ rotulo, opcoes, valor, mudar, oculto, chave }: { rotulo: string; opcoes: Record<string, string>; valor: string; mudar: (v: string) => void; oculto?: boolean; chave?: string }) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} oculto={oculto}>
      <div className="relative">
        <select id={id} value={valor} onChange={(e) => mudar(e.target.value)} data-chave={chave} className={`${CAMPO} cursor-pointer appearance-none truncate pr-7`}>
          {Object.entries(opcoes).map(([k, v]) => <option key={k} value={k} className="bg-(--re-bg) text-(color:--re-fg)">{v}</option>)}
        </select>
        <ChevronDown className={`pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 ${T.fraco}`} aria-hidden="true" />
      </div>
    </Moldura>
  );
}

/** Entrada simples controlada por fora, no mesmo desenho (usada nas pendências). */
export function Entrada({ rotulo, oculto, ...p }: { rotulo: string; oculto?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} oculto={oculto}>
      <input {...p} id={id} autoComplete="off" className={CAMPO} />
    </Moldura>
  );
}

export function Aviso({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="border-l-2 border-(--re-fg) py-1 pl-4">
      <p className={`${ROTULO} ${T.forte}`}>{rotulo}</p>
      <p className={`mt-1.5 max-w-2xl text-[15px] leading-relaxed ${T.medio}`}>{children}</p>
    </div>
  );
}

export function Botao({ children, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 border border-(--re-fg) px-4 text-[15px] transition-colors hover:bg-(--re-fg) hover:text-(color:--re-bg) ${FOCO} ${className}`}>
      {children}
    </button>
  );
}

export function Subtitulo({ children, lado }: { children: ReactNode; lado?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <h3 className={`${DISPLAY} text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight`}>{children}</h3>
      {lado}
    </div>
  );
}
