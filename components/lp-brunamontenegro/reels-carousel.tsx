"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type Reel = { src: string; poster: string; title: string };

/**
 * Carrossel de reels (vídeos verticais 9:16) ao lado do FAQ. Rolagem horizontal com snap
 * (toque/arraste no mobile) + botões anterior/próximo e indicadores. Cada vídeo tem controles e
 * poster; ao dar play em um, os demais pausam. Sem autoplay (economiza dados; o usuário escolhe).
 */
export function ReelsCarousel({ items }: { items: Reel[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setActive(Math.max(0, Math.min(items.length - 1, i)));
  }, [items.length]);

  const go = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  // Pausa os outros vídeos quando um começa a tocar.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const vids = Array.from(el.querySelectorAll("video"));
    const onPlay = (e: Event) => {
      vids.forEach((v) => {
        if (v !== e.target) v.pause();
      });
    };
    vids.forEach((v) => v.addEventListener("play", onPlay));
    return () => vids.forEach((v) => v.removeEventListener("play", onPlay));
  }, []);

  return (
    <div className="mx-auto w-full max-w-[320px] lg:mx-0">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((r) => (
          <figure key={r.src} className="w-full shrink-0 snap-center">
            <div className="aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black">
              <video
                src={r.src}
                poster={r.poster}
                controls
                playsInline
                preload="none"
                className="size-full object-cover"
              />
            </div>
            <figcaption className="mt-3 text-[13px] text-[#F2EFE6]/70">{r.title}</figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-2" role="tablist" aria-label="Selecionar vídeo">
          {items.map((r, i) => (
            <button
              key={r.src}
              type="button"
              aria-label={`Ir para o vídeo ${i + 1}`}
              aria-selected={active === i}
              onClick={() => go(i)}
              className={`h-1.5 rounded-full transition-all ${active === i ? "w-6 bg-[#C6A781]" : "w-1.5 bg-white/25"}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Vídeo anterior"
            onClick={() => go(Math.max(0, active - 1))}
            disabled={active === 0}
            className="flex size-9 items-center justify-center rounded-full border border-white/15 text-[#F2EFE6] transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Próximo vídeo"
            onClick={() => go(Math.min(items.length - 1, active + 1))}
            disabled={active === items.length - 1}
            className="flex size-9 items-center justify-center rounded-full border border-white/15 text-[#F2EFE6] transition-colors hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
