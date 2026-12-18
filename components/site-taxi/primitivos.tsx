"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { A_CONFIRMAR, type Foto } from "./config";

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

/** Rótulo do capítulo: número, traço e nome. */
export function Capitulo({ n, children, claro = false }: { n: string; children: ReactNode; claro?: boolean }) {
  return (
    <p className={`tx-rotulo flex items-center gap-3 ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--sol)]"}`}>
      <span>{n}</span>
      <span aria-hidden="true" className={`h-px w-10 ${claro ? "bg-[var(--preto)]/40" : "bg-[var(--sol)]/60"}`} />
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

/** Valor confirmado, ou o aviso de que ainda falta. */
export function Valor({ v, claro = false }: { v: string | null | undefined; claro?: boolean }) {
  if (v) return <>{v}</>;
  return <Pendente claro={claro} />;
}

export function Pendente({ claro = false, children = A_CONFIRMAR }: { claro?: boolean; children?: ReactNode }) {
  return (
    <span className={`tx-pendente ${claro ? "border-[var(--preto)]/35 text-[var(--tinta-suave)]" : "border-[var(--papel)]/35 text-[var(--papel)]/75"}`}>{children}</span>
  );
}

/**
 * Espaço de fotografia. Com foto real, `next/image`; sem ela, um quadro com marcas de corte dizendo
 * qual foto entra ali. Nunca uma imagem de banco no lugar do veículo ou do motorista.
 */
export function Quadro({ foto, legenda, proporcao, claro = false, sizes, prioridade = false }: { foto: Foto | null; legenda: string; proporcao: string; claro?: boolean; sizes: string; prioridade?: boolean }) {
  return (
    <figure className="m-0">
      <div className={`tx-quadro relative overflow-hidden ${proporcao} ${claro ? "bg-[#e7e3d8]" : "bg-[var(--grafite)]"}`}>
        {foto ? (
          <Image src={foto.src} alt={foto.alt} fill sizes={sizes} priority={prioridade} className="tx-foto object-cover" />
        ) : (
          <div className={`absolute inset-0 grid place-items-center p-6 text-center ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--papel)]/70"}`}>
            <span aria-hidden="true" className="tx-cantos" />
            <span className="tx-rotulo max-w-[22ch] leading-relaxed">Fotografia a enviar</span>
          </div>
        )}
      </div>
      <figcaption className={`tx-rotulo mt-3 ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--cinza)]"}`}>{legenda}</figcaption>
    </figure>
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
