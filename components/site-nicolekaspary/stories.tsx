"use client";

import Image from "next/image";
import { useState } from "react";
import { DEPOIMENTOS } from "./content";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Por quem viveu." — composição documental: fotografia, relato, nome. Nada além.
 * Só renderiza relatos reais e autorizados (DEPOIMENTOS); vazio = nada aparece.
 * Com mais de um relato, a troca acontece por uma cortina editorial, com setas e contador.
 */
export function Stories() {
  const [i, setI] = useState(0);
  const total = DEPOIMENTOS.length;
  if (!total) return null;
  const d = DEPOIMENTOS[i];
  return (
    <div className="nk-st">
      <figure className="nk-st__item" key={i}>
        {d.foto && (
          <div className="nk-st__img">
            <Image src={d.foto.src} alt={d.foto.alt} width={d.foto.largura} height={d.foto.altura} sizes="(min-width: 900px) 34vw, 72vw" style={{ objectPosition: d.foto.foco }} />
          </div>
        )}
        <blockquote>{d.texto}</blockquote>
        <figcaption>{d.nome}</figcaption>
      </figure>
      {total > 1 && (
        <div className="nk-st__ctl">
          <span aria-live="polite">
            {pad(i + 1)} / {pad(total)}
          </span>
          <button type="button" onClick={() => setI((i - 1 + total) % total)} aria-label="Relato anterior">
            <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
              <path d="M28 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button type="button" onClick={() => setI((i + 1) % total)} aria-label="Próximo relato">
            <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
              <path d="M0 6h26M21 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
