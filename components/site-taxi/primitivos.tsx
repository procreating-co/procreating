"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const PX = "px-5 sm:px-8 lg:px-12";
export const WRAP = "mx-auto w-full max-w-[1320px]";
export const ESCURO = `bg-[var(--preto)] text-[var(--papel)] ${PX} py-24 lg:py-36`;
export const CLARO = `bg-[var(--papel)] text-[var(--preto)] ${PX} py-24 lg:py-36`;
export const H2 = "tx-display text-[clamp(2.6rem,8.4vw,7.4rem)]";

/** Revela ao entrar na tela (uma vez). Com movimento reduzido, só a opacidade. */
export function Reveal({ children, delay = 0, className, y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Rótulo do capítulo: "01 / Nossa frota". */
export function Capitulo({ n, children, claro = false }: { n: string; children: ReactNode; claro?: boolean }) {
  return (
    <p className={`tx-rotulo flex items-center gap-3 ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--sol)]"}`}>
      <span>{n}</span>
      <span aria-hidden="true" className="opacity-60">
        /
      </span>
      <span>{children}</span>
    </p>
  );
}

/** Título em linhas que sobem por trás de uma máscara. Quem observa a entrada é o título inteiro
 *  (as linhas começam fora da máscara e nunca "entrariam" na tela sozinhas). */
const LINHA = { fora: { y: "110%" }, dentro: (i: number) => ({ y: "0%", transition: { duration: 1, delay: i * 0.09, ease: EASE } }) };
export function Linhas({ linhas, className = "", id }: { linhas: string[]; className?: string; id?: string }) {
  return (
    <motion.h2 id={id} className={className} initial="fora" whileInView="dentro" viewport={{ once: true, margin: "-5%" }}>
      {linhas.map((l, i) => (
        <span key={l} className="tx-linha">
          <motion.span className="block" variants={LINHA} custom={i}>
            {l}{" "}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}

/** Abertura de capítulo: rótulo, título em linhas e, ao lado, um texto curto (e o que mais vier). */
export function Abertura({ n, rotulo, id, linhas, texto, claro = false, tamanho = "text-[clamp(2.5rem,7vw,6.4rem)]", children }: { n: string; rotulo: string; id: string; linhas: string[]; texto?: ReactNode; claro?: boolean; tamanho?: string; children?: ReactNode }) {
  const titulo = (
    <>
      <Reveal>
        <Capitulo n={n} claro={claro}>
          {rotulo}
        </Capitulo>
      </Reveal>
      <Linhas id={id} className={`tx-display mt-8 ${tamanho}`} linhas={linhas} />
    </>
  );
  if (!texto && !children) return <div>{titulo}</div>;
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
      <div className="lg:col-span-8">{titulo}</div>
      <Reveal delay={0.1} className="lg:col-span-4 lg:pb-3">
        {texto && <p className={`max-w-[38ch] text-[18px] leading-relaxed ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--papel)]/85"}`}>{texto}</p>}
        {children}
      </Reveal>
    </div>
  );
}

/** Botão principal (amarelo) ou secundário (contorno), como link. */
export function Acao({ href, children, tipo = "principal", className = "", externo = false }: { href: string; children: ReactNode; tipo?: "principal" | "secundario" | "escuro"; className?: string; externo?: boolean }) {
  const estilo =
    tipo === "principal"
      ? "bg-[var(--sol)] text-[var(--preto)]"
      : tipo === "escuro"
        ? "bg-[var(--preto)] text-[var(--papel)]"
        : "border border-current text-current";
  return (
    <a href={href} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`tx-acao ${estilo} ${className}`}>
      <span>{children}</span>
      <span aria-hidden="true" className="tx-seta">
        →
      </span>
    </a>
  );
}
