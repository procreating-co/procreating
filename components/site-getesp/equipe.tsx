"use client";

import Image from "next/image";
import { Fragment, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { equipePublicada, type Integrante } from "./dados";
import { PX, Revela, Seta, WRAP, rastrear } from "./primitivos";

const nn = (i: number) => String(i + 1).padStart(2, "0");
const k = (n: number) => ({ ["--k" as string]: n }) as CSSProperties;
/** Enquadramento vertical que preserva o rosto (terço superior). */
const ROSTO = "object-cover object-[50%_22%]";

/** Gesto horizontal (mouse, caneta ou toque) que troca de pessoa. Um arraste nunca vira clique. */
function useGesto(trocar: (passo: 1 | -1) => void) {
  const ini = useRef<{ x: number; y: number } | null>(null);
  const arrastou = useRef(false);
  return {
    onPointerDown: (e: PointerEvent) => {
      ini.current = { x: e.clientX, y: e.clientY };
      arrastou.current = false;
    },
    onPointerUp: (e: PointerEvent) => {
      const a = ini.current;
      ini.current = null;
      if (!a) return;
      const dx = e.clientX - a.x;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - a.y) * 1.4) return;
      arrastou.current = true;
      trocar(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => (ini.current = null),
    onClickCapture: (e: React.MouseEvent) => {
      if (!arrastou.current) return;
      arrastou.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

function Detalhes({ p, claro = false }: { p: Integrante; claro?: boolean }) {
  const rot = claro ? "text-white/50" : "text-white/50";
  return (
    <>
      {(p.formacao.length > 0 || p.area) && (
        <dl className="ge-eq-item mt-7 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-2" style={k(3)}>
          {p.formacao.length > 0 && (
            <div>
              <dt className={`ge-rotulo !text-[11px] ${rot}`}>Formação</dt>
              <dd className="mt-2 space-y-1 text-[15px] text-white/90">
                {p.formacao.map((f) => (
                  <p key={f}>{f}</p>
                ))}
              </dd>
            </div>
          )}
          {p.area && (
            <div>
              <dt className={`ge-rotulo !text-[11px] ${rot}`}>Área de atuação</dt>
              <dd className="mt-2 text-[15px] text-white/90">{p.area}</dd>
            </div>
          )}
        </dl>
      )}
      {p.resumo && (
        <p className="ge-eq-item ge-corpo mt-6 max-w-[44ch] text-white/75" style={k(4)}>
          {p.resumo}
        </p>
      )}
    </>
  );
}

/** Nome em palavras que sobem por trás de uma máscara, uma a uma. */
function Nome({ nome, className = "" }: { nome: string; className?: string }) {
  return (
    <h3 className={`ge-t ${className}`}>
      {nome.split(" ").map((w, i, todas) => (
        <Fragment key={i}>
          <span className="ge-eq-palavra">
            <span style={k(i)}>{w}</span>
          </span>
          {i < todas.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h3>
  );
}

// ───────────────────────────── Desktop: retratos lado a lado ─────────────────────────────

function Retratos({ pessoas, ativo, ativar }: { pessoas: Integrante[]; ativo: number; ativar: (i: number, focar?: boolean) => void }) {
  const gesto = useGesto((passo) => ativar(Math.min(pessoas.length - 1, Math.max(0, ativo + passo))));
  const teclas = (e: KeyboardEvent, i: number) => {
    const alvo = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: pessoas.length - 1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    ativar((alvo + pessoas.length) % pessoas.length, true);
  };
  return (
    <ul className="ge-eq select-none" {...gesto}>
      {pessoas.map((p, i) => {
        const on = i === ativo;
        return (
          <li key={p.id} className="ge-eq-painel" data-ativo={on}>
            <div className="ge-eq-foto">
              <Image src={p.foto!.src} alt={p.foto!.alt} fill sizes="(min-width: 1024px) 34vw, 1px" className={ROSTO} />
            </div>
            <div aria-hidden="true" className="ge-eq-veu" />
            <span aria-hidden="true" className="ge-eq-filete" />
            <button
              type="button"
              id={`ge-eq-b-${p.id}`}
              className="ge-eq-gatilho"
              aria-expanded={on}
              aria-controls={`ge-eq-p-${p.id}`}
              onClick={() => ativar(i)}
              onKeyDown={(e) => teclas(e, i)}
            >
              <span className="sr-only">
                {p.nome}
                {p.cargo ? `, ${p.cargo}` : ""}
              </span>
              <span aria-hidden="true" className="ge-eq-rotulo">
                <span className="ge-num text-[12px] font-semibold text-[var(--ouro)]">{nn(i)}</span>
                <span className="ge-t mt-2 block text-[17px] !leading-[1.1] text-white">{p.nome}</span>
                {p.identificacao && <span className="mt-1 block text-[12.5px] text-white/65">{p.identificacao}</span>}
              </span>
            </button>
            <div id={`ge-eq-p-${p.id}`} role="region" aria-labelledby={`ge-eq-b-${p.id}`} inert={!on} className="ge-eq-texto">
              <p className="ge-eq-item ge-rotulo text-[var(--ouro)]" style={k(0)}>
                {p.cargo}
              </p>
              <Nome nome={p.nome} className="mt-4 text-[clamp(2.2rem,1.4rem+2vw,3.6rem)] !leading-[0.98]" />
              <Detalhes p={p} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ───────────────────────────── Mobile: uma pessoa por vez ─────────────────────────────

function Cartao({ pessoas, ativo, ativar }: { pessoas: Integrante[]; ativo: number; ativar: (i: number) => void }) {
  const gesto = useGesto((passo) => ativar(Math.min(pessoas.length - 1, Math.max(0, ativo + passo))));
  const p = pessoas[ativo];
  return (
    <div>
      <div role="group" aria-label="Escolher profissional" className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {pessoas.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={i === ativo}
            aria-controls="ge-eq-cartao"
            onClick={() => ativar(i)}
            className="ge-eq-miniatura flex min-h-11 shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-4"
          >
            <span className="relative size-10 overflow-hidden rounded-full bg-[var(--azul-2)]">
              <Image src={x.foto!.src} alt="" fill sizes="40px" className={ROSTO} />
            </span>
            <span className="text-[14px] font-semibold">{x.nome.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      <article id="ge-eq-cartao" aria-live="polite" className="mt-6">
        <div key={p.id} className="ge-eq-entra">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-[var(--azul-2)] [touch-action:pan-y]" {...gesto}>
            <Image src={p.foto!.src} alt={p.foto!.alt} fill sizes="100vw" className={ROSTO} />
            <span className="ge-num absolute left-4 top-4 bg-[var(--azul)] px-2 py-1 text-[12px] font-semibold text-[var(--ouro)]">
              {nn(ativo)} / {nn(pessoas.length - 1)}
            </span>
          </div>
          <p className="ge-rotulo mt-6 text-[var(--ouro)]">{p.cargo}</p>
          <h3 className="ge-t mt-3 text-[clamp(2rem,1.4rem+3vw,2.8rem)] !leading-[1]">{p.nome}</h3>
          <Detalhes p={p} />
        </div>
        <div className="mt-8 flex items-center justify-between text-[14px] font-medium">
          <button type="button" disabled={ativo === 0} onClick={() => ativar(ativo - 1)} className="flex min-h-11 items-center gap-2 disabled:opacity-30">
            <Seta direcao="esquerda" />
            Anterior
          </button>
          <button type="button" disabled={ativo === pessoas.length - 1} onClick={() => ativar(ativo + 1)} className="flex min-h-11 items-center gap-2 disabled:opacity-30">
            Próximo
            <Seta />
          </button>
        </div>
      </article>
    </div>
  );
}

// ───────────────────────────── Bloco ─────────────────────────────

/**
 * 07 · Nossa equipe. Só profissionais com apresentação validada e foto real autorizada (`equipePublicada`).
 * Sem ninguém completo, o bloco não existe: nenhum card incompleto, nenhum avatar genérico.
 */
export function Equipe({ pessoas = equipePublicada() }: { pessoas?: Integrante[] }) {
  const [ativo, setAtivo] = useState(0);
  if (pessoas.length === 0) return null;

  const ativar = (i: number, focar = false) => {
    setAtivo(i);
    rastrear("getesp_equipe", { pessoa: pessoas[i].id });
    if (focar) document.getElementById(`ge-eq-b-${pessoas[i].id}`)?.focus();
  };

  return (
    <section id="equipe" aria-labelledby="equipe-t" className={`bg-[var(--azul)] text-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="ge-rotulo flex items-center gap-3 text-[var(--ouro)]">
              <span aria-hidden="true" className="h-[3px] w-10 bg-[var(--vermelho)]" />A equipe GETESP
            </p>
            <h2 id="equipe-t" className="ge-t ge-h2 mt-6 max-w-[18ch]">
              Profissionais que fazem parte da nossa escola.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="ge-corpo text-white/75">Conheça a equipe responsável pela gestão e pelos treinamentos da GETESP.</p>
          </div>
        </Revela>

        <Revela atraso={0.1} className="mt-12 hidden lg:block">
          <Retratos pessoas={pessoas} ativo={ativo} ativar={ativar} />
          <div className="mt-6 flex items-center justify-end gap-6">
            <p className="ge-num text-[14px] font-semibold" aria-hidden="true">
              {nn(ativo)} <span className="text-white/50">/ {nn(pessoas.length - 1)}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" className="ge-controle ge-controle-escuro" aria-label="Profissional anterior" disabled={ativo === 0} onClick={() => ativar(ativo - 1)}>
                <Seta direcao="esquerda" />
              </button>
              <button type="button" className="ge-controle ge-controle-escuro" aria-label="Próximo profissional" disabled={ativo === pessoas.length - 1} onClick={() => ativar(ativo + 1)}>
                <Seta />
              </button>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            Profissional {ativo + 1} de {pessoas.length}: {pessoas[ativo].nome}
          </p>
        </Revela>

        <div className="mt-10 lg:hidden">
          <Cartao pessoas={pessoas} ativo={ativo} ativar={ativar} />
        </div>
      </div>
    </section>
  );
}
