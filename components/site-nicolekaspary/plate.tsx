import Image from "next/image";
import type { Foto } from "./content";

/**
 * Moldura fotográfica. Com `foto.src` → next/image (AVIF/WebP, srcset, lazy).
 * Sem `src` → moldura reservada: um fundo de estúdio monocromático com o índice e a legenda
 * editorial — honesto (não simula uma foto) e coerente com a direção de arte.
 */
export function Plate({
  foto,
  indice,
  tom = "light",
  sizes = "(min-width: 900px) 40vw, 90vw",
  prioridade = false,
  estatica = false,
  ratio,
  legendaInterna = true,
  decorativa = false,
  className = "",
}: {
  /** Moldura sem papel semântico próprio (ex.: dentro de um botão que já tem nome). */
  decorativa?: boolean;
  /** Mostra a legenda dentro da moldura reservada (desligue quando há legenda externa). */
  legendaInterna?: boolean;
  foto: Foto;
  indice?: string;
  tom?: "light" | "dark";
  sizes?: string;
  prioridade?: boolean;
  estatica?: boolean;
  /** Sobrescreve a proporção da moldura (CSS aspect-ratio, ex. "4 / 5"). */
  ratio?: string;
  className?: string;
}) {
  const ar = ratio ?? `${foto.largura} / ${foto.altura}`;
  const cls = ["nk-plate", tom === "dark" && "nk-plate--dark", estatica && "nk-plate--static", className].filter(Boolean).join(" ");
  return (
    <div className={cls} style={{ ["--ar" as string]: ar }}>
      {foto.src ? (
        <Image
          className="nk-plate__img"
          src={foto.src}
          alt={decorativa ? "" : foto.alt}
          width={foto.largura}
          height={foto.altura}
          sizes={sizes}
          priority={prioridade}
          style={foto.foco ? { objectPosition: foto.foco } : undefined}
        />
      ) : (
        <div
          className="nk-plate__reserved"
          {...(decorativa ? { "aria-hidden": true } : { role: "img", "aria-label": `Espaço reservado para fotografia: ${foto.legenda}` })}
        >
          <span className="nk-grain" aria-hidden="true" />
          <span className="nk-plate__tag" aria-hidden="true">
            <span>{indice ?? ""}</span>
          </span>
          <span className="nk-plate__tag" aria-hidden="true">
            <span>Fotografia em curadoria</span>
            <span>{legendaInterna ? foto.legenda : ""}</span>
          </span>
        </div>
      )}
    </div>
  );
}

export function Arrow({ className = "nk-arrow" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 12" fill="none" aria-hidden="true">
      <path d="M0 6h22M17 1l5 5-5 5" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/** Divide um texto em palavras mascaradas para a revelação por palavras. */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((w, i) => (
        <span key={i}>
          <span className="nk-w">
            <span style={{ ["--i" as string]: start + i }}>{w}</span>
          </span>
          {i < parts.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** Linhas mascaradas (cada item uma linha). */
export function Lines({ lines, start = 0 }: { lines: readonly string[]; start?: number }) {
  return (
    <>
      {lines.map((l, i) => (
        <span className="nk-line" key={i}>
          <span style={{ ["--i" as string]: start + i }}>{l}</span>
        </span>
      ))}
    </>
  );
}
