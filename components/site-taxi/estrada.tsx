"use client";

import { useEffect, useRef } from "react";

const limitar = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Imagem-chave: uma estrada à noite vista do banco do motorista. A faixa central amarela corre em
 * direção a quem lê, as luzes da via passam pelas margens e, com a rolagem do palco, o carro
 * acelera e a estrada faz a curva. Publica `--f` (0–1) no palco, usado pelo CSS do hero.
 * Só desenha enquanto visível. Com movimento reduzido: um quadro parado.
 */
export function Estrada() {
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
    let visivel = true;
    let andado = 0;
    let antes = 0;

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const desenhar = (agora: number) => {
      const r = palco.getBoundingClientRect();
      const f = reduz ? 0 : limitar(-r.top / Math.max(1, r.height - window.innerHeight));
      palco.style.setProperty("--f", f.toFixed(4));
      const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 0;
      antes = agora;
      andado += dt * (2.2 + f * 16);

      const estreito = w < 768;
      const hy = h * (estreito ? 0.5 : 0.46);
      const vx = lerp(w * (estreito ? 0.62 : 0.7), w * 0.5, f);
      const curva = f * f * w * 0.35;
      const larg = w * (estreito ? 1.5 : 0.95);
      const proj = (z: number, lado: number) => {
        const p = 1 / z;
        const y = hy + (h - hy) * p;
        const desvio = curva * (1 - p) * (1 - p);
        return { x: vx + desvio + lado * larg * p, y, p };
      };

      g.fillStyle = "#111413";
      g.fillRect(0, 0, w, h);

      // céu: um resto de luz da cidade no horizonte
      const ceu = g.createLinearGradient(0, hy - h * 0.35, 0, hy);
      ceu.addColorStop(0, "rgba(37,41,40,0)");
      ceu.addColorStop(1, "rgba(60,62,56,0.55)");
      g.fillStyle = ceu;
      g.fillRect(0, hy - h * 0.35, w, h * 0.35);

      // luzes da cidade, ao longe
      for (let i = 0; i < 60; i++) {
        const a = Math.sin(i * 91.7) * 0.5 + 0.5;
        const b = Math.sin(i * 17.3) * 0.5 + 0.5;
        const x = ((a * 1.6 - 0.3) * w + curva * 0.9) % (w + 40);
        const y = hy - 2 - b * b * h * 0.05;
        const pisca = reduz ? 0.6 : 0.45 + 0.35 * Math.sin(agora / 900 + i);
        g.fillStyle = i % 7 === 0 ? `rgba(244,206,53,${0.55 * pisca})` : `rgba(244,241,233,${0.35 * pisca})`;
        g.fillRect(x, y, 1.6, 1.6);
      }

      // asfalto
      const z0 = 1;
      const zMax = 60;
      g.beginPath();
      for (let z = zMax; z >= z0; z -= 0.5) {
        const e = proj(z, -1);
        if (z === zMax) g.moveTo(e.x, e.y);
        else g.lineTo(e.x, e.y);
      }
      for (let z = z0; z <= zMax; z += 0.5) {
        const d = proj(z, 1);
        g.lineTo(d.x, d.y);
      }
      g.closePath();
      const asfalto = g.createLinearGradient(0, hy, 0, h);
      asfalto.addColorStop(0, "#1a1d1c");
      asfalto.addColorStop(1, "#252928");
      g.fillStyle = asfalto;
      g.fill();

      // bordas da pista
      for (const lado of [-1, 1]) {
        g.beginPath();
        for (let z = zMax; z >= z0; z -= 0.5) {
          const e = proj(z, lado * 0.94);
          if (z === zMax) g.moveTo(e.x, e.y);
          else g.lineTo(e.x, e.y);
        }
        g.strokeStyle = "rgba(244,241,233,0.28)";
        g.lineWidth = 1.2;
        g.stroke();
      }

      // faixa central amarela, tracejada, em movimento
      const passo = 4;
      const fase = andado % passo;
      for (let k = zMax; k >= 0; k -= passo) {
        const za = k + fase + 1;
        const zb = za + passo * 0.5;
        if (za < z0) continue;
        const a1 = proj(za, -0.018);
        const a2 = proj(za, 0.018);
        const b1 = proj(zb, -0.018);
        const b2 = proj(zb, 0.018);
        g.beginPath();
        g.moveTo(a1.x, a1.y);
        g.lineTo(a2.x, a2.y);
        g.lineTo(b2.x, b2.y);
        g.lineTo(b1.x, b1.y);
        g.closePath();
        g.fillStyle = `rgba(244,206,53,${Math.min(1, a1.p * 3.2)})`;
        g.fill();
      }

      // postes: pontos de luz que passam pelas margens
      const passoPoste = 9;
      const faseP = andado % passoPoste;
      for (let k = zMax; k >= 0; k -= passoPoste) {
        const z = k + faseP + 1.4;
        for (const lado of [-1.25, 1.25]) {
          const q = proj(z, lado);
          const alto = (h - hy) * q.p * 1.4;
          const raio = Math.max(1, 26 * q.p);
          const luz = g.createRadialGradient(q.x, q.y - alto, 0, q.x, q.y - alto, raio * 3);
          luz.addColorStop(0, `rgba(244,241,233,${Math.min(0.9, q.p * 2.4)})`);
          luz.addColorStop(1, "rgba(244,241,233,0)");
          g.fillStyle = luz;
          g.fillRect(q.x - raio * 3, q.y - alto - raio * 3, raio * 6, raio * 6);
        }
      }

      // faróis: o cone de luz do próprio carro sobre a pista
      const farol = g.createRadialGradient(w * 0.5, h * 1.1, 0, w * 0.5, h * 1.1, h * 0.75);
      farol.addColorStop(0, "rgba(244,241,233,0.16)");
      farol.addColorStop(1, "rgba(244,241,233,0)");
      g.fillStyle = farol;
      g.fillRect(0, hy, w, h - hy);
    };

    const laco = (agora: number) => {
      desenhar(agora);
      raf = visivel && !reduz ? requestAnimationFrame(laco) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      antes = 0;
      if (!raf) raf = requestAnimationFrame(laco);
    });
    const ro = new ResizeObserver(() => {
      medir();
      if (!raf) raf = requestAnimationFrame(laco);
    });
    ro.observe(cv);
    io.observe(palco);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="tx-estrada" aria-hidden="true" />;
}
