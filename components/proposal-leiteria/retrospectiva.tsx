"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { PROPOSTA_LEITERIA as CFG } from "./config";

type Conn = { saveData?: boolean; effectiveType?: string };
type VideoWebkit = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const tempo = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "00:00";
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * ABERTURA + RETROSPECTIVA — mesma técnica do site da Nicole Kaspary (palco sticky + timeline de
 * rolagem nomeada em CSS, sem sequestro de rolagem; ver `leiteria.css`):
 *  · hero: o filme ocupa a tela inteira, mudo, em loop e esmaecido (fundo atmosférico);
 *  · ao rolar, o texto sai, o esmaecimento se desfaz e o filme se assenta numa tela de cinema 16:9
 *    (escala → 1), com as marcações REC 01 / RETROSPECTIVA / GRUPO LEITERIA — 2026 e controles.
 * Um único <video>: o mesmo arquivo do R2 é fundo e filme (um download só).
 * "Assistir" reinicia o filme do começo, com som (gesto da pessoa) e sem loop.
 * Sem scroll-driven animations ou com movimento reduzido: hero e tela em sequência, sem autoplay.
 * No celular (< 768px) o fundo é o pôster; o filme carrega só quando a pessoa dá o play.
 */
export function Retrospectiva() {
  const url = CFG.retrospectiva.url;
  const pin = useRef<HTMLDivElement>(null);
  const cine = useRef<HTMLDivElement>(null);
  const video = useRef<VideoWebkit>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [modo, setModo] = useState<"ambiente" | "filme">("ambiente");
  const [tocando, setTocando] = useState(false);
  const [mudo, setMudo] = useState(true);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const [fim, setFim] = useState(false);

  // Escala inicial: a tela 16:9 cobre a viewport inteira (fundo do hero).
  useEffect(() => {
    const medir = () => {
      const c = cine.current;
      const p = pin.current;
      if (!c || !p || !c.offsetWidth) return;
      const s = Math.max(window.innerWidth / c.offsetWidth, window.innerHeight / c.offsetHeight) * 1.04;
      p.style.setProperty("--s0", s.toFixed(3));
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // Fundo do hero: o filme entra depois do carregamento, em momento ocioso; nunca em economia de
  // dados / 2G / movimento reduzido (aí a pessoa dá o play quando quiser).
  useEffect(() => {
    if (!url) return;
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    const economia = conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Celular: o filme é pesado (1080p, ~250 MB) — o hero mostra o pôster e o vídeo só carrega no play.
    const celular = !window.matchMedia("(min-width: 768px)").matches;
    if (economia || reduz || celular) {
      setSrc(url);
      return;
    }
    let idle = 0;
    let timer = 0;
    const iniciar = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const ok = () => {
        const v = video.current;
        if (v) {
          v.autoplay = true;
          v.preload = "auto";
        }
        setSrc(url);
      };
      if (ric) idle = ric(ok, { timeout: 1800 });
      else timer = window.setTimeout(ok, 500);
    };
    if (document.readyState === "complete") iniciar();
    else window.addEventListener("load", iniciar, { once: true });
    return () => {
      window.removeEventListener("load", iniciar);
      if (idle) (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, [url]);

  // Só reproduz enquanto a tela está visível (fundo e filme).
  useEffect(() => {
    const v = video.current;
    const c = pin.current;
    if (!v || !c || !src) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (modo === "ambiente" && !reduz && v.autoplay) v.play().catch(() => {});
    });
    io.observe(c);
    return () => io.disconnect();
  }, [src, modo]);

  const assistir = useCallback(() => {
    const v = video.current;
    if (!v || !url) return;
    if (!src) setSrc(url);
    setModo("filme");
    setFim(false);
    v.loop = false;
    v.muted = false;
    setMudo(false);
    if (modo === "ambiente") v.currentTime = 0;
    v.play().catch(() => {
      // sem permissão para som: começa mudo, com o botão de som visível
      v.muted = true;
      setMudo(true);
      v.play().catch(() => {});
    });
  }, [url, src, modo]);

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (modo === "ambiente" || fim) return assistir();
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const alternarSom = () => {
    const v = video.current;
    if (!v) return;
    if (modo === "ambiente") return assistir();
    v.muted = !v.muted;
    setMudo(v.muted);
  };

  const telaCheia = () => {
    const v = video.current;
    if (!v) return;
    if (modo === "ambiente") assistir();
    if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  };

  const filme = modo === "filme";
  const progresso = filme && dur ? t : 0;

  return (
    <div className="lt-stage">
      <div ref={pin} className="lt-pin">
        {/* Tela: no hero, cobre a viewport (escala); depois, tela de cinema 16:9 */}
        <div ref={cine} className="lt-cine">
          <div className="lt-screen">
            {url ? (
              <video
                ref={video}
                className="lt-video"
                src={src ?? undefined}
                poster={CFG.retrospectiva.poster ?? undefined}
                muted
                loop
                playsInline
                preload="none"
                disablePictureInPicture
                aria-label="Retrospectiva do Grupo Leiteria"
                onPlay={() => setTocando(true)}
                onPause={() => setTocando(false)}
                onWaiting={() => setCarregando(true)}
                onPlaying={() => setCarregando(false)}
                onCanPlay={() => setCarregando(false)}
                onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
                onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
                onVolumeChange={(e) => setMudo(e.currentTarget.muted)}
                onEnded={() => {
                  setFim(true);
                  setTocando(false);
                }}
                onError={() => setErro(true)}
              />
            ) : (
              <div className="lt-leader" aria-hidden="true">
                <span className="lt-leader__ring" />
                <span className="lt-leader__ring lt-leader__ring--2" />
                <span className="lt-leader__sweep" />
                <span className="lt-leader__cross" />
              </div>
            )}
            <div className="lt-dim" aria-hidden="true" />
          </div>

          {/* Marcações e controles da tela (aparecem quando a tela se forma) */}
          <div className="lt-cine__ui">
            <div className="lt-slate" aria-hidden="true">
              <span className="lt-slate__rec">
                <i />
                Rec 01
              </span>
              <span className="lt-slate__mid">Retrospectiva</span>
              <span>Grupo Leiteria — {CFG.ano}</span>
            </div>

            {url && !erro && (!filme || fim) && (
              <button type="button" className="lt-play" onClick={assistir}>
                <span className="lt-play__ico" aria-hidden="true" />
                <span>{fim ? "Assistir novamente" : "Assistir à retrospectiva"}</span>
              </button>
            )}
            {filme && carregando && !erro && (
              <p className="lt-cine__state" role="status">
                Carregando…
              </p>
            )}
            {(!url || erro) && (
              <div className="lt-cine__state lt-cine__state--off" role="status">
                <p className="lt-cine__state-t">{erro ? "Não foi possível carregar o filme agora." : "A retrospectiva será exibida nesta tela."}</p>
                {erro && url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="lt-cine__link">
                    Abrir o filme em uma nova aba
                  </a>
                ) : (
                  <p className="lt-cine__state-s">Filme em finalização para exibição.</p>
                )}
              </div>
            )}

            {url && !erro && (
              <div className="lt-ctl">
                <button type="button" className="lt-ctl__btn" onClick={alternar} aria-label={filme && tocando ? "Pausar" : "Reproduzir"}>
                  <span className={filme && tocando ? "lt-ico-pause" : "lt-ico-play"} aria-hidden="true" />
                </button>
                <span className="lt-ctl__time" aria-hidden="true">
                  {tempo(progresso)} <span>/ {tempo(dur)}</span>
                </span>
                <input
                  type="range"
                  className="lt-ctl__bar"
                  min={0}
                  max={dur || 0}
                  step={0.1}
                  value={progresso}
                  disabled={!filme || !dur}
                  aria-label="Progresso do filme"
                  aria-valuetext={`${tempo(progresso)} de ${tempo(dur)}`}
                  style={{ ["--p" as string]: dur ? progresso / dur : 0 }}
                  onChange={(e) => {
                    const v = video.current;
                    if (v) v.currentTime = Number(e.target.value);
                  }}
                />
                <button type="button" className="lt-ctl__btn" onClick={alternarSom} aria-label={filme && !mudo ? "Desativar som" : "Ativar som"} aria-pressed={filme && !mudo}>
                  <span className={filme && !mudo ? "lt-ico-som" : "lt-ico-mudo"} aria-hidden="true" />
                </button>
                <button type="button" className="lt-ctl__btn" onClick={telaCheia} aria-label="Tela cheia">
                  <span className="lt-ico-full" aria-hidden="true" />
                </button>
              </div>
            )}
            <p className="sr-only">{CFG.retrospectiva.descricao}</p>
          </div>
        </div>

        {/* Hero */}
        <header className="lt-hero">
          <p className="lt-hero__eyebrow">
            <ProcreatingMark className="size-4" />
            <span>Procreating Co. × Grupo Leiteria</span>
          </p>
          <div className="lt-hero__body">
            <h1 className="lt-hero__h1">
              <span className="lt-l">
                <span style={{ ["--i" as string]: 0 }}>A retrospectiva</span>
              </span>{" "}
              <span className="lt-l">
                <span style={{ ["--i" as string]: 1 }}>do Grupo Leiteria</span>
              </span>{" "}
              <span className="lt-l">
                <span style={{ ["--i" as string]: 2 }}>está aqui...</span>
              </span>
            </h1>
            <p className="lt-hero__sub">Uma história feita de pessoas, decisões e novos caminhos.</p>
          </div>
          <p className="lt-hero__cue">
            <span>Role para assistir</span>
            <i aria-hidden="true" />
          </p>
        </header>
      </div>
    </div>
  );
}
