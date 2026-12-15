"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_VIDEO } from "./content";

type Conn = { saveData?: boolean; effectiveType?: string };

/**
 * Mídia do hero. Ordem de carregamento: HTML/CSS → fonte → pôster (servidor, LCP) → vídeo
 * (somente após hidratação, apenas UMA orientação, nunca em economia de dados/2G/movimento reduzido).
 * Sem vídeo configurado: luz de estúdio ambiente em CSS.
 * O controle "Pausar movimento" pausa o vídeo ou a luz ambiente.
 */
export function HeroMedia() {
  const temVideo = Boolean(HERO_VIDEO.horizontal || HERO_VIDEO.vertical);
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!temVideo) return;
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    const economia = conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (economia || reduz) {
      document.querySelector(".nk")?.setAttribute("data-motion", "paused");
      return;
    }
    const retrato = window.matchMedia("(orientation: portrait)").matches;
    const escolha = (retrato ? HERO_VIDEO.vertical ?? HERO_VIDEO.horizontal : HERO_VIDEO.horizontal ?? HERO_VIDEO.vertical)!;
    setSrc(escolha.mp4);
  }, [temVideo]);

  // Só reproduz enquanto o hero está visível (economiza CPU e bateria)
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      const pausado = document.querySelector(".nk")?.getAttribute("data-motion") === "paused";
      if (e.isIntersecting && !pausado) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  if (!temVideo) {
    return (
      <div className="nk-ambient" aria-hidden="true">
        <div className="nk-ambient__light" />
        <div className="nk-ambient__light nk-ambient__light--2" />
        <div className="nk-ambient__floor" />
        <div className="nk-grain" />
      </div>
    );
  }

  const h = HERO_VIDEO.horizontal;
  const v = HERO_VIDEO.vertical;
  return (
    <>
      <picture>
        {v && <source media="(orientation: portrait)" srcSet={v.poster} />}
        <img src={(h ?? v)!.poster} alt="" fetchPriority="high" decoding="async" />
      </picture>
      {src && !falhou && (
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onError={() => setFalhou(true)}
          style={{ position: "absolute", inset: 0 }}
        />
      )}
      <div className="nk-grain" aria-hidden="true" />
    </>
  );
}

/** Botão discreto "Pausar movimento" — controla o vídeo (se houver) e a luz ambiente. */
export function MotionToggle() {
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    const root = document.querySelector(".nk");
    if (root?.getAttribute("data-motion") === "paused") setPausado(true);
  }, []);
  const alternar = () => {
    const root = document.querySelector(".nk");
    const v = document.querySelector<HTMLVideoElement>(".nk-hero__media video");
    const novo = !pausado;
    setPausado(novo);
    if (novo) {
      root?.setAttribute("data-motion", "paused");
      v?.pause();
    } else {
      root?.removeAttribute("data-motion");
      v?.play().catch(() => {});
    }
  };
  return (
    <button type="button" className="nk-motion-ctl" aria-pressed={pausado} onClick={alternar}>
      <span className="nk-motion-ctl__ico" aria-hidden="true">
        <i />
      </span>
      {pausado ? "Retomar movimento" : "Pausar movimento"}
    </button>
  );
}
