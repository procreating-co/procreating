"use client";

import { createContext, useContext, useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { CAMPO, Quadro, ROTULO, T, dataCompleta } from "./base";
import { DATA_MAX, DATA_MIN, valorValido, type Registros } from "./estado";
import type { Sincronizador } from "./sincronizador";
import type { ModuloId } from "./conteudo";
import type { AcessoEtapa, EtapaPortalId, StatusEtapa } from "./portal";

/** Controles de edição da EQUIPE, ligados à fila de salvamento. Peças só visuais ficam em `base.tsx`. */
export * from "./base";

export type MudancaEtapa = { status?: StatusEtapa; acesso?: AcessoEtapa };
type Ctx = { sinc: Sincronizador; hoje: string; irPara: (m: ModuloId) => void; mudarEtapa: (id: EtapaPortalId, m: MudancaEtapa) => Promise<string | null> };
export const ReuniaoCtx = createContext<Ctx | null>(null);

export function useReuniao() {
  const ctx = useContext(ReuniaoCtx);
  if (!ctx) throw new Error("useReuniao fora do painel");
  const { estado, leitura } = useSyncExternalStore(ctx.sinc.assinar, ctx.sinc.ler, ctx.sinc.ler);
  const definir = (itens: Registros, esperaMs?: number) => ctx.sinc.definir(itens, esperaMs);
  return { ...ctx, estado, leitura, definir };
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

