"use client";

import Image from "next/image";
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { INSTITUICAO, type Curso, type Midia } from "./dados";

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
 * Um único observador para todo o site: marca `.ge-visivel` em `.ge-revela` e `.ge-revela-linhas`.
 * O que já está na tela ao carregar é marcado antes de ativar o modo animado (sem piscar).
 */
export function useRevelar(raiz: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const alvos = Array.from(el.querySelectorAll<HTMLElement>(".ge-revela, .ge-revela-linhas"));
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
      { rootMargin: "0px 0px -8% 0px" },
    );
    alvos.filter((a) => !a.classList.contains("ge-visivel")).forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, [raiz]);
}

// ───────────────────────────── Tipografia ─────────────────────────────

/** Título em linhas que sobem por trás de uma máscara ao entrar na tela (M01). */
export function Linhas({ linhas, className = "", id, as: Tag = "h2" }: { linhas: ReactNode[]; className?: string; id?: string; as?: "h2" | "h3" }) {
  return (
    <Tag id={id} className={`ge-revela-linhas ${className}`}>
      {linhas.map((l, i) => (
        <span key={i} className="ge-linha">
          <span className="block" style={{ ["--i" as string]: i } as CSSProperties}>
            {l}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export function Revela({ children, className = "", atraso = 0, as: Tag = "div" }: { children: ReactNode; className?: string; atraso?: number; as?: "div" | "p" | "li" }) {
  return (
    <Tag className={`ge-revela ${className}`} style={{ ["--d" as string]: `${atraso}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Rótulo do capítulo: "01 — Cursos". */
export function Capitulo({ n, children, claro = false }: { n: string; children: ReactNode; claro?: boolean }) {
  return (
    <p className={`ge-rotulo flex items-center gap-3 ${claro ? "text-[var(--tinta-suave)]" : "text-[var(--gelo)]"}`}>
      <span className={claro ? "text-[var(--azul)]" : "text-[var(--ouro)]"}>{n}</span>
      <span aria-hidden="true" className={`h-px w-8 ${claro ? "bg-[var(--ouro)]" : "bg-[var(--ouro)]/70"}`} />
      <span>{children}</span>
    </p>
  );
}

// ───────────────────────────── Ações ─────────────────────────────

export function Seta() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
      <path d="M1.5 8h12M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

type Tipo = "principal" | "contorno" | "branco";

/** Botão-link. Âncoras internas rolam suavemente; links externos abrem em nova aba. */
export function Acao({ href, children, tipo = "principal", className = "", rotuloAcessivel }: { href: string; children: ReactNode; tipo?: Tipo; className?: string; rotuloAcessivel?: string }) {
  const interno = href.startsWith("#");
  return (
    <a
      href={href}
      data-tipo={tipo}
      aria-label={rotuloAcessivel}
      {...(!interno && /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        if (!interno) return;
        e.preventDefault();
        irPara(href.slice(1));
      }}
      className={`ge-acao ${className}`}
    >
      <span>{children}</span>
      <Seta />
    </a>
  );
}

// ───────────────────────────── Marca ─────────────────────────────

/** Brasão oficial quando existir; até lá, só a sigla em texto (o brasão nunca é redesenhado). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  const b = INSTITUICAO.brasao;
  return (
    <span className="flex items-center gap-3 text-white">
      {b && <Image src={b.src} alt="" width={b.largura} height={b.altura} className="h-10 w-auto" priority />}
      <span className="text-[21px] font-semibold tracking-[-0.03em]">{INSTITUICAO.sigla}</span>
      {!compacta && (
        <span aria-hidden="true" className="hidden border-l border-[var(--ouro)]/40 pl-3 text-[10.5px] leading-[1.3] text-white/70 sm:block">
          Ensino e Treinamento
          <br />
          em Saúde e Prevenção
        </span>
      )}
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

/**
 * Placa gráfica de um curso sem fotografia: padrão de linhas próprio de cada curso e o número.
 * É uma composição de marca, não uma foto: nunca se passa por registro real.
 */
export function Placa({ curso, indice }: { curso: Curso; indice: number }) {
  const angulo = [18, -24, 62, -58, 4][indice % 5];
  const passo = [14, 18, 11, 16, 20][indice % 5];
  // id único por instância: a mesma placa aparece no desktop e no mobile (um deles em display:none).
  const uid = `${curso.id}-${useId().replace(/:/g, "")}`;
  return (
    <div aria-hidden="true" className="ge-placa bg-[var(--azul-2)] text-white">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300">
        <defs>
          <pattern id={`ge-p-${uid}`} width={passo} height={passo} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angulo})`}>
            <line x1="0" y1="0" x2="0" y2={passo} stroke="currentColor" strokeOpacity="0.13" strokeWidth="1" />
          </pattern>
          <radialGradient id={`ge-r-${uid}`} cx="0.72" cy="0.28" r="0.85">
            <stop offset="0" stopColor="#000080" stopOpacity="0.95" />
            <stop offset="1" stopColor="#000080" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#ge-r-${uid})`} />
        <rect width="400" height="300" fill={`url(#ge-p-${uid})`} />
        <circle cx={290 - indice * 20} cy={96 + indice * 16} r="48" fill="none" stroke="#F0A900" strokeOpacity="0.8" strokeWidth="1" />
        <circle cx={290 - indice * 20} cy={96 + indice * 16} r="3.5" fill="#F0A900" />
      </svg>
    </div>
  );
}
