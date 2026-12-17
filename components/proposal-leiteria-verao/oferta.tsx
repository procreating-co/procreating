"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionLabel, WhatsappIcon, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { CLARO, EASE, H2, WRAP } from "@/components/proposal-leiteria/estilo";
import { CAMPANHA, ITENS, reais } from "./config";

/** Subtotais da soma, com uma pausa em cada item: 0 → 500 → 2.500 → 4.000. */
const PASSOS = ITENS.reduce<number[]>((p, x) => [...p, p[p.length - 1] + x.valor, p[p.length - 1] + x.valor], [0]).slice(0, -1);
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
    const soma = animate(0, PASSOS, {
      duration: parado ? 0 : 2.4,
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
        </motion.div>
      </div>
    </div>
  );
}

/** Uma folha da pilha: cai e assenta sobre a anterior. */
function Camada({ i, className = "", children }: { i: number; className?: string; children: ReactNode }) {
  return (
    <motion.li
      className={`lv-camada ${className} ${PAPEIS[i]}`}
      initial={{ opacity: 0, y: -70, rotate: i % 2 ? 1.6 : -1.6 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 210, damping: 21, delay: 0.1 + i * 0.16 }}
    >
      {children}
    </motion.li>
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
            <Camada i={0} className="lv-camada-data">
              <span className="lv-marca font-display font-light tabular-nums">22/12/26</span>
              <span className="font-display text-[clamp(1.1rem,2.2vw,1.8rem)] font-light leading-[1.15] tracking-tight">Terça-feira, {CAMPANHA.horario} em Atlântida.</span>
            </Camada>
            {ITENS.map((x, i) => (
              <Camada key={x.nome} i={i + 1}>
                <span className="lv-marca font-display font-light tabular-nums" aria-hidden={x.marca === "+" || undefined}>
                  {x.marca}
                </span>
                <span className="font-display text-[clamp(1.1rem,2.7vw,2.2rem)] font-light leading-[1.1] tracking-tight">{x.nome}</span>
                <span className="whitespace-nowrap text-right font-display text-[clamp(1.2rem,2.7vw,2.2rem)] font-light leading-none tracking-tight tabular-nums">{reais(x.valor)}</span>
              </Camada>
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
