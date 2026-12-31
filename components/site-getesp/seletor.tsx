"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type OpcaoSeletor = { valor: string | null; rotulo: string; detalhe?: string; apagada?: boolean };

/**
 * Select customizado e acessível (padrão "listbox" do WAI-ARIA):
 *  · botão com aria-haspopup/expanded; lista com role="listbox" e opções role="option";
 *  · teclado: ↑/↓, Home/End, Enter/Espaço escolhem, Esc fecha, letras saltam para a opção;
 *  · clique fora fecha; foco volta ao botão.
 * `apagada` só muda a aparência (ex.: curso sem turma na cidade): continua escolhível e o explorador
 * resolve a combinação de forma previsível.
 */
export function Seletor({ rotulo, valor, opcoes, mudar }: { rotulo: string; valor: string | null; opcoes: OpcaoSeletor[]; mudar: (v: string | null) => void }) {
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const [foco, setFoco] = useState(0);
  const botao = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const atual = opcoes.find((o) => o.valor === valor) ?? opcoes[0];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!lista.current?.contains(e.target as Node) && !botao.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    lista.current?.focus();
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  useEffect(() => {
    if (aberto) lista.current?.querySelector(`[data-i="${foco}"]`)?.scrollIntoView({ block: "nearest" });
  }, [foco, aberto]);

  const abrir = () => {
    setFoco(Math.max(0, opcoes.findIndex((o) => o.valor === valor)));
    setAberto(true);
  };
  const confirmar = (i: number) => {
    mudar(opcoes[i].valor);
    setAberto(false);
    botao.current?.focus();
  };
  const teclas = (e: KeyboardEvent) => {
    const fim = opcoes.length - 1;
    const mover: Record<string, number> = { ArrowDown: Math.min(fim, foco + 1), ArrowUp: Math.max(0, foco - 1), Home: 0, End: fim };
    if (e.key in mover) {
      e.preventDefault();
      setFoco(mover[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      confirmar(foco);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setAberto(false);
      botao.current?.focus();
    } else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const i = opcoes.findIndex((o, j) => j > foco && o.rotulo.toLowerCase().startsWith(k));
      const j = i >= 0 ? i : opcoes.findIndex((o) => o.rotulo.toLowerCase().startsWith(k));
      if (j >= 0) setFoco(j);
    }
  };

  return (
    <div className="ge-sel relative" data-aberto={aberto}>
      <span id={`${id}-r`} className="ge-sel-rotulo">
        {rotulo}
      </span>
      <button
        ref={botao}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-labelledby={`${id}-r ${id}-v`}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            abrir();
          }
        }}
        className="ge-sel-botao"
      >
        <span id={`${id}-v`} className="truncate">
          {atual.rotulo}
        </span>
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" className="ge-sel-seta shrink-0">
          <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {aberto && (
        <ul
          ref={lista}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-r`}
          aria-activedescendant={`${id}-o${foco}`}
          onKeyDown={teclas}
          className="ge-sel-lista"
        >
          {opcoes.map((o, i) => (
            <li
              key={o.valor ?? "todos"}
              id={`${id}-o${i}`}
              data-i={i}
              role="option"
              aria-selected={o.valor === valor}
              data-foco={i === foco}
              data-apagada={o.apagada || undefined}
              onPointerMove={() => setFoco(i)}
              onClick={() => confirmar(i)}
              className="ge-sel-opcao"
            >
              <span>{o.rotulo}</span>
              {o.detalhe && <span className="ge-sel-detalhe">{o.detalhe}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
