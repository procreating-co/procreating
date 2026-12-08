"use client";

import { useEffect, useState } from "react";
import { optimizedGallerySrc } from "@/lib/gallery";

const SLIDE_MS = 5000;

/**
 * Fundo do Hero: slideshow de fotos (horizontais) em crossfade, em OPACIDADE BAIXA, atrás do
 * conteúdo. Uma imagem por vez aparece/some suavemente, com um leve "ken burns" (zoom lento).
 * As fotos passam pelo otimizador do Next (AVIF/WebP) pra ficarem leves — como o fundo é fraco,
 * não precisa de resolução máxima. Respeita `prefers-reduced-motion` (fica na 1ª foto, parado).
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
          src={optimizedGallerySrc(src, 1600, 75)}
          alt=""
          decoding="async"
          loading={i === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out ${
            i === active ? "opacity-[0.28] scale-105" : "opacity-0 scale-100"
          }`}
          style={{ transitionProperty: "opacity, transform", transitionDuration: i === active ? "2000ms, 7000ms" : "2000ms, 0ms" }}
        />
      ))}
      {/* Escurece pros textos do Hero continuarem legíveis sobre as fotos. */}
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background" />
    </div>
  );
}
