"use client";

import Image from "next/image";
import { track } from "@vercel/analytics";
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { INSTITUICAO, type Midia } from "./dados";

export const PX = "px-5 sm:px-8 lg:px-12";
export const WRAP = "mx-auto w-full max-w-[1360px]";

/** Rola até uma âncora respeitando "movimento reduzido". */
export function irPara(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

/**
 * Um único observador para o site inteiro: marca `.ge-visivel` em `.ge-revela` e `.ge-foto`.
 * O que já está na tela ao carregar é marcado antes de ativar o modo animado (sem piscar).
 */
export function useRevelar(raiz: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const alvos = Array.from(el.querySelectorAll<HTMLElement>(".ge-revela, .ge-foto, .ge-revela-linhas"));
    const h = window.innerHeight;
    alvos.forEach((a) => {
      const r = a.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) a.classList.add("ge-visivel");
    });
    el.classList.add("ge-js");
    const io = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("ge-visivel");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    alvos.filter((a) => !a.classList.contains("ge-visivel")).forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, [raiz]);
}

export function Revela({ children, className = "", atraso = 0, as: Tag = "div", id }: { children: ReactNode; className?: string; atraso?: number; as?: "div" | "p" | "li" | "header"; id?: string }) {
  return (
    <Tag id={id} className={`ge-revela ${className}`} style={{ ["--d" as string]: `${atraso}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Medição de cliques (Vercel Analytics, já ativo no layout raiz). Nunca quebra a navegação. */
export function rastrear(evento: string, dados?: Record<string, string>) {
  try {
    track(evento, dados);
  } catch {
    /* sem analytics: ignora */
  }
}

/** Título em linhas que sobem por trás de uma máscara ao entrar na tela. */
export function Linhas({ linhas, className = "", id, as: Tag = "h2" }: { linhas: ReactNode[]; className?: string; id?: string; as?: "h1" | "h2" | "h3" }) {
  return (
    <Tag id={id} className={`ge-revela-linhas ${className}`}>
      {linhas.map((l, i) => (
        <span key={i} className="ge-linha">
          <span className="block" style={{ ["--i" as string]: i } as CSSProperties}>
            {l}
          </span>
          {/* Espaço entre linhas: o texto do título (leitores de tela, busca, cópia) não junta as palavras. */}
          {i < linhas.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}

/** Rótulo curto em caixa alta acima de um título (eyebrow). */
export function Rotulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`ge-rotulo ${className}`}>{children}</p>;
}

/** Marca vermelha de abertura de seção. */
export function Marcador({ branco = false }: { branco?: boolean }) {
  return <span aria-hidden="true" className={`mb-7 block h-[3px] w-10 ${branco ? "bg-white" : "bg-[var(--vermelho)]"}`} />;
}

// ───────────────────────────── Ações ─────────────────────────────

export function Seta({ direcao = "direita" }: { direcao?: "direita" | "esquerda" | "baixo" }) {
  const rot = { direita: 0, esquerda: 180, baixo: 90 }[direcao];
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M1.5 8h12M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

type Tipo = "principal" | "contorno" | "branco";

/** Botão-link. Âncoras internas rolam suavemente; links externos abrem em nova aba. */
export function Acao({ href, children, tipo = "principal", className = "", rotuloAcessivel, seta = "direita", evento }: { href: string; children: ReactNode; tipo?: Tipo; className?: string; rotuloAcessivel?: string; seta?: "direita" | "baixo"; evento?: [string, Record<string, string>?] }) {
  const interno = href.startsWith("#");
  return (
    <a
      href={href}
      data-tipo={tipo}
      aria-label={rotuloAcessivel}
      {...(!interno && /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        if (evento) rastrear(evento[0], evento[1]);
        if (!interno) return;
        e.preventDefault();
        irPara(href.slice(1));
      }}
      className={`ge-acao ${className}`}
    >
      <span>{children}</span>
      <Seta direcao={seta} />
    </a>
  );
}

// ───────────────────────────── Marca ─────────────────────────────

/**
 * Logotipo oficial quando existir em `INSTITUICAO.brasao`; até lá, a sigla em texto.
 * A marca nunca é redesenhada, recortada ou distorcida.
 */
export function Marca({ tamanho = "grande", prioridade = false }: { tamanho?: "grande" | "pequena"; prioridade?: boolean }) {
  const b = INSTITUICAO.brasao;
  const grande = tamanho === "grande";
  return (
    <span className="flex items-center gap-4 text-white">
      {b && <Image src={b.src} alt={b.alt} width={b.largura} height={b.altura} className={grande ? "h-16 w-auto sm:h-20" : "h-12 w-auto"} priority={prioridade} />}
      <span className="flex flex-col gap-1.5">
        <span className={`ge-t leading-none ${grande ? "text-[30px] sm:text-[34px]" : "text-[26px]"}`} style={{ fontStretch: "100%", letterSpacing: "-0.02em" }}>
          {INSTITUICAO.sigla}
        </span>
        <span className="max-w-[30ch] text-[10.5px] font-semibold uppercase leading-[1.35] tracking-[0.1em] text-white/70">{INSTITUICAO.nome}</span>
      </span>
    </span>
  );
}

// ───────────────────────────── Mídia ─────────────────────────────

/** Foto ou vídeo real, com o mesmo estado de carregamento em todo o site. Vídeo sempre com controles. */
export function Midia({ midia, sizes, prioridade = false, className = "object-cover" }: { midia: Midia; sizes: string; prioridade?: boolean; className?: string }) {
  const [ok, setOk] = useState(false);
  if (midia.tipo === "video")
    return (
      <video
        src={midia.src}
        poster={midia.poster}
        controls
        muted
        playsInline
        preload="metadata"
        aria-label={midia.alt}
        onLoadedData={() => setOk(true)}
        data-carregada={ok || !!midia.poster}
        className={`ge-midia absolute inset-0 size-full ${className}`}
      />
    );
  return <Image src={midia.src} alt={midia.alt} fill sizes={sizes} priority={prioridade} onLoad={() => setOk(true)} data-carregada={ok} className={`ge-midia ${className}`} />;
}

// ───────────────────────────── Sinais vitais ─────────────────────────────

const n2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Traço de sinais vitais (linha de base com complexos P-QRS-T), elemento gráfico da identidade.
 * Só aritmética simples e arredondada: o mesmo resultado no servidor e no navegador.
 */
export function tracoVital({ largura, base, batidas, amplitude = 1, inicio = 0.4 }: { largura: number; base: number; batidas: number; amplitude?: number; inicio?: number }) {
  const passo = largura / batidas;
  const a = amplitude;
  let d = `M0 ${base}`;
  for (let i = 0; i < batidas; i++) {
    const x = n2(i * passo + passo * inicio);
    d +=
      ` L${x} ${base}` +
      ` q9 ${n2(-11 * a)} 18 0` + // onda P
      ` l12 0 l5 ${n2(7 * a)} l9 ${n2(-78 * a)} l10 ${n2(100 * a)} l7 ${n2(-29 * a)} l18 0` + // QRS
      ` q16 ${n2(-20 * a)} 32 0`; // onda T
  }
  return `${d} L${largura} ${base}`;
}

/**
 * Placa gráfica de um curso sem fotografia: grade técnica, contorno e um traço de sinais vitais próprio.
 * É uma composição de marca, não uma foto: nunca se passa por registro real.
 */
export function Placa({ indice }: { indice: number }) {
  const uid = useId().replace(/:/g, "");
  const v = [
    { base: 170, batidas: 3, amp: 1.2 },
    { base: 150, batidas: 4, amp: 1 },
    { base: 180, batidas: 2, amp: 1.35 },
    { base: 155, batidas: 5, amp: 0.9 },
    { base: 175, batidas: 3, amp: 1.1 },
    { base: 160, batidas: 2, amp: 1.25 },
    { base: 165, batidas: 4, amp: 1.05 },
  ][indice % 7];
  return (
    <div aria-hidden="true" className="ge-placa">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 800">
        <defs>
          <pattern id={`ge-g-${uid}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="#fff" strokeOpacity="0.06" />
          </pattern>
          <radialGradient id={`ge-r-${uid}`} cx="0.78" cy="0.22" r="0.9">
            <stop offset="0" stopColor="#000080" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000080" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="800" fill={`url(#ge-r-${uid})`} />
        <rect width="1200" height="800" fill={`url(#ge-g-${uid})`} />
        <path d={tracoVital({ largura: 1200, base: v.base, batidas: v.batidas, amplitude: v.amp, inicio: 0.3 + (indice % 7) * 0.05 })} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
