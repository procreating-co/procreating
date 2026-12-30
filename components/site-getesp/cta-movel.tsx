"use client";

import { useEffect, useState } from "react";
import { Seta, irPara, rastrear } from "./primitivos";

export type AcaoMovel = { rotulo: string; href: string; evento: [string, Record<string, string>?] };

/**
 * CTA persistente no celular (< 1024 px): uma barra discreta no rodapé da tela que muda conforme a seção.
 *  · `regras[id]`: ação específica quando a seção `id` ocupa o meio da tela (`null` esconde a barra ali,
 *    por exemplo na agenda, que já tem um botão por turma);
 *  · fora das seções listadas, vale `padrao`.
 * Some no topo (o hero já tem os CTAs) e nunca cobre o rodapé. Sem urgência, sem contador.
 */
export function CtaMovel({ padrao, regras, inicio }: { padrao: AcaoMovel | null; regras: Record<string, AcaoMovel | null>; inicio: string }) {
  const [acao, setAcao] = useState<AcaoMovel | null>(null);

  useEffect(() => {
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const meio = window.innerHeight * 0.55;
      const topo = document.getElementById(inicio);
      if (topo && topo.getBoundingClientRect().bottom > meio) return setAcao(null);
      const rodape = document.querySelector("footer");
      if (rodape && rodape.getBoundingClientRect().top < window.innerHeight) return setAcao(null);
      for (const id of Object.keys(regras)) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top <= meio && r.bottom >= meio) return setAcao(regras[id]);
      }
      setAcao(padrao);
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      cancelAnimationFrame(quadro);
    };
  }, [padrao, regras, inicio]);

  const externo = acao ? /^https?:/.test(acao.href) : false;
  return (
    <div className="ge-cta-movel lg:hidden" data-visivel={Boolean(acao)} aria-hidden={!acao}>
      {acao && (
        <a
          href={acao.href}
          tabIndex={acao ? 0 : -1}
          {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={(e) => {
            rastrear(acao.evento[0], { ...acao.evento[1], local: "cta-movel" });
            if (acao.href.startsWith("#")) {
              e.preventDefault();
              irPara(acao.href.slice(1));
            }
          }}
          className="ge-cta-movel-botao"
        >
          <span>{acao.rotulo}</span>
          <Seta />
        </a>
      )}
    </div>
  );
}
