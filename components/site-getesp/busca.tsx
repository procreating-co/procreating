"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { LinkTexto, rastrear } from "./base";
import { PedirAviso } from "./acoes";
import { CURSOS_PUBLICADOS, ROTA, type Turma } from "./dados";
import { alternativas, buscarTurmas, dataLista, urlCidade, urlCurso, urlTurma } from "./cronograma";
import { DataTurma } from "./transicao";

/**
 * BUSCA ÚNICA (V13). Um campo aceita curso, cidade ou mês: "Porto Alegre", "Punção", "aph passo fundo".
 * O resultado é uma lista por data; cada linha abre a página real da turma. Sem matriz, sem filtros
 * paralelos. Na página de turmas a busca fica no endereço (?q=…) para ser compartilhada.
 */
export function Busca(props: { proximas: Turma[]; completa?: boolean; titulo?: string }) {
  return (
    <Suspense fallback={<Vista {...props} inicial="" />}>
      <ComEndereco {...props} />
    </Suspense>
  );
}

function ComEndereco(props: { proximas: Turma[]; completa?: boolean; titulo?: string }) {
  const q = useSearchParams().get("q") ?? "";
  return <Vista {...props} inicial={props.completa ? q : ""} />;
}

const EXEMPLOS = ["Porto Alegre", "Punção"];

function Vista({ proximas, completa = false, titulo, inicial }: { proximas: Turma[]; completa?: boolean; titulo?: string; inicial: string }) {
  const [busca, setBusca] = useState(inicial);
  const campo = useRef<HTMLInputElement>(null);
  const id = useId();
  const r = buscarTurmas(proximas, busca);
  const lista = completa || r.termo ? r.turmas : r.turmas.slice(0, 3);

  // A página de turmas guarda a busca no endereço (substitui, não empilha histórico).
  useEffect(() => {
    if (!completa) return;
    const url = new URL(window.location.href);
    if (busca.trim()) url.searchParams.set("q", busca.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [busca, completa]);

  // Medição: registra a busca quando a pessoa para de digitar.
  useEffect(() => {
    if (!r.termo) return;
    const t = setTimeout(() => rastrear("getesp_search", { termo: r.termo.slice(0, 60), resultados: String(r.turmas.length) }), 900);
    return () => clearTimeout(t);
  }, [r.termo, r.turmas.length]);

  const usar = (texto: string) => {
    setBusca(texto);
    campo.current?.focus();
  };

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} aria-label="Buscar turmas">
        <label htmlFor={id} className="ge-sr">
          {titulo ?? "Buscar turma por curso ou cidade"}
        </label>
        <div className="ge-busca">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" strokeLinecap="round" />
          </svg>
          <input
            ref={campo}
            id={id}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Curso ou cidade"
            autoComplete="off"
            enterKeyHint="search"
            aria-describedby={`${id}-ajuda`}
          />
          {busca && (
            <button type="button" className="ge-limpar" onClick={() => usar("")}>
              Limpar
            </button>
          )}
        </div>
      </form>
      <p id={`${id}-ajuda`} className="mt-3 text-[14.5px] ge-suave">
        Busque por curso ou cidade, como{" "}
        {EXEMPLOS.map((x, i) => (
          <span key={x}>
            {i > 0 && " ou "}
            <button type="button" className="ge-link font-semibold text-[var(--tinta)]" onClick={() => usar(x)}>
              {x}
            </button>
          </span>
        ))}
        .
      </p>

      <p aria-live="polite" className="ge-sr">
        {r.termo ? `${r.turmas.length} ${r.turmas.length === 1 ? "turma encontrada" : "turmas encontradas"}` : ""}
      </p>

      {r.termo && r.turmas.length === 0 ? (
        <SemResultado proximas={proximas} r={r} limpar={completa ? () => usar("") : null} />
      ) : (
        <ol className="mt-8 border-t border-[var(--tinta)]">
          {lista.map((t) => (
            <LinhaTurma key={t.id} turma={t} origem={completa ? "turmas" : "inicio"} />
          ))}
        </ol>
      )}

      {!completa && (
        <p className="mt-8">
          <Link href={r.termo ? `${ROTA}/agenda?q=${encodeURIComponent(r.termo)}` : `${ROTA}/agenda`} className="ge-link text-[16px]">
            Ver todas as turmas <span className="ge-seta" aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </div>
  );
}

/** Uma turma: data, curso e cidade. A linha inteira abre a página da turma. */
export function LinhaTurma({ turma: t, origem = "lista" }: { turma: Turma; origem?: string }) {
  const curso = CURSOS_PUBLICADOS.find((c) => c.id === t.courseId)!;
  return (
    <li className="ge-tl">
      <Link href={urlTurma(t)} onClick={() => rastrear("getesp_class_view_click", { turma: t.id, origem })}>
        <DataTurma id={t.id}>
          <span className="ge-tl-data ge-estreito [grid-area:data]">{dataLista(t)}</span>
        </DataTurma>
        <span className="min-w-0 [grid-area:info]">
          <span className="ge-tl-curso block">{curso.titulo}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] ge-suave">
            {t.city}
            {t.pendencia && <span className="ge-selo">Datas em confirmação</span>}
          </span>
        </span>
        <span aria-hidden="true" className="ge-seta self-center text-[22px] [grid-area:seta]">
          →
        </span>
      </Link>
    </li>
  );
}

/** Nada encontrado: o site diz isso e oferece saídas reais, sem trocar o que a pessoa buscou. */
function SemResultado({ proximas, r, limpar }: { proximas: Turma[]; r: ReturnType<typeof buscarTurmas>; limpar: (() => void) | null }) {
  const { curso, cidade } = r;
  const { maisProxima } = alternativas(proximas, { curso: curso?.id ?? null, cidade: cidade?.nome ?? null });
  return (
    <div className="mt-8 border-t border-[var(--tinta)] py-8">
      <p className="ge-h3 ge-t max-w-[30ch]">
        {curso && cidade
          ? `${curso.titulo} ainda não tem turma em ${cidade.nome}.`
          : curso
            ? `${curso.titulo} ainda não tem turma com data.`
            : cidade
              ? `Ainda não há turma programada em ${cidade.nome}.`
              : `Nenhuma turma encontrada para “${r.termo}”.`}
      </p>
      {maisProxima && curso && (
        <p className="ge-corpo mt-3">
          A mais próxima é em {maisProxima.turma.city}
          {maisProxima.km !== null ? ` (cerca de ${maisProxima.km} km)` : ""}, em <span className="ge-estreito font-semibold">{dataLista(maisProxima.turma)}</span>.
        </p>
      )}
      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15.5px]">
        {maisProxima && curso && (
          <li>
            <LinkTexto href={urlTurma(maisProxima.turma)}>Ver a turma de {maisProxima.turma.city}</LinkTexto>
          </li>
        )}
        {curso && (
          <li>
            <PedirAviso curso={curso} cidade={cidade?.nome ?? null} estilo="link">
              Avise-me quando abrir{cidade ? ` em ${cidade.nome}` : " turma"}
            </PedirAviso>
          </li>
        )}
        {curso && !cidade && (
          <li>
            <LinkTexto href={urlCurso(curso)}>Conhecer o curso</LinkTexto>
          </li>
        )}
        {cidade && !curso && (
          <li>
            <LinkTexto href={urlCidade(cidade)}>Cursos em {cidade.nome}</LinkTexto>
          </li>
        )}
        {limpar && (
          <li>
            <button type="button" className="ge-link" onClick={limpar}>
              Ver todas as turmas
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
