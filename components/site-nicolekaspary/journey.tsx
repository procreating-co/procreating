"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PLANEJAMENTO } from "./content";
import { track } from "./analytics";
import { reduzMovimento } from "./overlay";

const pad = (n: number) => String(n).padStart(2, "0");
const DESK = "(min-width: 900px)";

/**
 * "Antes do grande dia." — quatro etapas, quatro momentos.
 *
 * Desktop: a fotografia fica fixa enquanto o texto das etapas corre na rolagem natural (sem
 * sequestro de rolagem). A cada etapa, a nova fotografia se abre de dentro de uma janela
 * (o mesmo gesto da abertura do site), o numeral troca e a régua de progresso acompanha a
 * rolagem de forma contínua. Os marcadores 01–04 levam a cada etapa.
 *
 * Mobile: carrossel próprio com rolagem nativa por toque (scroll-snap), marcadores 01–04 e setas.
 * Todas as etapas estão no HTML, em ordem: leitores de tela e quem não usa gestos leem tudo.
 */
export function Journey() {
  const etapas = PLANEJAMENTO.etapas;
  const total = etapas.length;
  const [ativo, setAtivo] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);

  // Etapa ativa: no desktop, a que cruza o centro da tela; no mobile, o slide visível.
  useEffect(() => {
    const ol = lista.current;
    if (!ol) return;
    const mq = window.matchMedia(DESK);
    let io: IntersectionObserver | null = null;
    const montar = () => {
      io?.disconnect();
      const desk = mq.matches;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.i));
        },
        desk ? { rootMargin: "-50% 0px -50% 0px" } : { root: ol, threshold: 0.6 },
      );
      ol.querySelectorAll("li").forEach((li) => io!.observe(li));
    };
    montar();
    mq.addEventListener("change", montar);
    return () => {
      io?.disconnect();
      mq.removeEventListener("change", montar);
    };
  }, []);

  // Régua contínua (desktop): progresso da rolagem dentro da lista, sem re-renderizar o React.
  useEffect(() => {
    const el = raiz.current;
    const ol = lista.current;
    if (!el || !ol) return;
    let raf = 0;
    const medir = () => {
      raf = 0;
      if (!window.matchMedia(DESK).matches) return;
      const r = ol.getBoundingClientRect();
      const meio = window.innerHeight / 2;
      const p = Math.min(1, Math.max(0, (meio - r.top) / Math.max(1, r.height)));
      el.style.setProperty("--jp", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const vistas = useRef(new Set<number>());
  useEffect(() => {
    if (vistas.current.has(ativo)) return;
    vistas.current.add(ativo);
    track("planning_step", { step: ativo + 1 });
  }, [ativo]);

  const ir = (i: number) => {
    const ol = lista.current;
    const li = ol?.querySelectorAll<HTMLElement>("li")[i];
    if (!ol || !li) return;
    const suave: ScrollBehavior = reduzMovimento() ? "auto" : "smooth";
    if (window.matchMedia(DESK).matches) {
      const y = window.scrollY + li.getBoundingClientRect().top + li.offsetHeight / 2 - window.innerHeight / 2;
      window.scrollTo({ top: y, behavior: suave });
    } else {
      ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft, behavior: suave });
      setAtivo(i);
    }
  };

  return (
    <div ref={raiz} className="nk-jr" style={{ ["--a" as string]: ativo }}>
      {/* Desktop: palco fixo (decorativo — o conteúdo está na lista) */}
      <div className="nk-jr__stage" aria-hidden="true">
        <div className="nk-jr__pin">
          <div className="nk-jr__frame">
            {etapas.map((e, i) => (
              <div key={e.titulo} className="nk-jr__img" data-state={i === ativo ? "on" : i < ativo ? "past" : "next"}>
                <Image
                  src={e.foto.src}
                  alt=""
                  width={e.foto.largura}
                  height={e.foto.altura}
                  sizes="(min-width: 900px) 56vw, 1px"
                  quality={72}
                  className={e.foto.pb ? "nk-pb" : undefined}
                  style={{ objectPosition: e.foto.foco }}
                />
              </div>
            ))}
            <p className="nk-jr__num">
              <span key={ativo}>{pad(ativo + 1)}</span>
            </p>
          </div>
          <div className="nk-jr__rule">
            <i />
          </div>
        </div>
      </div>

      <ol ref={lista} className="nk-jr__steps" aria-label="Etapas do planejamento">
        {etapas.map((e, i) => (
          <li key={e.titulo} data-i={i} data-active={i === ativo ? "" : undefined} aria-label={`Etapa ${i + 1} de ${total}`}>
            <div className="nk-jr__slide-img">
              <Image
                src={e.foto.src}
                alt=""
                width={e.foto.largura}
                height={e.foto.altura}
                sizes="(min-width: 900px) 1px, 86vw"
                quality={70}
                className={e.foto.pb ? "nk-pb" : undefined}
                style={{ objectPosition: e.foto.foco }}
              />
              <span className="nk-jr__slide-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
            </div>
            <div className="nk-jr__text">
              <span className="nk-jr__step" aria-hidden="true">
                {pad(i + 1)} <span>/ {pad(total)}</span>
              </span>
              <h3>{e.titulo}</h3>
              <p>{e.texto}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="nk-jr__ctl">
        <div className="nk-jr__marks">
          {etapas.map((e, i) => (
            <button
              key={e.titulo}
              type="button"
              className="nk-jr__mark"
              aria-current={i === ativo ? "step" : undefined}
              onClick={() => ir(i)}
            >
              <span>
                {pad(i + 1)}
                <span className="nk-sr"> — {e.titulo}</span>
              </span>
              <i />
            </button>
          ))}
        </div>
        <div className="nk-jr__arrows">
          <button type="button" onClick={() => ir(Math.max(0, ativo - 1))} disabled={ativo === 0} aria-label="Etapa anterior">
            <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
              <path d="M28 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button type="button" onClick={() => ir(Math.min(total - 1, ativo + 1))} disabled={ativo === total - 1} aria-label="Próxima etapa">
            <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
              <path d="M0 6h26M21 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
