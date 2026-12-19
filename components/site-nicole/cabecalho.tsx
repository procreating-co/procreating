"use client";

import { useEffect, useState } from "react";
import { BotaoAgendar } from "./agenda";
import { CTA, MARCA, NAV } from "./conteudo";

type Tema = "video" | "escuro" | "claro" | "vinho";

/**
 * Cabeçalho: minimalista sobre o filme (só o nome e o agendamento, sem fundo) e editorial
 * durante a rolagem (barra fina com navegação). Lê o tema da seção que está sob ele
 * (`data-tema` = escuro | claro | vinho) para manter a legibilidade. Some ao descer, volta ao subir.
 */
export function Cabecalho() {
  const [tema, setTema] = useState<Tema>("video");
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    let raf = 0;
    const medir = () => {
      raf = 0;
      const y = window.scrollY;
      if (y < window.innerHeight * 0.35) setTema("video");
      else {
        const sob = [...document.querySelectorAll<HTMLElement>("main [data-tema], footer[data-tema]")].find((s) => {
          const r = s.getBoundingClientRect();
          return r.top <= 36 && r.bottom > 36;
        });
        setTema((sob?.dataset.tema as Tema) ?? "claro");
      }
      if (Math.abs(y - ultimo) > 8) {
        setOculto(y > ultimo && y > window.innerHeight * 0.6);
        ultimo = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="sn-cab" data-tema={tema} data-oculto={oculto ? "" : undefined} onFocusCapture={() => setOculto(false)}>
      <a className="sn-cab__nome" href="#topo">
        {MARCA.nome}
      </a>
      <nav className="sn-cab__nav" aria-label="Principal">
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.rotulo}</a>
            </li>
          ))}
        </ul>
      </nav>
      <BotaoAgendar origem="cabecalho" className="sn-cab__cta">
        {CTA.curto}
      </BotaoAgendar>
    </header>
  );
}
