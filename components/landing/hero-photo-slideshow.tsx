"use client";

import { useEffect, useState } from "react";
import { optimizedGallerySrc } from "@/lib/gallery";

const SLIDE_MS = 4500;

/**
 * Fundo do Hero: slideshow de fotos (horizontais) em CROSSFADE (fade in/out), atrás do conteúdo.
 * Uma foto por vez aparece e some suavemente, com um leve "ken burns" (zoom lento). As fotos
 * passam pelo otimizador do Next (AVIF/WebP) a 1920px — largura VÁLIDA (w=1600 dá 400). Respeita
 * `prefers-reduced-motion` (fica na 1ª foto, parada). Opacidade alta o bastante pra ver as fotos
 * passando, com um escurecido por cima pra o texto do Hero continuar legível.
 */
export function HeroPhotoSlideshow({ srcs }: { srcs: string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (srcs.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % srcs.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [srcs.length]);

  if (srcs.length === 0) return null;

  return (
    <div aria-hidden="true" className="absolute inset-0">
      {srcs.map((src, i) => (
        <img
          key={src}
          src={optimizedGallerySrc(src, 1920, 75)}
          alt=""
          decoding="async"
          loading={i === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out ${
            i === active ? "opacity-100 scale-105" : "opacity-0 scale-100"
          }`}
          style={{ transitionProperty: "opacity, transform", transitionDuration: i === active ? "1800ms, 6000ms" : "1800ms, 0ms" }}
        />
      ))}
      {/* Escurecido pros textos do Hero continuarem legíveis sobre as fotos. */}
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-background" />
    </div>
  );
}
