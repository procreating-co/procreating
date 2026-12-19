"use client";

import { useState } from "react";
import { CATEGORIAS, CURSOS, type Curso, type Turma } from "./dados";
import { acaoDaTurma, dataCurta, local, type Classificacao } from "./cronograma";
import { Acao, Capitulo, Linhas, Midia, PX, Placa, Revela, WRAP } from "./primitivos";

type Situacao = { turma: Turma | null; texto: string; destaque: boolean };

/** Próxima turma de um curso, a partir da classificação única (nada recalculado aqui). */
function situacao(curso: Curso, c: Classificacao): Situacao {
  const conf = c.proximas.find((t) => t.courseId === curso.id);
  if (conf) {
    const onde = local(conf);
    return { turma: conf, texto: `${dataCurta(conf.startDate)}${onde ? ` · ${onde}` : ""}`, destaque: true };
  }
  const plan = c.planejadas.find((t) => t.courseId === curso.id);
  if (plan) return { turma: plan, texto: "Em planejamento", destaque: false };
  return { turma: null, texto: "Data a definir", destaque: false };
}

/**
 * Cursos e turmas (M03): lista por área e um quadro cuja imagem troca por máscara (CSS) ao passar o
 * mouse, focar ou tocar. Cada curso mostra a própria próxima turma, então o catálogo não se repete
 * em outro bloco. No mobile, acordeão com a imagem dentro.
 */
export function Cursos({ classificacao, numero, temCronograma }: { classificacao: Classificacao; numero: string; temCronograma: boolean }) {
  const [sel, setSel] = useState(CURSOS[0].id);
  const [aberto, setAberto] = useState<string | null>(null);
  const atual = CURSOS.find((c) => c.id === sel) ?? CURSOS[0];
  const sAtual = situacao(atual, classificacao);
  const acaoAtual = acaoDaTurma(sAtual.turma, atual);
  const n = classificacao.proximas.length;

  return (
    <section id="cursos" aria-labelledby="cursos-t" className={`ge-claro relative bg-white text-[var(--azul)] ${PX} py-24 lg:py-32`}>
      <div className={WRAP}>
        <div className="grid gap-8 border-b border-[var(--linha)] pb-10 lg:grid-cols-12 lg:items-end lg:pb-14">
          <div className="lg:col-span-7">
            <Capitulo n={numero} claro>
              Cursos
            </Capitulo>
            <Linhas id="cursos-t" className="ge-titulo ge-h2 mt-7" linhas={["Áreas de", <span key="s" className="ge-serif">formação.</span>]} />
          </div>
          <Revela className="lg:col-span-5 lg:justify-self-end" atraso={0.1}>
            <p className="ge-rotulo text-[var(--tinta-suave)]">Próximas turmas</p>
            {n > 0 ? (
              <p className="mt-2 text-[17px]">
                {n === 1 ? "1 turma confirmada." : `${n} turmas confirmadas.`}{" "}
                {temCronograma && (
                  <a href="#turmas" className="ge-link font-semibold">
                    Ver datas
                  </a>
                )}
              </p>
            ) : (
              <p className="mt-2 text-[17px]">Datas em definição.</p>
            )}
          </Revela>
        </div>

        {/* desktop: lista + quadro fixo */}
        <div className="hidden gap-10 pt-12 lg:grid lg:grid-cols-12">
          <div className="lg:col-span-5">
            {CATEGORIAS.map((cat) => (
              <div key={cat.id} className="mb-10 last:mb-0">
                <p className="ge-rotulo mb-2 text-[var(--tinta-suave)]">{cat.nome}</p>
                <ul>
                  {CURSOS.filter((c) => c.categoria === cat.id).map((c) => {
                    const s = situacao(c, classificacao);
                    const ativo = c.id === atual.id;
                    return (
                      <li key={c.id} className="border-b border-[var(--linha)]">
                        <button
                          type="button"
                          aria-pressed={ativo}
                          aria-controls="ge-curso-detalhe"
                          onClick={() => setSel(c.id)}
                          onMouseEnter={() => setSel(c.id)}
                          onFocus={() => setSel(c.id)}
                          className="ge-curso-item group relative flex w-full items-baseline gap-4 py-5 text-left"
                        >
                          <span className="ge-mono w-6 shrink-0 text-xs text-[var(--tinta-suave)]">{String(CURSOS.indexOf(c) + 1).padStart(2, "0")}</span>
                          <span className="ge-curso-nome flex-1 text-[clamp(1.25rem,1.9vw,1.6rem)] font-semibold leading-tight tracking-[-0.02em]">{c.titulo}</span>
                          <span className={`ge-mono shrink-0 text-xs ${s.destaque ? "text-[var(--vermelho)]" : "text-[var(--tinta-suave)]"}`}>{s.destaque ? s.texto.split(" · ")[0] : "—"}</span>
                          <span aria-hidden="true" className="ge-filete absolute inset-x-0 -bottom-px h-[2px] bg-[var(--ouro)]" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="sticky top-28">
              <div className="ge-quadro aspect-[16/11] rounded-[4px]">
                {CURSOS.map((c, i) => (
                  <div key={c.id} className="ge-quadro-camada" data-ativa={c.id === atual.id} aria-hidden={c.id !== atual.id}>
                    {c.imagem ? <Midia midia={c.imagem} sizes="(min-width:1024px) 56vw, 100vw" /> : <Placa curso={c} indice={i} />}
                  </div>
                ))}
                <span className="ge-mono absolute right-5 top-4 z-[3] text-[64px] leading-none tracking-[-0.06em] text-white/20" aria-hidden="true">
                  {String(CURSOS.indexOf(atual) + 1).padStart(2, "0")}
                </span>
              </div>
              <Detalhe id="ge-curso-detalhe" curso={atual} s={sAtual} acao={acaoAtual} />
            </div>
          </div>
        </div>

        {/* mobile e tablet: acordeão */}
        <div className="pt-6 lg:hidden">
          {CATEGORIAS.map((cat) => (
            <div key={cat.id} className="mt-8">
              <p className="ge-rotulo mb-1 text-[var(--tinta-suave)]">{cat.nome}</p>
              <ul>
                {CURSOS.filter((c) => c.categoria === cat.id).map((c) => {
                  const s = situacao(c, classificacao);
                  const ab = aberto === c.id;
                  const acao = acaoDaTurma(s.turma, c);
                  return (
                    <li key={c.id} className="border-b border-[var(--linha)]">
                      <button type="button" aria-expanded={ab} aria-controls={`ge-c-${c.id}`} onClick={() => setAberto(ab ? null : c.id)} className="ge-curso-item relative flex min-h-16 w-full items-center gap-3 py-4 text-left">
                        <span className="ge-curso-nome flex-1 text-[1.2rem] font-semibold leading-tight tracking-[-0.02em]">{c.titulo}</span>
                        <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border border-[var(--linha)] text-lg transition-transform duration-500 ${ab ? "rotate-45" : ""}`}>
                          +
                        </span>
                        <span aria-hidden="true" className="ge-filete absolute inset-x-0 -bottom-px h-[2px] bg-[var(--ouro)]" />
                      </button>
                      <div id={`ge-c-${c.id}`} hidden={!ab} className="pb-7">
                        <div className="ge-quadro relative aspect-[16/11] rounded-[4px]">
                          <div className="ge-quadro-camada" data-ativa="true">
                            {c.imagem ? <Midia midia={c.imagem} sizes="100vw" /> : <Placa curso={c} indice={CURSOS.indexOf(c)} />}
                          </div>
                        </div>
                        <Detalhe curso={c} s={s} acao={acao} compacto />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Detalhe({ id, curso, s, acao, compacto = false }: { id?: string; curso: Curso; s: Situacao; acao: ReturnType<typeof acaoDaTurma>; compacto?: boolean }) {
  const cat = CATEGORIAS.find((c) => c.id === curso.categoria);
  return (
    <div id={id} aria-live={id ? "polite" : undefined} className={`grid gap-6 ${compacto ? "pt-5" : "pt-7 sm:grid-cols-[1fr_auto] sm:items-end"}`}>
      <div>
        {!compacto && <p className="ge-rotulo text-[var(--tinta-suave)]">{cat?.nome}</p>}
        {!compacto && <p className="ge-titulo mt-3 text-[2rem]">{curso.titulo}</p>}
        <p className={`${compacto ? "" : "mt-2"} text-[17px] text-[var(--tinta-suave)]`}>{curso.resumo}</p>
        <p className="mt-4 flex items-center gap-3 text-[15px]">
          <span className="ge-rotulo text-[11px] text-[var(--tinta-suave)]">Próxima turma</span>
          <span className={s.destaque ? "font-semibold text-[var(--vermelho)]" : ""}>{s.texto}</span>
        </p>
      </div>
      {acao && (
        <Acao href={acao.href} rotuloAcessivel={`${acao.rotulo}: ${curso.titulo}`}>
          {acao.rotulo}
        </Acao>
      )}
    </div>
  );
}
