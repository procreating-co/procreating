"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CATEGORIAS, CURSOS, CURSOS_PUBLICADOS, paginaPronta, type CategoriaId, type Curso } from "./dados";
import { ROTULO_STATUS, acaoDaTurma, cursosNaAgenda, dataCurta, local, periodo, type Classificacao, type CursoNaAgenda } from "./cronograma";
import { Acao, Marcador, Midia, Placa, PX, Revela, Seta, WRAP, irPara, rastrear } from "./primitivos";

/** Áreas do filtro: só as que têm curso publicado. */
const AREAS = CATEGORIAS.filter((a) => CURSOS_PUBLICADOS.some((c) => c.categoria === a.id));

/** Posição fixa de cada curso no catálogo: a composição gráfica do curso não muda ao filtrar. */
const CATALOGO = CURSOS.map((c) => c.id);
const categoria = (c: Curso) => CATEGORIAS.find((x) => x.id === c.categoria)?.nome ?? "";
const nn = (i: number) => String(i + 1).padStart(2, "0");

/** Situação do curso: a próxima turma confirmada, ou uma única linha "sob consulta". */
function Situacao({ item, escuro }: { item: CursoNaAgenda; escuro: boolean }) {
  const t = item.turmas[0];
  const rotulo = escuro ? "text-white/55" : "text-[var(--tinta-suave)]";
  if (!t) return <p className={`text-[15px] ${escuro ? "text-white/85" : "text-[var(--tinta)]"}`}>Próximas datas sob consulta.</p>;
  const linhas: [string, string][] = [
    ["Próxima turma", periodo(t) ?? ""],
    ...(local(t) ? ([["Local", local(t)!]] as [string, string][]) : []),
    ["Situação", ROTULO_STATUS[t.status]],
    ...(item.turmas.length > 1
      ? ([["Outras turmas", item.turmas.slice(1, 3).map((x) => [dataCurta(x.startDate), x.city].filter(Boolean).join(", ")).join(" · ")]] as [string, string][])
      : []),
  ];
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {linhas.map(([dt, dd]) => (
        <div key={dt}>
          <dt className={`ge-rotulo !text-[11px] ${rotulo}`}>{dt}</dt>
          <dd className={`mt-1 text-[15px] font-medium ${escuro ? "text-white" : "text-[var(--tinta)]"}`}>{dd}</dd>
        </div>
      ))}
    </dl>
  );
}

function Fundo({ item, indice, sizes }: { item: CursoNaAgenda; indice: number; sizes: string }) {
  return item.curso.imagem ? <Midia midia={item.curso.imagem} sizes={sizes} /> : <Placa indice={indice} />;
}

// ───────────────────────────── Desktop: painéis lado a lado ─────────────────────────────

function Horizontal({ itens, ativo, ativar }: { itens: CursoNaAgenda[]; ativo: number; ativar: (i: number, focar?: boolean) => void }) {
  const teclas = (e: KeyboardEvent, i: number) => {
    const alvo = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: itens.length - 1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    ativar((alvo + itens.length) % itens.length, true);
  };

  // Arraste horizontal (mouse ou caneta): troca de curso. Um arraste nunca vira clique.
  const toque = useRef<{ x: number; y: number } | null>(null);
  const arrastou = useRef(false);
  const inicio = (e: PointerEvent) => {
    toque.current = { x: e.clientX, y: e.clientY };
    arrastou.current = false;
  };
  const fim = (e: PointerEvent) => {
    const ini = toque.current;
    toque.current = null;
    if (!ini) return;
    const dx = e.clientX - ini.x;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(e.clientY - ini.y) * 1.4) return;
    arrastou.current = true;
    const alvo = Math.min(itens.length - 1, Math.max(0, ativo + (dx < 0 ? 1 : -1)));
    if (alvo !== ativo) ativar(alvo);
  };
  // Parallax da imagem do painel ativo, seguindo o ponteiro (só mouse; nada no toque).
  const mover = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <ul
      className="ge-acc select-none"
      onPointerDown={inicio}
      onPointerUp={fim}
      onPointerCancel={() => (toque.current = null)}
      onClickCapture={(e) => {
        if (!arrastou.current) return;
        arrastou.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {itens.map((item, i) => {
        const on = i === ativo;
        const { curso } = item;
        const acao = acaoDaTurma(item.turmas[0] ?? null, curso);
        const t = item.turmas[0];
        return (
          <li key={curso.id} className="ge-painel" data-ativo={on} onPointerMove={on ? mover : undefined}>
            <div className="ge-painel-fundo">
              <div className="ge-painel-paralaxe absolute inset-0">
                <Fundo item={item} indice={CATALOGO.indexOf(curso.id)} sizes="(min-width: 1024px) 66vw, 100vw" />
              </div>
            </div>
            <div className="ge-painel-veu" />
            <span aria-hidden="true" className="ge-painel-topo" />
            <button
              type="button"
              id={`ge-cd-b-${curso.id}`}
              data-curso={i}
              className="ge-painel-gatilho"
              aria-expanded={on}
              aria-controls={`ge-cd-p-${curso.id}`}
              onClick={() => ativar(i)}
              onKeyDown={(e) => teclas(e, i)}
            >
              <span className="sr-only">
                {curso.titulo}
                {t ? `, próxima turma ${periodo(t)}` : ""}
              </span>
              <span aria-hidden="true" className="ge-painel-rotulo">
                <span className="flex flex-col items-center gap-4">
                  <span className="ge-num text-[13px] font-semibold text-white/75">{nn(i)}</span>
                  {t && (
                    <span className="ge-vertical ge-num flex items-center gap-2 text-[12px] font-medium text-white/80">
                      <span className="size-1.5 rounded-full bg-[var(--vermelho)]" />
                      {dataCurta(t.startDate)}
                    </span>
                  )}
                </span>
                <span className="ge-vertical ge-t text-[22px] leading-none text-white" style={{ fontStretch: "88%" }}>
                  {curso.curto}
                </span>
              </span>
            </button>
            <div id={`ge-cd-p-${curso.id}`} role="region" aria-labelledby={`ge-cd-b-${curso.id}`} inert={!on} className="ge-painel-conteudo">
              <p className="ge-rotulo text-white/70">
                <span className="ge-num text-[var(--ouro)]">{nn(i)}</span>
                <span aria-hidden="true" className="mx-2.5 text-white/35">/</span>
                {categoria(curso)}
              </p>
              <h3 className="ge-t ge-h3 mt-4 max-w-[17ch]">{curso.titulo}</h3>
              <p className="ge-corpo mt-4 max-w-[44ch] text-white/80">{curso.resumo}</p>
              <div className="mt-7 max-w-[520px] border-t border-white/15 pt-5">
                <Situacao item={item} escuro />
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {acao && (
                  <Acao href={acao.href} rotuloAcessivel={`${acao.rotulo}: ${curso.titulo}`} evento={["getesp_whatsapp", { curso: curso.id, local: "cursos" }]}>
                    {acao.rotulo}
                  </Acao>
                )}
                {paginaPronta(curso) && (
                  <Acao href={`/site/getesp/cursos/${curso.id}`} tipo="contorno" rotuloAcessivel={`Ver detalhes: ${curso.titulo}`}>
                    Ver detalhes
                  </Acao>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ───────────────────────────── Mobile: um painel aberto por vez ─────────────────────────────

function Vertical({ itens, aberto, abrir }: { itens: CursoNaAgenda[]; aberto: number; abrir: (i: number) => void }) {
  const toque = useRef<{ x: number; y: number } | null>(null);
  const fimToque = (e: PointerEvent, i: number) => {
    const ini = toque.current;
    toque.current = null;
    if (!ini) return;
    const dx = e.clientX - ini.x;
    const dy = e.clientY - ini.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const alvo = dx < 0 ? i + 1 : i - 1;
    if (alvo >= 0 && alvo < itens.length) abrir(alvo);
  };

  return (
    <ol className="border-t border-[var(--linha)]">
      {itens.map((item, i) => {
        const on = i === aberto;
        const { curso } = item;
        const t = item.turmas[0];
        const acao = acaoDaTurma(t ?? null, curso);
        return (
          <li key={curso.id} className="border-b border-[var(--linha)]">
            <h3>
              <button
                type="button"
                id={`ge-cm-b-${curso.id}`}
                aria-expanded={on}
                aria-controls={`ge-cm-p-${curso.id}`}
                onClick={() => abrir(on ? -1 : i)}
                className="flex min-h-[72px] w-full items-center gap-4 py-4 text-left"
              >
                <span className="ge-num w-7 shrink-0 text-[13px] font-semibold text-[var(--vermelho)]">{nn(i)}</span>
                <span className="flex-1">
                  <span className="ge-t block text-[clamp(1.3rem,5.4vw,1.7rem)] leading-[1.05] text-[var(--tinta)]">{curso.titulo}</span>
                  {t && <span className="ge-num mt-1.5 block text-[13px] text-[var(--tinta-suave)]">{dataCurta(t.startDate)}</span>}
                </span>
                <span aria-hidden="true" className="ge-mac-icone grid size-10 shrink-0 place-items-center rounded-[2px] bg-[var(--azul)] text-white">
                  <svg width="14" height="14" viewBox="0 0 14 14">
                    <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
              </button>
            </h3>
            <div id={`ge-cm-p-${curso.id}`} role="region" aria-labelledby={`ge-cm-b-${curso.id}`} inert={!on} className="ge-mac-corpo" data-aberto={on}>
              <div>
                <div className="pb-8">
                  <div
                    className="ge-mac-quadro relative aspect-[16/11] overflow-hidden rounded-[2px] bg-[var(--azul-2)]"
                    onPointerDown={(e) => (toque.current = { x: e.clientX, y: e.clientY })}
                    onPointerUp={(e) => fimToque(e, i)}
                    onPointerCancel={() => (toque.current = null)}
                  >
                    <Fundo item={item} indice={CATALOGO.indexOf(curso.id)} sizes="100vw" />
                    <p className="ge-rotulo absolute bottom-4 left-4 bg-[var(--azul)] px-2.5 py-1.5 !text-[11px] text-white">{categoria(curso)}</p>
                  </div>
                  <p className="ge-corpo mt-6 text-[var(--tinta-suave)]">{curso.resumo}</p>
                  <div className="mt-6 border-t border-[var(--linha)] pt-5">
                    <Situacao item={item} escuro={false} />
                  </div>
                  {acao && (
                    <Acao href={acao.href} className="mt-7 w-full justify-between" rotuloAcessivel={`${acao.rotulo}: ${curso.titulo}`} evento={["getesp_whatsapp", { curso: curso.id, local: "cursos" }]}>
                      {acao.rotulo}
                    </Acao>
                  )}
                  {paginaPronta(curso) && (
                    <a href={`/site/getesp/cursos/${curso.id}`} className="mt-4 flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[var(--azul)] underline-offset-4 hover:underline">
                      Ver detalhes do curso <Seta />
                    </a>
                  )}
                  <div className="mt-6 flex items-center justify-between text-[14px] font-medium text-[var(--azul)]">
                    <button type="button" disabled={i === 0} onClick={() => abrir(i - 1)} className="flex min-h-11 items-center gap-2 disabled:opacity-30">
                      <Seta direcao="esquerda" />
                      Anterior
                    </button>
                    <span className="ge-num text-[13px] text-[var(--tinta-suave)]">
                      {nn(i)} / {nn(itens.length - 1)}
                    </span>
                    <button type="button" disabled={i === itens.length - 1} onClick={() => abrir(i + 1)} className="flex min-h-11 items-center gap-2 disabled:opacity-30">
                      Próximo
                      <Seta />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ───────────────────────────── Bloco ─────────────────────────────

/** 02 · Cursos e próximas turmas: catálogo e agenda num só lugar, sem lista repetida. */
export function Cursos({ classificacao }: { classificacao: Classificacao }) {
  const todos = useMemo(() => cursosNaAgenda(classificacao.proximas), [classificacao]);
  const [area, setArea] = useState<CategoriaId | "todas">("todas");
  const itens = useMemo(() => (area === "todas" ? todos : todos.filter((i) => i.curso.categoria === area)), [todos, area]);
  const [ativo, setAtivo] = useState(0);
  const [aberto, setAberto] = useState(0);

  const filtrar = (a: CategoriaId | "todas") => {
    setArea(a);
    setAtivo(0);
    setAberto(0);
  };

  const ativar = (i: number, focar = false) => {
    setAtivo(i);
    rastrear("getesp_curso", { curso: itens[i].curso.id });
    if (focar) document.getElementById(`ge-cd-b-${itens[i].curso.id}`)?.focus();
  };

  const abrir = (i: number) => {
    setAberto(i);
    if (i < 0) return;
    // Depois da troca, o cabeçalho do curso aberto volta para a tela (o anterior fechou acima dele).
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const b = document.getElementById(`ge-cm-b-${itens[i].curso.id}`);
      if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
    }, reduzido ? 0 : 620);
  };

  const atual = itens[ativo];
  const comTurmas = classificacao.proximas.length;

  return (
    <section id="cursos" aria-labelledby="cursos-t" className={`bg-[var(--papel)] ${PX} py-24 sm:py-28 lg:py-32`}>
      <div className={WRAP}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Marcador />
            <h2 id="cursos-t" className="ge-t ge-h2 text-[var(--tinta)]">
              Escolha sua próxima capacitação.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="ge-corpo text-[var(--tinta-suave)]">Conheça os cursos da GETESP e consulte as próximas turmas.</p>
            {comTurmas > 0 && (
              <a
                href="#agenda"
                onClick={(e) => {
                  e.preventDefault();
                  irPara("agenda");
                }}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold text-[var(--vermelho)] underline-offset-4 hover:underline"
              >
                {comTurmas === 1 ? "1 turma com data definida" : `${comTurmas} turmas com data definida`}: ver agenda <Seta />
              </a>
            )}
          </div>
        </Revela>

        <Revela atraso={0.05} className="mt-10">
          <div role="group" aria-label="Filtrar cursos por área" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ id: "todas" as const, nome: "Todas as áreas" }, ...AREAS].map((c) => (
              <button key={c.id} type="button" aria-pressed={area === c.id} onClick={() => filtrar(c.id)} className="ge-filtro">
                {c.nome}
              </button>
            ))}
          </div>
        </Revela>

        <Revela atraso={0.1} className="mt-8 hidden lg:block">
          <Horizontal itens={itens} ativo={ativo} ativar={ativar} />
          <div className="mt-6 flex items-center gap-8">
            <div className="flex flex-1 gap-1.5" aria-hidden="true">
              {itens.map((it, i) => (
                <span key={it.curso.id} className="ge-indicador" data-ativo={i === ativo} />
              ))}
            </div>
            <p className="ge-num w-16 text-right text-[14px] font-semibold text-[var(--tinta)]" aria-hidden="true">
              {nn(ativo)} <span className="text-[var(--tinta-suave)]">/ {nn(itens.length - 1)}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" className="ge-controle" aria-label="Curso anterior" disabled={ativo === 0} onClick={() => ativar(ativo - 1)}>
                <Seta direcao="esquerda" />
              </button>
              <button type="button" className="ge-controle" aria-label="Próximo curso" disabled={ativo === itens.length - 1} onClick={() => ativar(ativo + 1)}>
                <Seta />
              </button>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            Curso {ativo + 1} de {itens.length}: {atual.curso.titulo}
          </p>
        </Revela>

        <div className="mt-10 lg:hidden">
          <Vertical itens={itens} aberto={aberto} abrir={abrir} />
        </div>
      </div>
    </section>
  );
}
