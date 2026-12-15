"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SERVICOS } from "./content";
import { track } from "./analytics";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Serviços interativos — padrão de abas (WAI-ARIA tabs).
 * Desktop: composição dividida; a fotografia grande troca por uma cortina que corre na
 * direção da escolha, o título do serviço sobe de dentro da máscara.
 * Mobile: fotografia principal com o título sobreposto; seletor em linhas largas (toque);
 * arrastar a fotografia também troca. Sem hover obrigatório. Sem JS: o primeiro serviço aparece
 * e os demais títulos e textos estão no HTML (abas como lista).
 */
export function Services({ titulo }: { titulo: ReactNode }) {
  const itens = SERVICOS.itens;
  const [ativo, setAtivo] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hover = useRef(0);

  const escolher = (i: number, foco = false) => {
    if (i === ativo) return;
    setDir(i > ativo ? 1 : -1);
    setAnterior(ativo);
    setAtivo(i);
    if (foco) tabs.current[i]?.focus();
    track("service_select", { service: i + 1 });
  };

  useEffect(() => () => window.clearTimeout(hover.current), []);

  const onKey = (e: React.KeyboardEvent) => {
    const n = itens.length;
    const map: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key in map) {
      e.preventDefault();
      escolher((ativo + map[e.key] + n) % n, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      escolher(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      escolher(n - 1, true);
    }
  };

  // Arrastar a fotografia (toque) troca de serviço.
  const x0 = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") x0.current = e.clientX;
  };
  const onUp = (e: React.PointerEvent) => {
    if (x0.current === null) return;
    const dx = e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(dx) > 56) escolher(Math.min(itens.length - 1, Math.max(0, ativo + (dx < 0 ? 1 : -1))));
  };

  const s = itens[ativo];

  return (
    <div className="nk-svc" data-dir={dir}>
      <div
        className="nk-svc__media"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (x0.current = null)}
      >
        {itens.map((it, i) => (
          <div
            key={it.titulo}
            className="nk-svc__img"
            data-state={i === ativo ? "on" : i === anterior ? "off" : undefined}
            aria-hidden="true"
          >
            <Image
              src={it.foto.src}
              alt=""
              width={it.foto.largura}
              height={it.foto.altura}
              sizes="(min-width: 900px) 52vw, 100vw"
              quality={72}
              className={it.foto.pb ? "nk-pb" : undefined}
              style={{ objectPosition: it.foto.foco }}
            />
          </div>
        ))}
        <p className="nk-svc__count" aria-hidden="true">
          {pad(ativo + 1)} <span>/ {pad(itens.length)}</span>
        </p>
        <p className="nk-svc__big" aria-hidden="true">
          <span key={ativo}>{s.titulo}</span>
        </p>
      </div>

      <div className="nk-svc__panel">
        {titulo}
        <div className="nk-svc__tabs" role="tablist" aria-label="Serviços" aria-orientation="vertical" onKeyDown={onKey}>
          {itens.map((it, i) => (
            <button
              key={it.titulo}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`nk-svc-tab-${i}`}
              aria-selected={i === ativo}
              aria-controls="nk-svc-desc"
              tabIndex={i === ativo ? 0 : -1}
              className="nk-svc__tab"
              onClick={() => escolher(i)}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                window.clearTimeout(hover.current);
                hover.current = window.setTimeout(() => escolher(i), 160);
              }}
              onPointerLeave={() => window.clearTimeout(hover.current)}
            >
              <span className="nk-svc__n">{pad(i + 1)}</span>
              <span className="nk-svc__name">{it.titulo}</span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
        <div id="nk-svc-desc" role="tabpanel" aria-labelledby={`nk-svc-tab-${ativo}`} className="nk-svc__desc">
          <p key={ativo}>{s.texto}</p>
        </div>
      </div>
    </div>
  );
}
