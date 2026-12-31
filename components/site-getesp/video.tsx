"use client";

import { useEffect, useRef, useState } from "react";
import { useReduzido } from "./base";

/**
 * Vídeo de fundo da primeira tela (atrás do compasso), quando houver registro REAL em `MIDIAS.heroVideo`:
 * sem som, em laço, `playsInline`, com poster; parado com movimento reduzido; botão discreto de pausa
 * (WCAG 2.2.2). Mídia provisória mostra "Imagem ilustrativa". Testado na V11 com um clipe temporário.
 */
export function VideoFundo({ src, poster, provisorio }: { src: string; poster: string; provisorio: boolean; credito?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduzido = useReduzido();
  const [tocando, setTocando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sinc = () => setTocando(!v.paused);
    const erro = () => setFalhou(true);
    v.addEventListener("play", sinc);
    v.addEventListener("pause", sinc);
    v.addEventListener("error", erro);
    if (reduzido) v.pause();
    else v.play().catch(sinc);
    sinc();
    return () => {
      v.removeEventListener("play", sinc);
      v.removeEventListener("pause", sinc);
      v.removeEventListener("error", erro);
    };
  }, [reduzido]);
  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setFalhou(true));
    else v.pause();
  };
  return (
    <>
      <video ref={ref} className="absolute inset-0 z-[1] size-full object-cover opacity-30" src={falhou ? undefined : src} poster={poster} muted loop playsInline autoPlay={!reduzido} preload="metadata" aria-hidden="true" />
      {!falhou && (
        <button type="button" onClick={alternar} aria-label={tocando ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo"} className="ge-video-pausa">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
            {tocando ? <path d="M3 1.5v9M9 1.5v9" stroke="currentColor" strokeWidth="1.8" /> : <path d="M3 1.5l7.5 4.5L3 10.5z" fill="currentColor" />}
          </svg>
        </button>
      )}
      {provisorio && <span className="absolute bottom-4 left-4 z-[3] text-[11px] font-semibold text-[var(--suave)]">Imagem ilustrativa</span>}
    </>
  );
}
