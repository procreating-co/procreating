"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useSyncExternalStore, type ReactNode } from "react";
import { CURSOS, INSTITUICAO, type Curso, type Midia } from "./dados";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const PX = "px-5 sm:px-8 lg:px-12";
export const WRAP = "mx-auto w-full max-w-[1400px]";

// ───────────────────────────── Curso em consulta (compartilhado entre blocos) ─────────────────────────────

let consultaAtual: string | null = null;
const ouvintes = new Set<() => void>();
export function definirConsulta(cursoId: string | null) {
  consultaAtual = cursoId;
  ouvintes.forEach((f) => f());
}
export function useConsulta(): Curso | null {
  const id = useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => consultaAtual,
    () => null,
  );
  return CURSOS.find((c) => c.id === id) ?? null;
}

/** Rola até uma âncora respeitando "movimento reduzido". */
export function irPara(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
}

// ───────────────────────────── Tipografia ─────────────────────────────

/** M01 · título em linhas que sobem por trás de uma máscara, ao entrar na tela. */
const LINHA = { fora: { y: "106%" }, dentro: (i: number) => ({ y: "0%", transition: { duration: 1, delay: i * 0.08, ease: EASE } }) };
export function Linhas({ linhas, className = "", id, as = "h2" }: { linhas: string[]; className?: string; id?: string; as?: "h2" | "h3" | "p" }) {
  const Tag = as === "h2" ? motion.h2 : as === "h3" ? motion.h3 : motion.p;
  return (
    <Tag id={id} className={className} initial="fora" whileInView="dentro" viewport={{ once: true, margin: "-6%" }}>
      {linhas.map((l, i) => (
        <span key={l} className="ge-linha">
          <motion.span className="block" variants={LINHA} custom={i}>
            {l}{" "}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({ children, delay = 0, className, y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.85, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/** Rótulo do capítulo: "01 / AGENDA GETESP". */
export function Capitulo({ n, children, claro = false, sobreCor = false }: { n: string; children: ReactNode; claro?: boolean; sobreCor?: boolean }) {
  return (
    <p className={`ge-rotulo flex items-center gap-3 ${claro ? "text-[var(--tinta-suave)]" : sobreCor ? "text-white" : "text-[var(--gelo)]"}`}>
      <span className={claro ? "text-[var(--azul)]" : sobreCor ? "text-white" : "text-[var(--ouro)]"}>{n}</span>
      <span aria-hidden="true" className={`h-px w-8 ${claro ? "bg-[var(--azul)]/30" : sobreCor ? "bg-white/60" : "bg-[var(--ouro)]/60"}`} />
      <span>{children}</span>
    </p>
  );
}

// ───────────────────────────── Ações ─────────────────────────────

export function Seta() {
  return (
    <span aria-hidden="true" className="ge-seta">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M1 6h9.5M6.5 2 10.5 6l-4 4" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  );
}

type Tipo = "principal" | "contorno" | "azul" | "branco";

/**
 * Botão-link. Destinos internos (`#ancora`) rolam suavemente; `cursoId` registra o curso de interesse
 * para o bloco de contato. Externos abrem em nova aba.
 */
export function Acao({
  href,
  children,
  tipo = "principal",
  className = "",
  externo = false,
  cursoId,
  pequeno = false,
  rotuloAcessivel,
}: {
  href: string;
  children: ReactNode;
  tipo?: Tipo;
  className?: string;
  externo?: boolean;
  cursoId?: string;
  pequeno?: boolean;
  rotuloAcessivel?: string;
}) {
  return (
    <a
      href={href}
      data-tipo={tipo}
      aria-label={rotuloAcessivel}
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        if (cursoId) definirConsulta(cursoId);
        if (!externo && href.startsWith("#")) {
          e.preventDefault();
          irPara(href.slice(1));
          history.replaceState(null, "", href);
        }
      }}
      className={`ge-acao ${pequeno ? "ge-acao-p" : ""} ${className}`}
    >
      <span>{children}</span>
      <Seta />
    </a>
  );
}

// ───────────────────────────── Marca ─────────────────────────────

/** Logo oficial quando existir; até lá, marca tipográfica (sem desenhar um logo novo). */
export function Marca({ claro = false, compacta = false }: { claro?: boolean; compacta?: boolean }) {
  const logo = INSTITUICAO.logo;
  if (logo) return <Image src={logo.src} alt={logo.alt} width={logo.largura} height={logo.altura} className="h-9 w-auto" priority />;
  return (
    <span className={`flex items-center gap-3 ${claro ? "text-[var(--azul)]" : "text-white"}`}>
      <span className="text-[22px] font-semibold tracking-[-0.04em]">{INSTITUICAO.sigla}</span>
      {!compacta && (
        <span aria-hidden="true" className={`hidden border-l pl-3 text-[10.5px] leading-[1.25] sm:block ${claro ? "border-[var(--azul)]/25 text-[var(--tinta-suave)]" : "border-white/25 text-white/70"}`}>
          Ensino e Treinamento
          <br />
          em Saúde e Prevenção
        </span>
      )}
    </span>
  );
}

// ───────────────────────────── Mídia ─────────────────────────────

export function Foto({ midia, sizes, prioridade = false, className = "object-cover" }: { midia: Midia; sizes: string; prioridade?: boolean; className?: string }) {
  if (midia.tipo === "video")
    return <video src={midia.src} poster={midia.poster} muted playsInline autoPlay loop preload="metadata" aria-label={midia.alt} className={`absolute inset-0 size-full ${className}`} />;
  return <Image src={midia.src} alt={midia.alt} fill sizes={sizes} priority={prioridade} className={className} />;
}

/**
 * Placa gráfica de um curso sem fotografia: padrão de linhas próprio de cada curso, o número e o nome.
 * É uma composição de marca, não uma foto: nunca se passa por registro real.
 */
export function Placa({ curso, indice, tom = "azul" }: { curso: Curso; indice: number; tom?: "azul" | "gelo" }) {
  const angulo = [18, -24, 62, -58, 4][indice % 5];
  const passo = [14, 18, 11, 16, 20][indice % 5];
  const azul = tom === "azul";
  return (
    <div aria-hidden="true" className={`ge-placa ${azul ? "bg-[var(--azul-2)] text-white" : "bg-[var(--gelo)] text-[var(--azul)]"}`}>
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300">
        <defs>
          <pattern id={`ge-p-${curso.id}-${tom}`} width={passo} height={passo} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angulo})`}>
            <line x1="0" y1="0" x2="0" y2={passo} stroke="currentColor" strokeOpacity={azul ? 0.16 : 0.18} strokeWidth="1" />
          </pattern>
          <radialGradient id={`ge-r-${curso.id}-${tom}`} cx="0.7" cy="0.3" r="0.8">
            <stop offset="0" stopColor={azul ? "#000080" : "#ffffff"} stopOpacity="0.9" />
            <stop offset="1" stopColor={azul ? "#000080" : "#ffffff"} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#ge-r-${curso.id}-${tom})`} />
        <rect width="400" height="300" fill={`url(#ge-p-${curso.id}-${tom})`} />
        <circle cx={300 - indice * 22} cy={90 + indice * 18} r="46" fill="none" stroke="#F0A900" strokeWidth="1.2" />
        <circle cx={300 - indice * 22} cy={90 + indice * 18} r="4" fill="#F0A900" />
      </svg>
      <span className="ge-mono absolute right-4 top-3 text-[64px] font-medium leading-none tracking-[-0.06em] opacity-20 sm:text-[88px]">{String(indice + 1).padStart(2, "0")}</span>
    </div>
  );
}
