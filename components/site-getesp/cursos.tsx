"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CATEGORIAS, CURSOS, CURSOS_PUBLICADOS, ROTA, paginaPronta, type CategoriaId, type Curso } from "./dados";
import { linkWhatsapp, mensagemCurso, type Classificacao, type CursoNaAgenda } from "./cronograma";
import { Acao, Marcador, Midia, Placa, PX, Revela, Seta, WRAP, irPara, rastrear } from "./primitivos";

/** Áreas do filtro: só as que têm curso publicado. */
const AREAS = CATEGORIAS.filter((a) => CURSOS_PUBLICADOS.some((c) => c.categoria === a.id));

/** Posição fixa de cada curso no catálogo: a composição gráfica do curso não muda ao filtrar. */
const CATALOGO = CURSOS.map((c) => c.id);
const categoria = (c: Curso) => CATEGORIAS.find((x) => x.id === c.categoria)?.nome ?? "";
const nn = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Ações do curso no catálogo. O catálogo serve para descobrir o curso certo; datas ficam na agenda.
 *  · com página publicada → "Conhecer o curso" (principal) + WhatsApp (secundário);
 *  · sem página → "Quero informações sobre o curso" (WhatsApp com o nome do curso).
 */
function acoesDoCurso(curso: Curso) {
  const pagina = paginaPronta(curso) ? `${ROTA}/cursos/${curso.id}` : null;
  const whatsapp = linkWhatsapp(mensagemCurso(curso.titulo));
  return { pagina, whatsapp };
}

function Destaque({ escuro }: { escuro: boolean }) {
  return (
    <span className={`ge-rotulo inline-flex items-center gap-2 !text-[11px] ${escuro ? "text-[var(--ouro)]" : "text-[var(--vermelho)]"}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${escuro ? "bg-[var(--ouro)]" : "bg-[var(--vermelho)]"}`} />
      Mais procurado
    </span>
  );
}

function Acoes({ curso, escuro, largura = "" }: { curso: Curso; escuro: boolean; largura?: string }) {
  const { pagina, whatsapp } = acoesDoCurso(curso);
  return (
    <div className={`flex flex-wrap gap-3 ${largura}`}>
      {pagina && (
        <Acao
          href={pagina}
          className={largura ? "w-full justify-between" : ""}
          rotuloAcessivel={`Conhecer o curso: ${curso.titulo}`}
          evento={["getesp_course_cta_click", { curso: curso.id, local: "catalogo", destino: "pagina" }]}
        >
          Conhecer o curso
        </Acao>
      )}
      {whatsapp && (
        <Acao
          href={whatsapp}
          tipo={pagina ? (escuro ? "branco" : "contorno") : "principal"}
          className={largura ? "w-full justify-between" : ""}
          rotuloAcessivel={`Quero informações sobre o curso: ${curso.titulo}`}
          evento={["getesp_whatsapp_click", { curso: curso.id, local: "catalogo" }]}
        >
          Quero informações sobre o curso
        </Acao>
      )}
    </div>
  );
}

function Fundo({ item, indice, sizes }: { item: CursoNaAgenda; indice: number; sizes: string }) {
  return item.curso.imagem ? <Midia midia={item.curso.imagem} sizes={sizes} /> : <Placa indice={indice} />;
}

// ───────────────────────────── Desktop: explorador editorial ─────────────────────────────

/**
 * Cada curso é uma faixa tipográfica (número, nome, área, indicador). Passar o cursor ou o foco destaca a
 * faixa e apaga as demais; o painel de prévia à direita troca por máscara e mostra resumo e ações.
 * Setas ↑/↓ percorrem a lista; Enter fixa a escolha. Nada depende só do hover.
 */
function Explorador({ itens, ativo, ativar }: { itens: CursoNaAgenda[]; ativo: number; ativar: (i: number, focar?: boolean) => void }) {
  const [sobre, setSobre] = useState<number | null>(null);
  const mostrado = sobre ?? ativo;
  const item = itens[mostrado];
  const teclas = (e: KeyboardEvent, i: number) => {
    const alvo = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: itens.length - 1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    ativar((alvo + itens.length) % itens.length, true);
  };
  // Prévia que acompanha o cursor dentro do painel (parallax leve), só com mouse.
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <div className="grid grid-cols-12 gap-x-8">
      <ol className="ge-exp col-span-7 border-t border-[var(--azul)]" data-sobre={sobre !== null} onPointerLeave={() => setSobre(null)}>
        {itens.map(({ curso }, i) => {
          const on = i === mostrado;
          return (
            <li key={curso.id} className="ge-exp-item border-b border-[var(--linha)]" data-ativo={on}>
              <button
                type="button"
                id={`ge-cd-b-${curso.id}`}
                aria-pressed={i === ativo}
                aria-controls="ge-exp-previa"
                onPointerEnter={(e) => e.pointerType === "mouse" && setSobre(i)}
                onFocus={() => ativar(i)}
                onClick={() => ativar(i)}
                onKeyDown={(e) => teclas(e, i)}
                className="ge-exp-gatilho grid w-full grid-cols-[3.2rem_1fr_auto] items-center gap-x-4 py-6 text-left"
              >
                <span className="ge-num text-[13px] font-semibold text-[var(--vermelho)]">{nn(i)}</span>
                <span>
                  <span className="ge-exp-nome ge-t block text-[clamp(1.9rem,1rem+1.9vw,3.1rem)] !leading-[1] text-[var(--tinta)]">{curso.titulo}</span>
                  <span className="mt-2 flex items-center gap-4 text-[13px] font-medium text-[var(--tinta-suave)]">
                    {categoria(curso)}
                    {curso.destaque && <Destaque escuro={false} />}
                  </span>
                </span>
                <span aria-hidden="true" className="ge-exp-seta grid size-12 place-items-center rounded-full text-[var(--azul)]">
                  <Seta />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="col-span-5">
        <div className="sticky top-[10vh]">
          <div
            id="ge-exp-previa"
            role="region"
            aria-live="polite"
            aria-label={`Prévia: ${item.curso.titulo}`}
            onPointerMove={mover}
            className="ge-exp-previa relative overflow-hidden bg-[var(--azul)] text-white"
          >
            <div key={item.curso.id} className="ge-exp-quadro relative aspect-[16/10] overflow-hidden">
              <div className="ge-painel-paralaxe absolute inset-0">
                <Fundo item={item} indice={CATALOGO.indexOf(item.curso.id)} sizes="(min-width: 1024px) 40vw, 0px" />
              </div>
              <span aria-hidden="true" className="ge-t ge-num absolute bottom-3 left-7 text-[clamp(4rem,3rem+3vw,7rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)]">
                {nn(mostrado)}
              </span>
            </div>
            <div key={`t-${item.curso.id}`} className="ge-exp-texto p-8">
              <p className="ge-rotulo !text-[11px] text-white/60">{categoria(item.curso)}</p>
              <h3 className="ge-t mt-3 text-[clamp(1.5rem,1.1rem+1vw,2.1rem)] !leading-[1.05]">{item.curso.titulo}</h3>
              <p className="mt-4 text-[15.5px] leading-relaxed text-white/80">{item.curso.resumo}</p>
              <div className="mt-7">
                <Acoes curso={item.curso} escuro />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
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
                  {curso.destaque && (
                    <span className="mt-2 block">
                      <Destaque escuro={false} />
                    </span>
                  )}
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
                  <Acoes curso={curso} escuro={false} largura="mt-7 flex-col" />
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
  // Ordem do catálogo: os mais procurados (diagnóstico 4.2) primeiro, depois a ordem do catálogo.
  const todos = useMemo<CursoNaAgenda[]>(
    () =>
      [...CURSOS_PUBLICADOS]
        .sort((a, b) => Number(Boolean(b.destaque)) - Number(Boolean(a.destaque)))
        .map((curso) => ({ curso, turmas: classificacao.proximas.filter((t) => t.courseId === curso.id) })),
    [classificacao],
  );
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
    rastrear("getesp_course_open", { curso: itens[i].curso.id, local: "catalogo" });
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

  const comTurmas = classificacao.proximas.length;

  return (
    <section id="cursos" aria-labelledby="cursos-t" className={`bg-[var(--papel)] ${PX} py-24 sm:py-28 lg:py-32`}>
      <div className={WRAP}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Marcador />
            <h2 id="cursos-t" className="ge-t ge-h2 text-[var(--tinta)]">
              O próximo passo da sua carreira começa aqui.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="ge-corpo text-[var(--tinta-suave)]">Descubra qual capacitação combina com o seu momento profissional e conheça cada curso em detalhe.</p>
            {comTurmas > 0 && (
              <a
                href="#agenda"
                onClick={(e) => {
                  e.preventDefault();
                  irPara("agenda");
                }}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold text-[var(--vermelho)] underline-offset-4 hover:underline"
              >
                Ver próximas turmas <Seta />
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

        <Revela atraso={0.1} className="mt-10 hidden lg:block">
          <Explorador itens={itens} ativo={ativo} ativar={ativar} />
        </Revela>

        <div className="mt-10 lg:hidden">
          <Vertical itens={itens} aberto={aberto} abrir={abrir} />
        </div>
      </div>
    </section>
  );
}
