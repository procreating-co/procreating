"use client";

import Image from "next/image";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { INSTITUICAO, type Midia as TipoMidia } from "./dados";
import { diaSP } from "./cronograma";


/** Medição (Vercel Analytics, já ativo no layout raiz). Nunca quebra a navegação. */
export function rastrear(evento: string, dados?: Record<string, string>) {
  try {
    track(evento, dados);
  } catch {
    /* sem analytics: ignora */
  }
}

// ───────────────────────────── Preferências do aparelho ─────────────────────────────

const CONSULTA = "(prefers-reduced-motion: reduce)";
const assinarMovimento = (aviso: () => void) => {
  const m = window.matchMedia(CONSULTA);
  m.addEventListener("change", aviso);
  return () => m.removeEventListener("change", aviso);
};
/** "Movimento reduzido" sem divergência de hidratação (servidor e hidratação: `false`). */
export const useReduzido = () => useSyncExternalStore(assinarMovimento, () => window.matchMedia(CONSULTA).matches, () => false);

const nada = () => () => {};
/**
 * Dia civil em São Paulo. As páginas são regeneradas de hora em hora com o dia do servidor; no
 * navegador, o dia é conferido de novo (contagens como "faltam 9 dias" nunca ficam velhas).
 */
export function useHoje(servidor: string) {
  return useSyncExternalStore(nada, () => diaSP(new Date()), () => servidor);
}

// ───────────────────────────── Ações ─────────────────────────────

/**
 * Um formato de botão, três papéis:
 *  · `acao` (vermelho, a única cor de ação): o passo principal da tela;
 *  · `ir` (tinta): navega para uma página;
 *  · `ver` (contorno): ação secundária.
 */
export function Botao({
  href,
  children,
  v = "ir",
  tam,
  className = "",
  rotuloAcessivel,
  evento,
  onClick,
}: {
  href: string;
  children: ReactNode;
  v?: "acao" | "ir" | "ver";
  tam?: "p";
  className?: string;
  rotuloAcessivel?: string;
  evento?: [string, Record<string, string>?];
  onClick?: () => void;
}) {
  const externo = /^https?:/.test(href);
  const props = {
    "data-v": v,
    "data-tam": tam,
    "aria-label": rotuloAcessivel,
    className: `ge-btn ${className}`,
    onClick: () => {
      if (evento) rastrear(evento[0], evento[1]);
      onClick?.();
    },
  };
  if (externo)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

/** Link de texto (navegação terciária). */
export function LinkTexto({ href, children, className = "", evento }: { href: string; children: ReactNode; className?: string; evento?: [string, Record<string, string>?] }) {
  const externo = /^https?:/.test(href);
  const aoClicar = () => evento && rastrear(evento[0], evento[1]);
  return externo ? (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={aoClicar} className={`ge-link ${className}`}>
      {children}
    </a>
  ) : (
    <Link href={href} onClick={aoClicar} className={`ge-link ${className}`}>
      {children}
    </Link>
  );
}

// ───────────────────────────── Marca ─────────────────────────────

/** Logotipo oficial quando existir em `INSTITUICAO.brasao`; até lá, a sigla em texto. Nunca redesenhado. */
export function Marca({ escuro = false }: { escuro?: boolean }) {
  const b = INSTITUICAO.brasao;
  return (
    <span className={`flex items-center gap-3 ${escuro ? "text-white" : "text-[var(--tinta)]"}`}>
      {b && <Image src={b.src} alt={b.alt} width={b.largura} height={b.altura} className="h-10 w-auto" priority />}
      <span className="text-[22px] font-bold leading-none tracking-[-0.02em]">{INSTITUICAO.sigla}</span>
    </span>
  );
}

// ───────────────────────────── Mídia ─────────────────────────────

/** Foto ou vídeo real. Vídeo sempre com controles, sem som. */
export function Midia({ midia, sizes, prioridade = false, className = "object-cover" }: { midia: TipoMidia; sizes: string; prioridade?: boolean; className?: string }) {
  const [ok, setOk] = useState(false);
  if (midia.tipo === "video")
    return (
      <video
        src={midia.src}
        poster={midia.poster}
        controls
        muted
        playsInline
        preload="none"
        aria-label={midia.alt}
        onLoadedData={() => setOk(true)}
        data-carregada={ok || !!midia.poster}
        className={`ge-midia absolute inset-0 size-full ${className}`}
      />
    );
  return <Image src={midia.src} alt={midia.alt} fill sizes={sizes} priority={prioridade} onLoad={() => setOk(true)} data-carregada={ok} className={`ge-midia ${className}`} />;
}
