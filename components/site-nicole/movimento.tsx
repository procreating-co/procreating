"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { reduzMovimento } from "./camadas";

/**
 * Motor de movimento da V3 — a mesma gramática da Leiteria Verão (`/proposta/leiteriaverao`):
 *  · `Cena`: como o `Sol` de lá, um laço rAF que só roda enquanto a cena está visível e publica a
 *    rolagem (0–1) em `--p` no próprio elemento. O CSS deriva tudo dali (máscaras, escala, saída do
 *    texto) com `clamp()`, só em `transform`, `opacity` e `clip-path`. Funciona em qualquer navegador.
 *  · `Pronto`: liga o modo animado (`data-pronto` na raiz) e revela `[data-revela]` ao entrar na tela
 *    (o equivalente CSS do `Reveal` da Leiteria). Sem JS ou com movimento reduzido, tudo já fica visível.
 *  · `Progresso`: a barra fina de leitura no topo (scaleX com spring, mix-blend-difference).
 */

type Modo = "fixo" | "passagem";

/**
 * `fixo`: 0 quando o topo do palco chega ao topo da tela, 1 quando o fim do palco chega ao fim
 * (o conteúdo interno é sticky). `passagem`: 0 quando entra por baixo, 1 quando sai por cima.
 */
export function Cena({
  modo,
  className,
  id,
  tema,
  rotulo,
  style,
  as: Tag = "div",
  children,
}: {
  modo: Modo;
  className: string;
  id?: string;
  tema?: string;
  rotulo?: string;
  style?: CSSProperties;
  as?: "div" | "section";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduzMovimento()) return;
    el.setAttribute("data-vivo", "");
    let raf = 0;
    let visivel = false;
    let ultimo = -1;
    const medir = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = modo === "fixo" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      const v = Math.min(1, Math.max(0, p));
      if (Math.abs(v - ultimo) > 0.0005) {
        ultimo = v;
        el.style.setProperty("--p", v.toFixed(4));
        el.toggleAttribute("data-alem", v > 0.72);
      }
    };
    const pedir = () => {
      if (visivel && !raf) raf = requestAnimationFrame(medir);
    };
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      // o último quadro também é medido ao sair, para não congelar no meio da transição
      if (!raf) raf = requestAnimationFrame(medir);
    });
    io.observe(el);
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    medir();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      cancelAnimationFrame(raf);
      el.removeAttribute("data-vivo");
    };
  }, [modo]);

  return (
    <Tag ref={ref} className={className} id={id} data-tema={tema} aria-labelledby={rotulo} style={{ ["--p" as string]: 0, ...style }}>
      {children}
    </Tag>
  );
}

/** Revelação ao entrar na tela (uma vez) para todo `[data-revela]` da página. */
export function Pronto() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".sn");
    if (!raiz || reduzMovimento() || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-revela", "visto");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    // só o que está abaixo da dobra fica "pendente" (oculto); o resto, e o que for montado depois, já aparece
    // (inclui "pendente": no StrictMode o efeito roda duas vezes e a segunda precisa reobservar)
    raiz.querySelectorAll('[data-revela=""], [data-revela="pendente"]').forEach((a) => {
      const r = a.getBoundingClientRect();
      // acima da dobra, ou fora da tela na horizontal (itens de um trilho com swipe): já visível
      if (r.top < window.innerHeight * 0.88 || r.left >= window.innerWidth || r.right <= 0) {
        a.setAttribute("data-revela", "");
        return;
      }
      a.setAttribute("data-revela", "pendente");
      io.observe(a);
    });
    raiz.setAttribute("data-pronto", "");
    return () => io.disconnect();
  }, []);
  return null;
}

export function Progresso() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return <motion.div className="sn-leitura" aria-hidden="true" style={{ scaleX }} />;
}
