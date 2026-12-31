"use client";

import { Midia } from "./base";
import type { Curso } from "./dados";

/**
 * "Um gesto por curso" (auditoria, p. 15). Enquanto não houver vídeo ou foto REAL do gesto validado
 * pelo Marcelo (`curso.gesto`), cada verbo ganha uma forma ABSTRATA: barras, pontos e linhas que dão
 * ritmo e identidade ao curso sem desenhar uma técnica (nenhum ângulo, posição de mão ou profundidade).
 * A forma se move ao passar o mouse ou quando `vivo` (ex.: card em foco), nunca em laço permanente.
 */
const FORMAS: Record<string, React.ReactNode> = {
  Comprimir: (
    <>
      <path className="g-l" d="M30 96 Q100 76 170 96" />
      <g className="g-a g-comprimir">
        <rect className="g-n" x="70" y="30" width="60" height="14" rx="7" />
        <rect className="g-n" x="78" y="50" width="44" height="10" rx="5" opacity="0.6" />
      </g>
    </>
  ),
  Puncionar: (
    <>
      <path className="g-l" d="M20 84 H180" />
      <circle className="g-n g-a g-puncionar" cx="70" cy="50" r="9" />
    </>
  ),
  Adaptar: (
    <>
      <rect className="g-l" x="62" y="22" width="76" height="76" rx="6" />
      <rect className="g-n g-a g-adaptar" x="74" y="34" width="52" height="52" rx="4" />
    </>
  ),
  Avaliar: (
    <>
      {[40, 70, 100, 130, 160].map((x) => (
        <circle key={x} cx={x} cy="60" r="5" fill="currentColor" />
      ))}
      <rect className="g-n g-a g-avaliar" x="88" y="40" width="24" height="40" rx="12" opacity="0.75" />
    </>
  ),
  Conferir: (
    <>
      <path className="g-l" d="M60 30 V90 M100 30 V90" />
      <path className="g-l g-a g-conferir" d="M152 30 V90" style={{ stroke: "var(--nitrila)" }} />
    </>
  ),
  Socorrer: (
    <>
      <circle className="g-l" cx="100" cy="46" r="20" />
      <path className="g-l g-a g-socorrer" d="M66 96 Q100 70 134 96" style={{ stroke: "var(--nitrila)" }} />
    </>
  ),
  Calcular: (
    <>
      <path className="g-l" d="M50 60 H150 M100 30 V90" />
      <circle className="g-n g-a g-calcular" cx="100" cy="60" r="10" />
    </>
  ),
};

export function Gesto({ curso, vivo = false, className = "" }: { curso: Curso; vivo?: boolean; className?: string }) {
  if (curso.gesto)
    return (
      <div className={`relative aspect-[5/3] overflow-hidden rounded-md bg-[var(--gelo)] ${className}`}>
        <Midia midia={curso.gesto} sizes="(min-width: 1024px) 30vw, 90vw" />
      </div>
    );
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className={`ge-gesto ${vivo ? "ge-gesto-vivo" : ""} ${className}`}>
      {FORMAS[curso.verbo] ?? FORMAS.Adaptar}
    </svg>
  );
}
