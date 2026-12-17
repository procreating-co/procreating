"use client";

import { useEffect, useRef } from "react";

const AMBAR = [251, 192, 45];
const PAPEL = [244, 243, 241];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const limitar = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);

/**
 * Imagem-chave da campanha: o sol da temporada no horizonte, com a mira de película por cima.
 *  · "nascer": sobe ao carregar e, com a rolagem do palco, cresce até tomar a tela e virar o papel
 *    da seção seguinte. Publica `--f` (0–1) no palco, usado pelo CSS para retirar o texto.
 *  · "por": se põe conforme a seção entra na tela.
 * Só desenha enquanto visível. Com movimento reduzido: um quadro fixo, sem crescer.
 */
export function Sol({ modo }: { modo: "nascer" | "por" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const palco = cv?.closest<HTMLElement>("[data-palco]");
    const g = cv?.getContext("2d");
    if (!cv || !palco || !g) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let inicio = 0;
    let visivel = false;

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const desenhar = (agora: number) => {
      const t = reduz ? 0 : agora / 1000;
      const r = palco.getBoundingClientRect();
      let sobe = 1;
      let f = 0;
      if (modo === "nascer") {
        if (!reduz) {
          sobe = 1 - Math.pow(1 - limitar((agora - inicio) / 2600), 3);
          f = limitar(-r.top / Math.max(1, r.height - window.innerHeight));
        }
        palco.style.setProperty("--f", f.toFixed(4));
      } else if (!reduz) {
        // começa alto quando a seção entra; no fim da página, resta só a borda do disco
        sobe = lerp(1.15, 0.22, limitar((window.innerHeight - r.top) / r.height));
      } else sobe = 0.5;

      const cresce = suave(limitar((f - 0.06) / 0.42));
      const estreito = w < 768;
      const R0 = Math.min(w * (estreito ? 0.36 : 0.24), h * 0.29);
      const R = R0 + (Math.hypot(w, h) - R0) * Math.pow(cresce, 2.2);
      const hy0 = h * (modo === "por" ? 0.46 : estreito ? 0.46 : 0.53);
      const hy = hy0 + (h * 1.1 - hy0) * cresce;
      const cx = lerp(w * (estreito ? 0.6 : 0.69), w / 2, cresce);
      const cy = lerp(hy0 + R0 * (1 - 1.6 * sobe), h / 2, cresce);
      const papel = suave(limitar((f - 0.33) / 0.16));
      const cor = AMBAR.map((c, i) => Math.round(lerp(c, PAPEL[i], papel))).join(",");

      g.fillStyle = "#0a0a0a";
      g.fillRect(0, 0, w, h);
      const halo = g.createRadialGradient(cx, cy, R0 * 0.8, cx, cy, R0 * 3.2);
      halo.addColorStop(0, `rgba(251,160,45,${0.2 * sobe * (1 - cresce)})`);
      halo.addColorStop(1, "rgba(251,160,45,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, w, hy);

      // no encerramento, o brilho nasce do preto da seção anterior, sem borda
      if (modo === "por") {
        const topo = g.createLinearGradient(0, 0, 0, hy * 0.6);
        topo.addColorStop(0, "#0a0a0a");
        topo.addColorStop(1, "rgba(10,10,10,0)");
        g.fillStyle = topo;
        g.fillRect(0, 0, w, hy * 0.6);
      }

      g.save();
      g.beginPath();
      g.rect(0, 0, w, hy);
      g.clip();
      g.fillStyle = `rgb(${cor})`;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // mar: o reflexo em faixas, mais largas e apagadas longe do horizonte
      if (cresce < 0.98) {
        const fundo = h - hy;
        const meia = Math.sqrt(Math.max(0, R * R - (hy - cy) * (hy - cy)));
        for (let y = 3, k = 0; y < fundo; k++) {
          const d = y / fundo;
          const alt = 1 + d * 5;
          const onda = Math.sin(k * 12.9898 + t * (0.5 + (k % 5) * 0.16));
          const larg = meia * (1 - d * 0.45) * (0.62 + 0.38 * onda);
          const desvio = Math.sin(k * 4.1 + t * 0.45) * meia * 0.16;
          g.fillStyle = `rgba(${cor},${0.72 * Math.pow(1 - d, 1.9) * (0.6 + 0.4 * onda) * (1 - cresce)})`;
          if (larg > 1) g.fillRect(cx - larg + desvio, hy + y, larg * 2, alt);
          y += alt + 4 + d * 12;
        }
        g.fillStyle = `rgba(255,255,255,${0.14 * (1 - cresce)})`;
        g.fillRect(0, hy, w, 1);
      }

      // mira de película
      const mira = 1 - limitar(cresce * 3);
      if (modo === "nascer" && mira > 0) {
        const my = hy0 - R0 * 0.6;
        g.strokeStyle = `rgba(255,255,255,${0.2 * mira * sobe})`;
        g.lineWidth = 1;
        g.beginPath();
        g.arc(cx, my, R0 * 1.28, 0, Math.PI * 2);
        g.moveTo(cx - R0 * 1.6, my);
        g.lineTo(cx + R0 * 1.6, my);
        g.moveTo(cx, my - R0 * 1.6);
        g.lineTo(cx, hy0);
        g.stroke();
        const a = (t * 0.5) % (Math.PI * 2);
        g.beginPath();
        g.moveTo(cx, my);
        g.lineTo(cx + Math.cos(a) * R0 * 1.28, my + Math.sin(a) * R0 * 1.28);
        g.stroke();
      }
    };

    const laco = (agora: number) => {
      if (!inicio) inicio = agora;
      desenhar(agora);
      raf = visivel && !reduz ? requestAnimationFrame(laco) : 0;
    };
    const aoMedir = () => {
      medir();
      if (!raf) raf = requestAnimationFrame(laco);
    };
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      // o último quadro também é desenhado ao sair, para não congelar no meio da transição
      if (!raf) raf = requestAnimationFrame(laco);
    });
    const ro = new ResizeObserver(aoMedir);
    ro.observe(cv);
    io.observe(palco);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [modo]);

  return <canvas ref={ref} className="lv-sol" aria-hidden="true" />;
}
