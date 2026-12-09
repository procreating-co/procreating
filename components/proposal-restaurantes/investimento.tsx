"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { CalendarDays, ChevronDown } from "lucide-react";
import { brl, valorReferencia } from "./config";
import { Reveal, prefereMenosMovimento, useEmVista, useProposta } from "./primitives";

/**
 * 04 · Projeto — o investimento, com EMPILHAMENTO DE VALOR: cada entrega entra na pilha com o
 * valor de contratá-la separadamente, o total sobe, é riscado, e aparece o pagamento único.
 * Depois, simulador de parcelas (tabela de `proposta.investimento.parcelas`).
 * Com movimento reduzido, tudo aparece no estado final.
 */

const inteiro = (v: number) => brl(v).replace(/,00$/, "");

/** Número que sobe suavemente até `valor`. */
function Contador({ valor, className = "" }: { valor: number; className?: string }) {
  const [mostrado, setMostrado] = useState(valor);
  const atual = useRef(valor);
  useEffect(() => {
    if (prefereMenosMovimento()) {
      atual.current = valor;
      setMostrado(valor);
      return;
    }
    const c = animate(atual.current, valor, {
      duration: 0.7,
      ease: "easeOut",
      onUpdate: (v) => {
        atual.current = v;
        setMostrado(Math.round(v));
      },
    });
    return () => c.stop();
  }, [valor]);
  return <span className={`tabular-nums ${className}`}>{inteiro(mostrado)}</span>;
}

function Simulador() {
  const { proposta } = useProposta();
  const { parcelas, valor } = proposta.investimento;
  const [aberto, setAberto] = useState(false);
  const [n, setN] = useState(parcelas[parcelas.length - 1]?.n ?? 12);
  const escolhida = parcelas.find((p) => p.n === n) ?? parcelas[parcelas.length - 1];

  return (
    <div className="bg-white text-[#0a0a0a]">
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">À vista no PIX</p>
          <p className="mt-2 font-display text-[clamp(2.2rem,5vw,3.25rem)] font-light leading-none tracking-tight">{brl(valor)}</p>
        </div>
        {parcelas.length > 0 && (
          <button
            type="button"
            onClick={() => setAberto((a) => !a)}
            aria-expanded={aberto}
            aria-controls="simulador-parcelas"
            className="inline-flex min-h-12 items-center justify-center gap-2 border border-black px-6 text-sm font-medium transition-colors hover:bg-black hover:text-white"
          >
            {aberto ? "Fechar simulação" : "Simular parcelamento"}
            <ChevronDown className={`size-4 transition-transform motion-reduce:transition-none ${aberto ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {aberto && escolhida && (
          <motion.div
            id="simulador-parcelas"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-black/10 p-6 sm:p-8">
              <p id="rotulo-parcelas" className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">
                Parcelas no cartão
              </p>
              <div role="radiogroup" aria-labelledby="rotulo-parcelas" className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-11">
                {parcelas.map((p) => (
                  <button
                    key={p.n}
                    type="button"
                    role="radio"
                    aria-checked={p.n === n}
                    onClick={() => setN(p.n)}
                    className={`min-h-11 border font-mono text-sm transition-colors ${
                      p.n === n ? "border-black bg-black text-white" : "border-black/15 hover:border-black"
                    }`}
                  >
                    {p.n}x
                  </button>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2" aria-live="polite">
                <p className="font-display text-[clamp(1.9rem,4.4vw,2.75rem)] font-light leading-none tracking-tight">
                  {escolhida.n}x de <span className="tabular-nums">{brl(escolhida.valor)}</span>
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/55">
                  Total no cartão: <span className="tabular-nums">{brl(escolhida.valor * escolhida.n)}</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Investimento() {
  const { proposta } = useProposta();
  const inv = proposta.investimento;
  const refs = inv.referencias;
  const N = refs.length;
  const soma = valorReferencia(inv);
  const desconto = Math.round((1 - inv.valor / soma) * 100);
  const maxParcelas = inv.parcelas.reduce((m, p) => Math.max(m, p.n), 1);

  const pilha = useRef<HTMLDivElement>(null);
  const visto = useEmVista(pilha, { uma: true, limiar: 0.05, margem: "0px 0px -30% 0px" });
  // 0 = nada · 1..N = itens empilhados · N+1 = soma riscada · N+2 = preço revelado
  const [passo, setPasso] = useState(0);
  useEffect(() => {
    if (!visto) return;
    if (prefereMenosMovimento()) {
      setPasso(N + 2);
      return;
    }
    let p = 0;
    const id = window.setInterval(() => {
      p += 1;
      setPasso(p);
      if (p >= N + 2) window.clearInterval(id);
    }, 750);
    return () => window.clearInterval(id);
  }, [visto, N]);

  const acumulado = refs.slice(0, Math.min(passo, N)).reduce((t, r) => t + r.valor, 0);
  const riscado = passo >= N + 1;
  const revelado = passo >= N + 2;

  return (
    <section id="investimento" className="bg-[#0a0a0a] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <p className="flex items-center gap-3.5 font-mono text-[0.72rem] uppercase tracking-[0.28em] text-white/75 sm:text-[0.8rem]">
            <span className="h-px w-8 bg-white/35 sm:w-12" aria-hidden="true" />O investimento
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h3 className="mt-8 max-w-[18ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Se você contratasse cada entrega separadamente…
          </h3>
        </Reveal>

        {/* A pilha */}
        <div ref={pilha} className="mt-14 lg:mt-20">
          <ol>
            {refs.map((r, i) => {
              const dentro = passo > i;
              return (
                <motion.li
                  key={r.item}
                  initial={false}
                  animate={{ opacity: dentro ? 1 : 0.12, x: dentro ? 0 : -16 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 border-t border-white/15 py-6 sm:gap-x-8 sm:py-8"
                >
                  <span className="font-display text-[clamp(2rem,5vw,3.75rem)] font-light leading-none tracking-tight tabular-nums">{r.qtd}</span>
                  <div className="min-w-0 pt-1">
                    <p className="font-display text-xl font-light tracking-tight sm:text-3xl">{r.item}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {r.inclui.map((x) => (
                        <li key={x} className="border border-white/20 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/70 sm:text-[10px]">
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="pt-1 font-display text-lg font-light tabular-nums text-white/80 sm:text-3xl">{inteiro(r.valor)}</span>
                </motion.li>
              );
            })}
          </ol>

          {/* Soma */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-y border-white/40 py-6 sm:py-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">Valor somado</p>
            <p className="relative">
              <Contador
                valor={acumulado}
                className={`font-display text-[clamp(2.8rem,8vw,6.5rem)] font-light leading-none tracking-tight transition-colors duration-500 ${riscado ? "text-white/35" : "text-white"}`}
              />
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: riscado ? 1 : 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="absolute inset-x-[-4%] top-1/2 h-[3px] origin-left -rotate-3 bg-[#ff3b30]"
              />
            </p>
          </div>
        </div>

        {/* O preço */}
        <motion.div
          initial={false}
          animate={{ opacity: revelado ? 1 : 0, y: revelado ? 0 : 24 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          inert={!revelado}
          className="mt-16 grid gap-10 lg:mt-24 xl:grid-cols-12 xl:items-end xl:gap-16"
        >
          <div className="xl:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">No Projeto {proposta.ano}, tudo isso por</p>
            <p className="mt-4 font-display text-[clamp(4.5rem,15vw,8.5rem)] font-light leading-[0.85] tracking-tight">{inteiro(inv.valor)}</p>
            <p className="mt-5 text-lg text-white/75 sm:text-xl">
              Pagamento único{maxParcelas > 1 ? ` · em até ${maxParcelas}x no cartão` : ""}.
            </p>
            {desconto > 0 && (
              <p className="mt-5 inline-block bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-black">
                {desconto}% abaixo da soma das entregas avulsas
              </p>
            )}
          </div>
          <div className="xl:col-span-6">
            <Simulador />
            <a
              href={proposta.agendamento}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-3 border border-white/40 px-7 text-base font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <CalendarDays className="size-5" />
              Agendar reunião de alinhamento
            </a>
          </div>
        </motion.div>

        <p className="mt-12 max-w-3xl font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-white/40">
          Valores avulsos de referência, com base em faixas públicas de mercado para cada serviço contratado separadamente.
          Parcelamento no cartão com acréscimo; o total de cada opção aparece na simulação. O documentário do primeiro passo
          continua gratuito e independente deste projeto.
        </p>
      </div>
    </section>
  );
}
