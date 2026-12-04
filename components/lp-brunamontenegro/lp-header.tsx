"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const INK = "#10100F";
const GOLD = "#C6A781";

/**
 * Header fixo que se esconde ao rolar para baixo e reaparece ao rolar para cima
 * (translada para fora do topo). Continua sticky, então reaparece suavemente.
 */
export function LpHeader() {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY.current;
      setHidden(y > 100 && goingDown);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/10 bg-[#10100F]/95 backdrop-blur transition-transform duration-300 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 lg:px-8">
        <a href="#inicio" aria-label="Bruna Montenegro — início" className="inline-flex">
          <Image src="/lp/bruna-logo.png" alt="Bruna Montenegro" width={1667} height={258} priority className="h-8 w-auto" />
        </a>
        <div className="flex items-center gap-5">
          <span className="hidden text-[13px] tracking-wide text-[#F2EFE6]/55 sm:inline">OAB/RS 100.993</span>
          <a
            href="#contato"
            data-cta="header"
            className="inline-flex min-h-[40px] items-center rounded-lg px-4 text-[14px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781]"
            style={{ backgroundColor: GOLD, color: INK }}
          >
            Entrar em contato
          </a>
        </div>
      </div>
    </header>
  );
}
