import type { ReactNode } from "react";
import { Check } from "lucide-react";
import type { Contagem } from "./portal";

/**
 * Linguagem visual do portal (display leve, rótulos mono, traço fino, preto e branco), usada por cliente
 * e equipe. As cores vêm de `--re-fg`/`--re-bg`, definidas por seção, então a mesma peça serve às claras
 * e às escuras. Sem nenhum dado do projeto: este arquivo vai para o navegador do cliente.
 */
export const ROTULO = "font-mono text-[11px] uppercase tracking-[0.18em]";
export const DISPLAY = "font-display font-light tracking-tight";
export const T = { forte: "text-(color:--re-fg)", medio: "text-(color:--re-fg)/75", fraco: "text-(color:--re-fg)/65" };
export const LINHA = "border-(color:--re-fg)/15";
export const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--re-fg)";
export const dois = (n: number) => String(n).padStart(2, "0");
export const diaMes = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const dataCompleta = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

export const CAMPO = `min-h-11 w-full border-b bg-transparent py-2 text-base ${T.forte} border-(color:--re-fg)/35 outline-none transition-colors placeholder:text-(color:--re-fg)/45 hover:border-(--re-fg) focus:border-(--re-fg) focus-visible:shadow-[0_1px_0_0_var(--re-fg)] disabled:cursor-not-allowed disabled:opacity-60`;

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
