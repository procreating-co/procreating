"use client";

import { Fragment, useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

/**
 * SISTEMA DE MOVIMENTO · GETESP (V10)
 *
 * Uma linguagem só, em todo o site:
 *  · curva  `--ease` (saída longa, sem quique) para entradas e respostas; `--ease-io` para máscaras;
 *  · direção: o conteúdo SOBE para entrar (máscara de baixo para cima) e a câmera APROXIMA ao rolar;
 *  · ritmo: momentos de impacto (hero, catálogo, metodologia, galeria, Marcelo) alternados com blocos
 *    calmos (agenda, FAQ, contato), que só usam revelação simples;
 *  · tudo é desligado com `prefers-reduced-motion` e nada esconde conteúdo ou ação sem JS.
 *
 * Este arquivo reúne as peças reutilizáveis: magnetismo dos botões e tipografia cinética.
 */

const CONSULTA = "(prefers-reduced-motion: reduce)";
const assinar = (aviso: () => void) => {
  const m = window.matchMedia(CONSULTA);
  m.addEventListener("change", aviso);
  return () => m.removeEventListener("change", aviso);
};

/**
 * "Movimento reduzido" sem divergência de hidratação: no servidor e na hidratação vale `false`; logo em
 * seguida o React reavalia com a preferência real do navegador.
 */
export function useReduzido() {
  return useSyncExternalStore(assinar, () => window.matchMedia(CONSULTA).matches, () => false);
}

const podeAnimar = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Magnetismo sutil (desktop com mouse): botões `.ge-acao` e `[data-magnetico]` acompanham o cursor
 * alguns pixels. Um único listener delegado na raiz; nada no toque nem com movimento reduzido.
 */
export function useMagnetismo(raiz: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el || !podeAnimar()) return;
    let atual: HTMLElement | null = null;
    const soltar = () => {
      if (!atual) return;
      atual.style.removeProperty("--mx");
      atual.style.removeProperty("--my");
      atual = null;
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const alvo = (e.target as HTMLElement).closest<HTMLElement>(".ge-acao, [data-magnetico]");
      if (alvo !== atual) soltar();
      if (!alvo) return;
      atual = alvo;
      const r = alvo.getBoundingClientRect();
      const forca = Number(alvo.dataset.magnetico || 0.22);
      alvo.style.setProperty("--mx", `${((e.clientX - (r.left + r.width / 2)) * forca).toFixed(1)}px`);
      alvo.style.setProperty("--my", `${((e.clientY - (r.top + r.height / 2)) * forca * 1.3).toFixed(1)}px`);
    };
    el.addEventListener("pointermove", mover, { passive: true });
    el.addEventListener("pointerleave", soltar);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", soltar);
    };
  }, [raiz]);
}

/**
 * Tipografia cinética do H1: cada palavra sobe por trás de uma máscara, com escala e leve desfoque
 * saindo, em cascata por linha e por palavra. O texto real fica inteiro no DOM (leitores de tela e busca
 * leem a frase normal); só a animação é decorativa.
 */
export function TituloCinetico({ linhas, id, className = "", atraso = 0.25 }: { linhas: string[]; id?: string; className?: string; atraso?: number }) {
  let n = 0;
  return (
    <h1 id={id} className={`ge-cinetico ${className}`}>
      {linhas.map((linha, l) => (
        <span key={linha} className="ge-cinetico-linha">
          {linha.split(" ").map((p, i, todas) => {
            const k = n++;
            return (
              <Fragment key={`${p}-${i}`}>
                <span className="ge-cinetico-mascara">
                  <span style={{ ["--k" as string]: k, ["--d0" as string]: `${atraso}s` } as CSSProperties}>{p}</span>
                </span>
                {i < todas.length - 1 ? " " : ""}
              </Fragment>
            );
          })}
          {l < linhas.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}

/** Legenda editorial discreta (número + texto), usada sobre fotografias. */
export function Legenda({ n, children, className = "" }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-baseline gap-3 text-[12.5px] leading-snug ${className}`}>
      {n && <span className="ge-num font-semibold text-[var(--ouro)]">{n}</span>}
      <span>{children}</span>
    </p>
  );
}
