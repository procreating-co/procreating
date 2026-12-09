"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { PropostaRestaurante } from "./config";
import { ROTULO_ORIGEM, type Origem, type Video } from "./data";

// ────────────────────────────────────────────────────────────────────────────────────────────
// Contexto da proposta (configuração do restaurante) e do player
// ────────────────────────────────────────────────────────────────────────────────────────────

const PropostaCtx = createContext<{ proposta: PropostaRestaurante; abrirVideo: (v: Video) => void } | null>(null);

export const PropostaProvider = PropostaCtx.Provider;

export function useProposta() {
  const ctx = useContext(PropostaCtx);
  if (!ctx) throw new Error("useProposta fora de PropostaProvider");
  return ctx;
}

export const prefereMenosMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** `true` enquanto o elemento estiver na área visível (ou, com `uma`, a partir da 1ª vez). */
export function useEmVista<T extends Element>(ref: RefObject<T | null>, { uma = false, margem = "0px", limiar = 0.25 } = {}) {
  const [emVista, setEmVista] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setEmVista(e.isIntersecting);
        if (e.isIntersecting && uma) io.disconnect();
      },
      { rootMargin: margem, threshold: limiar },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, uma, margem, limiar]);
  return emVista;
}

/**
 * Vídeo mudo em loop que só baixa/toca enquanto visível (`preload="none"` + pôster). Com
 * movimento reduzido, fica parado no pôster. Decorativo: o som fica para o modal.
 */
export function VideoMudo({ video, className = "" }: { video: Video; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const visivel = useEmVista(ref, { limiar: 0.35 });
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (visivel && !prefereMenosMovimento()) v.play().catch(() => {});
    else v.pause();
  }, [visivel]);
  return (
    <video
      ref={ref}
      src={video.src}
      poster={video.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={className}
    />
  );
}

/**
 * Primitivos da proposta de restaurantes. `Reveal` e `SectionLabel` seguem a mesma linguagem da
 * proposta do Nikō (`components/proposal-nikoba`), copiados localmente de propósito — as
 * propostas da Procreating são one-offs isolados e não compartilham componentes entre si.
 */

/** Revela o conteúdo ao entrar na viewport (uma vez). Sob `prefers-reduced-motion`, o
 *  `MotionConfig reducedMotion="user"` da página remove o deslocamento e mantém só a opacidade. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Numeração discreta da seção (linha + mono em caixa alta). */
export function SectionLabel({ n, children, tone = "dark" }: { n?: string; children: ReactNode; tone?: "dark" | "light" }) {
  const line = tone === "dark" ? "bg-white/35" : "bg-black/30";
  const text = tone === "dark" ? "text-white/75" : "text-black/65";
  return (
    <p className={`flex items-center gap-3.5 font-mono text-[0.72rem] uppercase tracking-[0.28em] sm:text-[0.8rem] ${text}`}>
      <span className={`h-px w-8 sm:w-12 ${line}`} aria-hidden="true" />
      {n && <span>{n}</span>}
      {n && <span aria-hidden="true">—</span>}
      <span>{children}</span>
    </p>
  );
}

/** Nota de procedência (só aparece para mídias que NÃO são autorais). */
export function OrigemNota({ origem, className = "", tone = "dark" }: { origem: Origem; className?: string; tone?: "dark" | "light" }) {
  const rotulo = ROTULO_ORIGEM[origem];
  if (!rotulo) return null;
  return (
    <span
      className={`font-mono text-[10px] uppercase leading-snug tracking-[0.18em] ${tone === "dark" ? "text-white/60" : "text-black/50"} ${className}`}
    >
      {rotulo}
    </span>
  );
}

/**
 * Player em modal (um único vídeo com som por vez). Fecha por botão, toque fora, ou Esc (Radix).
 * O `<video>` só é montado com o modal aberto — nada é baixado antes do clique. Tela cheia pelos
 * controles nativos (inclusive iOS).
 */
export function VideoModal({ video, onClose }: { video: Video | null; onClose: () => void }) {
  // Ref de callback: o Radix monta o conteúdo no portal depois do commit, então um useEffect
  // ainda veria `null`. Dá play assim que o <video> existe (gesto do usuário ainda ativo).
  const tocarAoMontar = useCallback((v: HTMLVideoElement | null) => {
    if (!v) return;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {/* sem autoplay: os controles ficam visíveis */});
  }, []);

  const vertical = video?.formato === "vertical";
  const rotulo = video ? ROTULO_ORIGEM[video.origem] : null;

  return (
    <Dialog.Root open={!!video} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/90 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[90] flex w-[calc(100vw-2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <div className="mb-3 flex w-full items-end justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="truncate font-mono text-[11px] uppercase tracking-[0.2em] text-white/85">
                {video?.titulo}
              </Dialog.Title>
              {rotulo && <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{rotulo}</p>}
            </div>
            <Dialog.Close
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Fechar vídeo"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {video && (
            <video
              ref={tocarAoMontar}
              key={video.src}
              src={video.src}
              poster={video.poster}
              controls
              playsInline
              preload="metadata"
              className={`block bg-black ${vertical ? "max-h-[78svh] w-auto max-w-full aspect-[9/16]" : "max-h-[78svh] w-full aspect-video"}`}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Ícone do WhatsApp (lucide não traz marcas) — mesmo glifo de `components/pros/creative-splash.tsx`. */
export function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.82c2.17 0 4.21.85 5.74 2.38a8.08 8.08 0 0 1 2.38 5.73c0 4.47-3.64 8.1-8.11 8.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.07.81.82-3-.19-.31a8.07 8.07 0 0 1-1.24-4.32c0-4.47 3.64-8.1 8.1-8.1Zm-2.8 4.38c-.15 0-.39.06-.6.28-.2.22-.78.76-.78 1.86s.8 2.16.91 2.31c.11.15 1.57 2.39 3.8 3.35.53.23.95.37 1.27.47.53.17 1.02.15 1.4.09.43-.06 1.32-.54 1.5-1.06.19-.52.19-.97.13-1.06-.05-.09-.2-.15-.42-.26-.22-.11-1.32-.65-1.52-.72-.2-.08-.35-.11-.5.11-.14.22-.57.72-.7.87-.13.15-.26.17-.48.06-.22-.11-.93-.34-1.77-1.09-.65-.58-1.1-1.3-1.22-1.52-.13-.22-.01-.34.1-.45.1-.1.22-.26.33-.39.11-.13.14-.22.22-.37.07-.15.04-.28-.02-.39-.06-.11-.5-1.2-.68-1.64-.18-.43-.36-.37-.5-.38-.13 0-.28-.01-.43-.01Z" />
    </svg>
  );
}
