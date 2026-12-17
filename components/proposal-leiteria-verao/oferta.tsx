"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionLabel, WhatsappIcon, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { CLARO, EASE, H2, ROTULO, WRAP } from "@/components/proposal-leiteria/estilo";
import { CAMPANHA, ECONOMIA, reais } from "./config";

/** O que entra na pilha. Sem valor por item: só o total foi definido. */
const PILHA = [
  { marca: "22.12", nome: "Captação em Atlântida", detalhe: "Terça-feira, 22 de dezembro" },
  { marca: "+", nome: "Transporte da equipe", detalhe: "Incluído no valor" },
  { marca: "04h", nome: "Captação de foto e vídeo", detalhe: "Quatro horas de produção" },
  { marca: "03", nome: "Vídeos editados", detalhe: "Verticais, prontos para publicar" },
];
const PAPEIS = ["bg-[#eceae6]", "bg-[#e2dfd9]", "bg-[#d7d3cb]", "bg-[#cbc6bc]"];

export function BotaoWhatsapp({ children, className }: { children: string; className: string }) {
  return (
    <a
      href={whatsappHref(CAMPANHA.contato.whatsapp, CAMPANHA.contato.mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex min-h-16 w-full items-center justify-between gap-4 px-6 text-base font-medium transition-colors ${className}`}
    >
      <span className="flex items-center gap-3">
        <WhatsappIcon className="size-5 shrink-0" />
        {children}
      </span>
      <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
    </a>
  );
}

/**
 * O total: soma até o valor original, risca, e o amarelo do sol sobe com o valor final.
 * `soma` → `corta` → `final`. Com movimento reduzido, vai direto ao final.
 */
function Total() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.4 });
  const { original, especial } = CAMPANHA.investimento;
  const [valor, setValor] = useState(0);
  const [fase, setFase] = useState<"soma" | "corta" | "final">("soma");

  useEffect(() => {
    if (!visto) return;
    const parado = prefereMenosMovimento();
    let espera: ReturnType<typeof setTimeout>;
    const soma = animate(0, original, {
      duration: parado ? 0 : 1.6,
      delay: parado ? 0 : 0.5,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (v) => setValor(Math.round(v / 1000) * 1000),
      onComplete: () => {
        setValor(original);
        if (parado) return setFase("final");
        espera = setTimeout(() => {
          setFase("corta");
          espera = setTimeout(() => setFase("final"), 750);
        }, 350);
      },
    });
    return () => {
      soma.stop();
      clearTimeout(espera);
    };
  }, [visto, original]);

  const final = fase === "final";
  return (
    <div ref={ref} data-fase={fase} className="lv-total">
      <span className="lv-total-sol" aria-hidden="true" />
      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="sr-only">
            De {reais(original)} por apenas {reais(especial)}, no PIX ou cartão de crédito.
          </p>
          <div aria-hidden="true" className="lv-conta font-display font-light tabular-nums">
            <p className="lv-de">
              {reais(valor)}
              <i />
            </p>
            <p className="lv-por">{reais(especial)}</p>
          </div>
        </div>
        <motion.div className="lg:col-span-4" initial={false} animate={{ opacity: final ? 1 : 0, y: final ? 0 : 14 }} transition={{ duration: 0.6, delay: final ? 0.35 : 0, ease: EASE }}>
          <p className="font-display text-[clamp(1.5rem,2.2vw,1.9rem)] font-light leading-tight tracking-tight">PIX ou cartão de crédito</p>
          <p className="mt-1 text-[15px]">{reais(ECONOMIA)} a menos para o Grupo Leiteria.</p>
        </motion.div>
      </div>
    </div>
  );
}

export function Oferta() {
  return (
    <section id="oferta" aria-labelledby="oferta-t" className={`${CLARO} lg:!pt-24`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="01" tone="light">
            A oferta
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="oferta-t" className={`${H2} mt-6`}>
            Tudo isso, em um só valor.
          </h2>
        </Reveal>

        <div className="mt-10">
          <ul>
            {PILHA.map((x, i) => (
              <motion.li
                key={x.nome}
                className={`lv-camada ${PAPEIS[i]}`}
                initial={{ opacity: 0, y: -70, rotate: i % 2 ? 1.6 : -1.6 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 210, damping: 21, delay: 0.1 + i * 0.16 }}
              >
                <span className="lv-marca font-display font-light tabular-nums" aria-hidden={x.marca === "+" || undefined}>
                  {x.marca}
                </span>
                <span>
                  <span className="block font-display text-[clamp(1.3rem,2.7vw,2.2rem)] font-light leading-[1.05] tracking-tight">{x.nome}</span>
                  <span className={`mt-1.5 block text-[14px] leading-snug text-black/70 md:hidden`}>{x.detalhe}</span>
                </span>
                <span className={`${ROTULO} hidden text-right text-black/70 md:block`}>{x.detalhe}</span>
              </motion.li>
            ))}
          </ul>
          <Total />
          <BotaoWhatsapp className="border-t border-white/25 bg-[#0a0a0a] text-white hover:bg-[#2a2a2a]">Quero fechar a campanha</BotaoWhatsapp>
        </div>
        <p className="mt-5 max-w-[70ch] text-[14px] leading-relaxed text-black/65">Não inclui tráfego pago, publicação nos perfis, cobertura de Stories ou captações adicionais.</p>
      </div>
    </section>
  );
}
