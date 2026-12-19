"use client";

import { useEffect, useState } from "react";
import { CTA, MARCA } from "./conteudo";

/**
 * Cabeçalho fixo: "Nicole Kaspary" + CTA.
 * Sobre o filme (e o palco da transição) fica claro e transparente; depois ganha fundo off-white
 * e texto preto. Some ao rolar para baixo e volta ao rolar para cima (ou com foco no teclado).
 */
export function Cabecalho() {
  const [sobre, setSobre] = useState(true);
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    let raf = 0;
    const medir = () => {
      raf = 0;
      const y = window.scrollY;
      const palco = document.querySelector<HTMLElement>(".sn-palco");
      const fim = palco ? palco.offsetTop + palco.offsetHeight - 72 : window.innerHeight;
      setSobre(y < fim);
      if (Math.abs(y - ultimo) > 6) {
        setOculto(y > ultimo && y > 160);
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
    <header className="sn-cab" data-sobre={sobre ? "" : undefined} data-oculto={oculto ? "" : undefined} onFocus={() => setOculto(false)}>
      <a className="sn-cab__nome" href="#topo" aria-label={`${MARCA.nome}, voltar ao início`}>
        {MARCA.nome}
      </a>
      <a className="sn-cab__cta" href="#agendamento" data-agendar="cabecalho">
        {CTA}
      </a>
    </header>
  );
}
