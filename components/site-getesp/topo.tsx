"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Acao, Marca, PX, WRAP, irPara } from "./primitivos";

export type ItemNav = { href: string; rotulo: string };

/**
 * Cabeçalho adaptativo: transparente sobre o hero, sólido depois; some ao descer e volta ao subir.
 * Barra dourada fina = progresso da leitura. No mobile, menu em tela cheia com foco preso e Esc.
 */
export function Topo({ nav }: { nav: ItemNav[] }) {
  const [solido, setSolido] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ultimo = useRef(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const progresso = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const aoRolar = () => {
      const y = window.scrollY;
      setSolido(y > 40);
      setOculto(y > 700 && y > ultimo.current + 4);
      if (y < ultimo.current - 4 || y < 700) setOculto(false);
      ultimo.current = y;
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const menu = menuRef.current;
    const focaveis = () => Array.from(menu?.querySelectorAll<HTMLElement>("a, button") ?? []);
    focaveis()[0]?.focus();
    document.documentElement.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
      if (e.key === "Tab") {
        const f = focaveis();
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("keydown", tecla);
      document.documentElement.style.overflow = "";
    };
  }, [aberto]);

  const ir = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setAberto(false);
    irPara(href.slice(1));
    history.replaceState(null, "", href);
  };

  return (
    <>
      <header className="ge-topo text-white" data-solido={solido || aberto} data-oculto={oculto && !aberto}>
        <div className={`${PX}`}>
          <div className={`${WRAP} flex h-[72px] items-center justify-between gap-6 lg:h-[84px]`}>
            <a href="#inicio" onClick={ir("#inicio")} aria-label="GETESP, voltar ao início" className="relative z-[70]">
              <Marca />
            </a>
            <nav aria-label="Principal" className="hidden lg:block">
              <ul className="flex items-center gap-8 text-[15px]">
                {nav.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} onClick={ir(n.href)} className="ge-link text-white/85 transition-colors hover:text-white">
                      {n.rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-3">
              <Acao href="#cronograma" pequeno className="hidden sm:inline-flex">
                Próximos cursos
              </Acao>
              <button
                ref={botaoRef}
                type="button"
                onClick={() => setAberto((v) => !v)}
                aria-expanded={aberto}
                aria-controls="ge-menu"
                className="relative z-[70] grid size-11 place-items-center rounded-full border border-white/25 lg:hidden"
              >
                <span className="sr-only">{aberto ? "Fechar menu" : "Abrir menu"}</span>
                <span aria-hidden="true" className="relative block h-3 w-5">
                  <span className={`absolute left-0 block h-[1.5px] w-5 bg-current transition-transform duration-500 ${aberto ? "top-[5px] rotate-45" : "top-0"}`} />
                  <span className={`absolute left-0 block h-[1.5px] w-5 bg-current transition-transform duration-500 ${aberto ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
                </span>
              </button>
            </div>
          </div>
        </div>
        <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--ouro)]" style={{ scaleX: progresso }} />
      </header>

      <div id="ge-menu" ref={menuRef} className="ge-menu text-white lg:hidden" data-aberto={aberto} aria-hidden={!aberto} {...(!aberto ? { inert: true } : {})}>
        <nav aria-label="Menu" className={`${PX} flex h-full flex-col justify-between pb-10 pt-28`}>
          <ul className="space-y-1">
            {[{ href: "#cronograma", rotulo: "Próximos cursos" }, ...nav].map((n, i) => (
              <li key={n.href} className="border-b border-white/10">
                <a href={n.href} onClick={ir(n.href)} className="flex items-baseline gap-4 py-4 text-[2rem] font-semibold tracking-[-0.03em]">
                  <span className="ge-rotulo text-[var(--ouro)]">{String(i + 1).padStart(2, "0")}</span>
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
          <p className="ge-rotulo text-white/55">Grupo de Ensino e Treinamento em Saúde e Prevenção</p>
        </nav>
      </div>
    </>
  );
}
