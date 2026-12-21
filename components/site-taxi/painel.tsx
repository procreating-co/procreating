"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Formulario } from "./formulario";
import { EASE, EVENTO_AGENDAR, Linhas } from "./primitivos";

/**
 * Painel de agendamento: todo botão de ação da página abre este painel com o formulário.
 * Desliza da direita no computador e de baixo no celular. Esc fecha, o foco fica preso
 * dentro dele, a página não rola por trás e o foco volta ao botão que abriu.
 */
export function PainelAgendamento() {
  const [aberto, setAberto] = useState(false);
  const [lateral, setLateral] = useState(true);
  const fechar = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const abrir = () => {
      gatilho.current = document.activeElement as HTMLElement | null;
      setLateral(window.matchMedia("(min-width: 1024px)").matches);
      setAberto(true);
    };
    window.addEventListener(EVENTO_AGENDAR, abrir);
    return () => window.removeEventListener(EVENTO_AGENDAR, abrir);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => fechar.current?.focus(), 50);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setAberto(false);
      if (e.key !== "Tab" || !painel.current) return;
      const f = [...painel.current.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea")].filter((el) => !el.hasAttribute("disabled"));
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1]?.focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0]?.focus();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", tecla);
      gatilho.current?.focus();
    };
  }, [aberto]);

  const fora = lateral ? { x: "100%" } : { y: "100%" };
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div key="painel" className="fixed inset-0 z-[80] flex items-end lg:items-stretch lg:justify-end" initial="fora" animate="dentro" exit="fora">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[var(--preto)]/70 backdrop-blur-sm"
            variants={{ fora: { opacity: 0 }, dentro: { opacity: 1 } }}
            transition={{ duration: 0.4 }}
            onClick={() => setAberto(false)}
          />
          <motion.div
            ref={painel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="painel-t"
            variants={{ fora, dentro: { x: 0, y: 0 } }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative flex max-h-[94svh] w-full flex-col overflow-hidden bg-[var(--preto)] text-[var(--papel)] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.8)] lg:max-h-none lg:w-[min(600px,100%)] lg:border-l lg:border-[var(--papel)]/10"
          >
            <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left bg-[var(--sol)]" variants={{ fora: { scaleX: 0 }, dentro: { scaleX: 1 } }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }} />
            <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-6 sm:px-8 lg:px-10 lg:pt-10">
              <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-[var(--papel)]/25 lg:hidden" />
              <button ref={fechar} type="button" onClick={() => setAberto(false)} className="tx-foco absolute right-4 top-4 min-h-11 border border-[var(--papel)]/35 px-4 text-[14px] font-semibold transition-colors hover:bg-[var(--papel)] hover:text-[var(--preto)] sm:right-6 lg:right-8 lg:top-8">
                Fechar ✕
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5 pb-10 sm:px-8 lg:px-10">
              <Linhas id="painel-t" className="tx-display pr-24 pt-6 text-[clamp(2.2rem,8vw,3.6rem)]" linhas={["Seu próximo", "*destino*", "começa aqui."]} />
              <motion.div className="mt-10" variants={{ fora: { opacity: 0, y: 24 }, dentro: { opacity: 1, y: 0 } }} transition={{ duration: 0.6, delay: 0.3, ease: EASE }}>
                <Formulario />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
