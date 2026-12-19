"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useInView } from "framer-motion";
import { CATEGORIAS, CURSOS, INSTITUICAO, TURMAS, type Curso, type Turma } from "./dados";
import { ROTULO_STATUS, acaoDaTurma, classificar, cursoDe, local, partes, periodo, tituloDe } from "./cronograma";
import { Acao, Capitulo, Linhas, PX, Placa, Reveal, WRAP } from "./primitivos";

type Estacao = { chave: string; curso: Curso; turma: Turma | null; indice: number };

export const EVENTO_FOCAR = "ge:focar-curso";

/**
 * 02 · Cronograma (M07). Carrossel horizontal cronológico: cada turma é uma estação sobre a linha do
 * tempo. A ordem vem de `classificar()` (data em São Paulo), nunca da posição no array.
 * Sem turma confirmada, mostra o aviso institucional e os cursos com turma "sob consulta", sem datas.
 */
export function Agenda({ hoje, numero }: { hoje: string; numero: string }) {
  const { proximas, planejadas } = useMemo(() => classificar(TURMAS, hoje), [hoje]);
  const semConfirmadas = proximas.length === 0;

  const estacoes: Estacao[] = useMemo(() => {
    const turmas = [...proximas, ...planejadas];
    if (turmas.length)
      return turmas.flatMap((t, i) => {
        const curso = cursoDe(t);
        return curso ? [{ chave: t.id, curso, turma: t, indice: i }] : [];
      });
    return CURSOS.map((c, i) => ({ chave: c.id, curso: c, turma: null, indice: i }));
  }, [proximas, planejadas]);

  const trilho = useRef<HTMLOListElement>(null);
  const [ativa, setAtiva] = useState(0);
  const [progresso, setProgresso] = useState(0);
  const palco = useRef<HTMLDivElement>(null);
  // Observa o invólucro (o trilho começa 100% recortado e nunca "entraria" sozinho).
  const visivel = useInView(palco, { once: true, margin: "0px 0px -10% 0px" });
  const arrasto = useRef<{ x: number; left: number; moveu: boolean } | null>(null);
  const quadro = useRef(0);

  const medir = useCallback(() => {
    const el = trilho.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgresso(max > 0 ? el.scrollLeft / max : 1);
    const itens = Array.from(el.children) as HTMLElement[];
    const base = el.getBoundingClientRect();
    let melhor = 0;
    let dist = Infinity;
    itens.forEach((it, i) => {
      const r = it.getBoundingClientRect();
      const d = Math.abs(r.left - base.left - parseFloat(getComputedStyle(el).scrollPaddingLeft || "0"));
      if (d < dist) {
        dist = d;
        melhor = i;
      }
      // M03 · parallax da foto: posição do cartão em relação ao centro do trilho (−1 a 1).
      const centro = (r.left + r.width / 2 - (base.left + base.width / 2)) / base.width;
      it.style.setProperty("--dx", Math.max(-1, Math.min(1, centro)).toFixed(3));
    });
    // No fim do trilho, o último cartão visível é o ativo.
    if (max > 0 && el.scrollLeft >= max - 4) melhor = itens.length - 1;
    setAtiva(Math.min(melhor, itens.length - 1));
  }, []);

  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const aoRolar = () => {
      cancelAnimationFrame(quadro.current);
      quadro.current = requestAnimationFrame(medir);
    };
    medir();
    el.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      el.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      cancelAnimationFrame(quadro.current);
    };
  }, [medir]);

  const irPara = useCallback((i: number, foco = false) => {
    const el = trilho.current;
    const alvo = el?.children[Math.max(0, Math.min(i, (el?.children.length ?? 1) - 1))] as HTMLElement | undefined;
    if (!el || !alvo) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft || "0");
    el.scrollTo({ left: alvo.offsetLeft - pad, behavior: reduzido ? "auto" : "smooth" });
    if (foco) alvo.querySelector<HTMLElement>("a, [tabindex]")?.focus({ preventScroll: true });
  }, []);

  // "Consultar próximas turmas" no bloco de formações leva até a turma do curso aqui.
  useEffect(() => {
    const focar = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const i = estacoes.findIndex((s) => s.curso.id === id);
      if (i >= 0) setTimeout(() => irPara(i, true), 500);
    };
    window.addEventListener(EVENTO_FOCAR, focar);
    return () => window.removeEventListener(EVENTO_FOCAR, focar);
  }, [estacoes, irPara]);

  const tecla = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      irPara(ativa + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      irPara(ativa - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      irPara(0);
    } else if (e.key === "End") {
      e.preventDefault();
      irPara(estacoes.length - 1);
    }
  };

  // Arrastar com o mouse (toque e trackpad já usam a rolagem nativa, com snap).
  const inicio = (e: PointerEvent<HTMLOListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    arrasto.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moveu: false };
  };
  const mover = (e: PointerEvent<HTMLOListElement>) => {
    const a = arrasto.current;
    if (!a) return;
    const dx = e.clientX - a.x;
    if (!a.moveu && Math.abs(dx) > 6) {
      a.moveu = true;
      e.currentTarget.dataset.arrastando = "true";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (a.moveu) e.currentTarget.scrollLeft = a.left - dx;
  };
  const fim = (e: PointerEvent<HTMLOListElement>) => {
    const a = arrasto.current;
    arrasto.current = null;
    if (!a?.moveu) return;
    const el = e.currentTarget;
    el.dataset.arrastando = "false";
    // Solta no cartão mais próximo, respeitando a direção do gesto.
    const passo = (el.children[0] as HTMLElement)?.offsetWidth || 1;
    const delta = el.scrollLeft - a.left;
    const base = Math.round(a.left / passo);
    irPara(Math.abs(delta) > passo * 0.18 ? base + Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / passo)) : base);
  };

  const total = estacoes.length;
  const titulo = semConfirmadas ? "Cursos com próximas turmas sob consulta" : "Próximas turmas em ordem cronológica";

  return (
    <section id="cronograma" aria-labelledby="agenda-t" className="relative overflow-hidden bg-[var(--azul)] pb-20 pt-24 text-white lg:pb-32 lg:pt-36">
      <div className={PX}>
        <div className={`${WRAP} grid gap-10 lg:grid-cols-12 lg:items-end`}>
          <div className="lg:col-span-8">
            <Reveal>
              <Capitulo n={numero}>Agenda GETESP</Capitulo>
            </Reveal>
            <Linhas id="agenda-t" className="ge-display ge-h2 mt-8" linhas={["Próximos cursos", "e treinamentos."]} />
            <Reveal delay={0.1}>
              <p className="ge-lead mt-7 max-w-[46ch] text-white/75">Confira as próximas capacitações e encontre uma oportunidade para continuar sua formação.</p>
            </Reveal>
          </div>

          {semConfirmadas && (
            <Reveal delay={0.15} className="lg:col-span-4">
              <div className="border-l-2 border-[var(--ouro)] pl-5" role="status">
                <p className="text-[1.35rem] font-semibold leading-tight tracking-[-0.02em]">Novas turmas estão sendo planejadas.</p>
                <p className="mt-2 text-white/70">Entre em contato para saber mais sobre as próximas capacitações.</p>
              </div>
            </Reveal>
          )}
        </div>
      </div>

      {/* M05 · o trilho entra por máscara */}
      <div ref={palco} className="mt-14 lg:mt-20">
      <motion.div initial={{ clipPath: "inset(0% 0% 0% 100%)" }} animate={visivel ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}>
        <div className={`${PX} mb-6`}>
          <div className={`${WRAP} flex items-center justify-between gap-6`}>
            <h3 className="ge-rotulo text-white/60">{titulo}</h3>
            <div className="flex items-center gap-4">
              <p className="ge-mono hidden text-sm tabular-nums text-white/70 sm:block" aria-hidden="true">
                <span className="text-[var(--ouro)]">{String(ativa + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
              </p>
              <div className="flex gap-2">
                <BotaoSeta direcao="anterior" desativado={ativa === 0 && progresso < 0.01} onClick={() => irPara(ativa - 1)} />
                <BotaoSeta direcao="proximo" desativado={progresso > 0.99} onClick={() => irPara(ativa + 1)} />
              </div>
            </div>
          </div>
        </div>

        <div role="region" aria-roledescription="carrossel" aria-label={titulo} tabIndex={0} onKeyDown={tecla} className="relative outline-none">
          <ol
            ref={trilho}
            className="ge-trilho flex gap-4 overflow-x-auto pb-16 [--ge-px:1.25rem] sm:gap-5 sm:[--ge-px:2rem] lg:[--ge-px:max(3rem,calc((100vw-1400px)/2+3rem))]"
            style={{ paddingInline: "var(--ge-px)" }}
            onPointerDown={inicio}
            onPointerMove={mover}
            onPointerUp={fim}
            onPointerCancel={fim}
            onClickCapture={(e) => {
              if (e.currentTarget.dataset.arrastando === "true") e.preventDefault();
            }}
          >
            {estacoes.map((s, i) => (
              <CartaoTurma key={s.chave} estacao={s} ativa={i === ativa} posicao={i + 1} total={total} maisProxima={!semConfirmadas && i === 0 && !!s.turma && proximas.includes(s.turma)} />
            ))}
          </ol>
          {/* M07 · linha do tempo: desenhada ao entrar; o trecho dourado acompanha o avanço */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[30px] h-px">
            <div className="ge-linha-tempo absolute inset-0 bg-white/20" style={{ transform: `scaleX(${visivel ? 1 : 0})` }} />
            <div className="absolute inset-y-0 left-0 bg-[var(--ouro)] transition-[width] duration-300" style={{ width: `${Math.max(6, progresso * 100)}%` }} />
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {`Curso ${ativa + 1} de ${total}: ${estacoes[ativa] ? (estacoes[ativa].turma ? tituloDe(estacoes[ativa].turma!) : estacoes[ativa].curso.titulo) : ""}`}
        </p>
        <p className={`${PX} ge-rotulo -mt-4 text-white/45`}>
          <span className={`${WRAP} block`}>Arraste, deslize ou use as setas do teclado</span>
        </p>
      </motion.div>
      </div>

      {!INSTITUICAO.contatos.whatsapp && semConfirmadas && <span className="sr-only">Canais oficiais de contato em atualização.</span>}
    </section>
  );
}

function BotaoSeta({ direcao, desativado, onClick }: { direcao: "anterior" | "proximo"; desativado: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desativado}
      aria-label={direcao === "anterior" ? "Curso anterior" : "Próximo curso"}
      className="grid size-12 place-items-center rounded-full border border-white/25 text-white transition-[background-color,opacity,transform] duration-300 hover:bg-white hover:text-[var(--azul)] active:scale-95 disabled:pointer-events-none disabled:opacity-30"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={direcao === "anterior" ? "rotate-180" : ""}>
        <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}

function CartaoTurma({ estacao, ativa, posicao, total, maisProxima }: { estacao: Estacao; ativa: boolean; posicao: number; total: number; maisProxima: boolean }) {
  const { curso, turma, indice } = estacao;
  const d = partes(turma?.startDate ?? null);
  const quando = turma ? periodo(turma) : null;
  const onde = turma ? local(turma) : null;
  const categoria = CATEGORIAS.find((c) => c.id === curso.categoria)?.nome;
  const acao = acaoDaTurma(turma, curso);
  const titulo = turma ? tituloDe(turma) : curso.titulo;
  const imagem = turma?.image ?? curso.imagem;
  const status = turma ? ROTULO_STATUS[turma.status] : "Sob consulta";

  return (
    <li className="ge-estacao relative w-[84vw] shrink-0 sm:w-[46vw] lg:w-[min(31vw,440px)]" data-ativa={ativa} aria-label={`${posicao} de ${total}`} aria-roledescription="item">
      <article className={`flex h-full flex-col overflow-hidden rounded-[22px] border transition-colors duration-500 ${ativa ? "border-white/25 bg-[var(--azul-2)]" : "border-white/10 bg-[var(--azul-2)]/60"}`}>
        <div className="ge-estacao-foto relative aspect-[16/10] overflow-hidden">
          {imagem?.tipo === "imagem" ? <Image src={imagem.src} alt={imagem.alt} fill sizes="(min-width:1024px) 440px, 84vw" className="object-cover" /> : <Placa curso={curso} indice={indice} />}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
            <span className={`ge-rotulo rounded-full px-3 py-1.5 ${turma && turma.status !== "planned" ? "bg-[var(--ouro)] text-[var(--azul)]" : "bg-[var(--azul)]/80 text-white backdrop-blur"}`}>{status}</span>
            {maisProxima && <span className="ge-rotulo rounded-full bg-[var(--vermelho)] px-3 py-1.5 text-white">Mais próxima</span>}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-end gap-4 border-b border-white/10 pb-5">
            {d ? (
              <>
                <span className="ge-display text-[3.6rem] leading-[0.8] text-white">{d.dia}</span>
                <span className="ge-rotulo pb-1 leading-tight text-[var(--ouro)]">
                  {d.mes}
                  <br />
                  {d.ano}
                </span>
              </>
            ) : (
              <span className="ge-rotulo text-white/65">Data a definir</span>
            )}
            <span className="ge-mono ml-auto pb-1 text-xs text-white/40">{String(posicao).padStart(2, "0")}</span>
          </div>

          <p className="ge-rotulo mt-5 text-white/55">{categoria}</p>
          <h4 className="mt-2 text-[1.5rem] font-semibold leading-[1.08] tracking-[-0.025em] text-white">{titulo}</h4>
          <dl className="mt-4 grid gap-1 text-[15px] text-white/70">
            {quando && (
              <div className="flex gap-2">
                <dt className="sr-only">Data</dt>
                <dd>{quando}</dd>
              </div>
            )}
            {onde && (
              <div className="flex gap-2">
                <dt className="sr-only">Cidade</dt>
                <dd>{onde}</dd>
              </div>
            )}
          </dl>
          {!turma && <p className="mt-1 text-[15px] text-white/70">{curso.resumo}</p>}

          <div className="mt-auto pt-6">
            <Acao href={acao.href} externo={acao.externo} cursoId={acao.cursoId} pequeno tipo={ativa ? "principal" : "contorno"} className="w-full text-white" rotuloAcessivel={`${acao.rotulo}: ${titulo}`}>
              {acao.rotulo}
            </Acao>
          </div>
        </div>
      </article>
      {/* marco na linha do tempo */}
      <span aria-hidden="true" className="ge-marco absolute -bottom-[37px] left-6 size-3.5 rounded-full border-2 border-[var(--ouro)] bg-[var(--azul)]" />
    </li>
  );
}
