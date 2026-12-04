"use client";

import { useEffect, useRef } from "react";

/**
 * Vídeo "Quem sou eu" no bloco Sobre, no lugar da foto. Toca automaticamente (mudo, inline, em
 * loop) quando entra na viewport ao rolar e pausa ao sair — economiza bateria/dados e respeita
 * autoplay das políticas de mobile (precisa ser muted + playsInline). Usa a foto como poster,
 * então o bloco já aparece bem mesmo enquanto o vídeo carrega ou se ele não estiver disponível.
 */
export function SobreVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduce) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      controls
      controlsList="nodownload"
      preload="auto"
      className="absolute inset-0 size-full object-cover"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
