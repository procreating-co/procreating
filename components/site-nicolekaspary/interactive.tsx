"use client";

import { useEffect, useRef, useState } from "react";
import { DEPOIMENTOS, FAQ, FOTOS, PLANEJAMENTO, SERVICOS } from "./content";
import { Plate } from "./plate";
import { track } from "./analytics";

const pad = (n: number) => String(n).padStart(2, "0");

/* ─────────────────────────── 05 · Serviços ─────────────────────────── */
/** Lista-coleção: no desktop a linha ativa (hover/foco) troca a fotografia fixa ao lado. */
export function ServiceList() {
  const [ativo, setAtivo] = useState(0);
  return (
    <>
      <ul className="nk-svc__list">
        {SERVICOS.itens.map((s, i) => (
          <li
            key={s.titulo}
            className="nk-svc__row"
            data-active={ativo === i ? "true" : "false"}
            onMouseEnter={() => setAtivo(i)}
            onFocus={() => setAtivo(i)}
            data-reveal="fade"
            style={{ ["--d" as string]: i * 90 }}
          >
            <div className="nk-svc__thumb">
              <Plate foto={FOTOS.servicos[i]} indice={pad(i + 1)} sizes="76px" estatica />
            </div>
            <span className="nk-svc__n nk-label nk-num">N° {pad(i + 1)}</span>
            <h3 className="nk-svc__t nk-display">{s.titulo}</h3>
            <div className="nk-svc__d">
              <p className="nk-muted">{s.texto}</p>
              {s.detalhes.length > 0 && (
                <ul className="nk-caption" style={{ margin: "12px 0 0", paddingLeft: 18 }}>
                  {s.detalhes.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="nk-svc__aside" aria-hidden="true">
        <div className="nk-svc__stick">
          <div className="nk-svc__stack">
            {FOTOS.servicos.map((f, i) => (
              <div key={f.id} className="nk-svc__frame" data-active={ativo === i ? "true" : "false"}>
                <Plate foto={f} indice={`N° ${pad(i + 1)}`} sizes="(min-width: 900px) 30vw, 1px" estatica />
              </div>
            ))}
          </div>
          <p className="nk-label nk-num" style={{ marginTop: 14, display: "flex", justifyContent: "space-between" }}>
            <span>Coleção</span>
            <span>
              {pad(ativo + 1)} / {pad(SERVICOS.itens.length)}
            </span>
          </p>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────── 06 · Planejamento ─────────────────────────── */
/**
 * Desktop: coluna fixa com fotografia + contador/progresso que acompanha a etapa em foco.
 * Mobile: sequência editorial vertical (fotografia dentro de cada etapa). Sem JS: tudo legível.
 */
export function Planning() {
  const [ativo, setAtivo] = useState(0);
  const lista = useRef<HTMLOListElement>(null);
  const total = PLANEJAMENTO.etapas.length;

  useEffect(() => {
    const steps = Array.from(lista.current?.querySelectorAll<HTMLElement>(".nk-step") ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="nk-plan__sticky" aria-hidden="true">
        <div className="nk-plan__pin">
          <div className="nk-plan__stack">
            {FOTOS.planejamento.map((f, i) => (
              <div key={f.id} data-active={i === ativo ? "true" : "false"} data-past={i < ativo ? "true" : "false"}>
                <Plate foto={f} indice={`Etapa ${pad(i + 1)}`} tom="dark" sizes="(min-width: 900px) 36vw, 1px" estatica />
              </div>
            ))}
          </div>
          <div className="nk-plan__meter">
            <span className="nk-plan__count nk-display nk-num">{pad(ativo + 1)}</span>
            <span className="nk-label nk-muted nk-num">/ {pad(total)}</span>
          </div>
          <div className="nk-plan__bar" style={{ ["--p" as string]: (ativo + 1) / total }}>
            <i />
          </div>
        </div>
      </div>
      <ol className="nk-plan__steps" ref={lista}>
        {PLANEJAMENTO.etapas.map((e, i) => (
          <li key={e.titulo} className="nk-step" data-i={i} data-active={i === ativo ? "true" : "false"}>
            <div className="nk-step__n">
              <span className="nk-step__big nk-display nk-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <span className="nk-label nk-muted nk-num">
                Etapa {pad(i + 1)} / {pad(total)}
              </span>
            </div>
            <div className="nk-step__img" data-reveal="clip">
              <Plate foto={FOTOS.planejamento[i]} indice={`Etapa ${pad(i + 1)}`} tom="dark" sizes="(min-width: 600px) 45vw, 90vw" />
            </div>
            <div className="nk-step__body">
              <h3 className="nk-step__t nk-h3">{e.titulo}</h3>
              <p className="nk-muted">{e.texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ─────────────────────────── 08 · FAQ ─────────────────────────── */
export function Faq() {
  // HTML inicial com todas as respostas abertas (legível sem JS); após hidratar, só a primeira.
  const [aberto, setAberto] = useState<number | null | "todas">("todas");
  useEffect(() => setAberto(0), []);
  return (
    <ul className="nk-faq__list">
      {FAQ.itens.map((f, i) => {
        const open = aberto === "todas" || aberto === i;
        return (
          <li key={f.p} className="nk-acc" data-open={open ? "true" : "false"}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                className="nk-acc__q"
                id={`nk-faq-q${i}`}
                aria-expanded={open}
                aria-controls={`nk-faq-a${i}`}
                onClick={() => {
                  setAberto(open ? null : i);
                  if (!open) track("faq_open", { question: i + 1 });
                }}
              >
                <span className="nk-label nk-muted nk-num">{pad(i + 1)}</span>
                <span className="nk-h3">{f.p}</span>
                <span className="nk-acc__ico" aria-hidden="true" />
              </button>
            </h3>
            <div className="nk-acc__a" id={`nk-faq-a${i}`} role="region" aria-labelledby={`nk-faq-q${i}`} inert={!open}>
              <div>
                <p className="nk-muted">{f.r}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ─────────────────────────── 07 · Depoimentos ─────────────────────────── */
/** Só renderiza relatos reais (DEPOIMENTOS). Transição discreta entre relatos. */
export function Stories() {
  const [i, setI] = useState(0);
  const total = DEPOIMENTOS.length;
  if (!total) return null;
  const d = DEPOIMENTOS[i];
  return (
    <div>
      <div className="nk-grid nk-story" key={i} style={{ animation: "nk-fade 800ms var(--nk-ease) both" }}>
        <div className="nk-story__img">{d.foto && <Plate foto={d.foto} sizes="(min-width: 900px) 30vw, 60vw" />}</div>
        <figure className="nk-story__q" style={{ margin: 0 }}>
          <blockquote>“{d.texto}”</blockquote>
          <figcaption className="nk-story__meta">
            <span className="nk-label">{d.nome}</span>
            {d.casamento && <span className="nk-caption nk-muted">{d.casamento}</span>}
          </figcaption>
        </figure>
      </div>
      {total > 1 && (
        <div className="nk-story__ctl">
          <span className="nk-label nk-num" aria-live="polite">
            {pad(i + 1)} / {pad(total)}
          </span>
          <div className="nk-lb__nav">
            <button type="button" className="nk-lb__btn" onClick={() => setI((i - 1 + total) % total)} aria-label="Relato anterior">
              <svg viewBox="0 0 24 12" fill="none" aria-hidden="true"><path d="M24 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1.25" /></svg>
            </button>
            <button type="button" className="nk-lb__btn" onClick={() => setI((i + 1) % total)} aria-label="Próximo relato">
              <svg viewBox="0 0 24 12" fill="none" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" stroke="currentColor" strokeWidth="1.25" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
