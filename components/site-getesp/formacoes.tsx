"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIAS, CURSOS, TURMAS, type Categoria, type Curso } from "./dados";
import { acaoDaTurma, classificar, periodo, proximaDoCurso } from "./cronograma";
import { EVENTO_FOCAR } from "./agenda";
import { Capitulo, EASE, Linhas, PX, Placa, Reveal, Seta, WRAP, definirConsulta, irPara } from "./primitivos";

/**
 * 04 · Cursos e áreas de formação: os CURSOS permanentes (o cronograma mostra TURMAS).
 * Duas grandes áreas; em cada uma, menu vertical de cursos e uma prévia que troca por máscara (M02).
 * No mobile, a prévia abre logo abaixo do curso tocado (acordeão).
 */
export function Formacoes({ hoje, numero }: { hoje: string; numero: string }) {
  const { proximas } = useMemo(() => classificar(TURMAS, hoje), [hoje]);
  return (
    <section id="cursos" aria-labelledby="formacoes-t" className={`ge-claro relative bg-[var(--papel)] text-[var(--azul)] ${PX} pb-24 pt-24 lg:pb-36 lg:pt-32`}>
      <div className={WRAP}>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <Capitulo n={numero} claro>
                Formações
              </Capitulo>
            </Reveal>
            <Linhas id="formacoes-t" className="ge-display ge-h2 mt-8" linhas={["Encontre sua área", "de capacitação."]} />
          </div>
          <Reveal delay={0.1} className="lg:col-span-4">
            <p className="text-[17px] leading-relaxed text-[var(--tinta-suave)]">Duas áreas de formação. Selecione um curso para ver a prévia e consultar as próximas turmas.</p>
          </Reveal>
        </div>

        <div className="mt-16 space-y-6 lg:mt-24 lg:space-y-8">
          {CATEGORIAS.map((cat, i) => (
            <Area key={cat.id} categoria={cat} ordem={i} cursos={CURSOS.filter((c) => c.categoria === cat.id)} proximas={proximas} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Area({ categoria, ordem, cursos, proximas }: { categoria: Categoria; ordem: number; cursos: Curso[]; proximas: ReturnType<typeof classificar>["proximas"] }) {
  const [sel, setSel] = useState(cursos[0]?.id);
  const atual = cursos.find((c) => c.id === sel) ?? cursos[0];
  const escura = ordem === 0;

  return (
    <Reveal>
      <article
        aria-labelledby={`area-${categoria.id}`}
        className={`grid overflow-hidden rounded-[28px] lg:min-h-[560px] lg:grid-cols-12 ${escura ? "bg-[var(--azul)] text-white" : "bg-white text-[var(--azul)] ring-1 ring-[var(--azul)]/10"}`}
      >
        <div className="flex flex-col p-6 sm:p-10 lg:col-span-5 lg:p-12">
          <p className={`ge-rotulo ${escura ? "text-[var(--ouro)]" : "text-[var(--tinta-suave)]"}`}>Área {String(ordem + 1).padStart(2, "0")}</p>
          <h3 id={`area-${categoria.id}`} className="ge-display mt-4 text-[clamp(2rem,3.6vw,3.2rem)]">
            {categoria.nome}
          </h3>
          <p className={`mt-4 max-w-[40ch] text-[16px] leading-relaxed ${escura ? "text-white/70" : "text-[var(--tinta-suave)]"}`}>{categoria.resumo}</p>

          <ul className="mt-10 lg:mt-auto">
            {cursos.map((c) => {
              const ativo = c.id === atual?.id;
              const indice = CURSOS.indexOf(c);
              return (
                <li key={c.id} className={`border-t ${escura ? "border-white/15" : "border-[var(--azul)]/12"}`}>
                  <button
                    type="button"
                    aria-expanded={ativo}
                    aria-controls={`previa-${categoria.id}`}
                    onClick={() => setSel(c.id)}
                    onMouseEnter={() => setSel(c.id)}
                    className="group flex w-full items-center gap-4 py-5 text-left"
                  >
                    <span className={`ge-mono text-xs ${ativo ? (escura ? "text-[var(--ouro)]" : "text-[var(--vermelho)]") : "opacity-50"}`}>{String(indice + 1).padStart(2, "0")}</span>
                    <span className={`flex-1 text-[clamp(1.3rem,2.2vw,1.75rem)] font-semibold leading-tight tracking-[-0.025em] transition-[opacity,transform] duration-500 ${ativo ? "translate-x-1 opacity-100" : "opacity-55 group-hover:opacity-90"}`}>
                      {c.titulo}
                    </span>
                    <span aria-hidden="true" className={`grid size-8 place-items-center rounded-full border transition-transform duration-500 ${ativo ? "rotate-45" : ""} ${escura ? "border-white/30" : "border-[var(--azul)]/25"}`}>
                      +
                    </span>
                  </button>
                  {/* mobile: acordeão */}
                  <AnimatePresence initial={false}>
                    {ativo && (
                      <motion.div className="overflow-hidden lg:hidden" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                        <div className="pb-6">
                          <Previa curso={c} proximas={proximas} escura={escura} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </div>

        <div id={`previa-${categoria.id}`} className="relative hidden p-4 lg:col-span-7 lg:block lg:pl-0" aria-live="polite">
          {atual && <Previa curso={atual} proximas={proximas} escura={escura} grande />}
        </div>
      </article>
    </Reveal>
  );
}

function Previa({ curso, proximas, escura, grande = false }: { curso: Curso; proximas: ReturnType<typeof classificar>["proximas"]; escura: boolean; grande?: boolean }) {
  const turma = proximaDoCurso(curso.id, proximas);
  const indice = CURSOS.indexOf(curso);
  const quando = turma ? periodo(turma) : null;

  const consultar = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (turma) {
      // Existe turma: leva até ela no cronograma.
      e.preventDefault();
      irPara("cronograma");
      window.dispatchEvent(new CustomEvent(EVENTO_FOCAR, { detail: curso.id }));
      return;
    }
    const acao = acaoDaTurma(null, curso);
    definirConsulta(curso.id);
    if (!acao.externo) {
      e.preventDefault();
      irPara("contato");
    }
  };
  const acao = acaoDaTurma(null, curso);
  const href = turma ? "#cronograma" : acao.href;

  return (
    <div className={`relative overflow-hidden rounded-[22px] ${grande ? "h-full min-h-[520px]" : "aspect-[4/5] sm:aspect-[16/11]"}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={curso.id}
          className="absolute inset-0"
          initial={{ clipPath: "circle(0% at 85% 15%)" }}
          animate={{ clipPath: "circle(150% at 85% 15%)" }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {curso.imagem?.tipo === "imagem" ? (
            <Image src={curso.imagem.src} alt={curso.imagem.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          ) : (
            <Placa curso={curso} indice={indice} tom={escura ? "azul" : "gelo"} />
          )}
          <div className={`absolute inset-0 ${escura || curso.imagem ? "bg-gradient-to-t from-[#040f26]/90 via-[#040f26]/20 to-transparent" : "bg-gradient-to-t from-white/85 via-white/10 to-transparent"}`} />
          <div className={`absolute inset-x-0 bottom-0 p-6 sm:p-8 ${escura || curso.imagem ? "text-white" : "text-[var(--azul)]"}`}>
            <motion.p className="ge-rotulo opacity-75" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 0.75 }} transition={{ delay: 0.2, duration: 0.6, ease: EASE }}>
              {turma ? `Próxima turma · ${quando}` : "Próxima turma sob consulta"}
            </motion.p>
            <motion.p className="ge-display mt-3 text-[clamp(2rem,4vw,3.6rem)]" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12, duration: 0.7, ease: EASE }}>
              {curso.titulo}
            </motion.p>
            <p className="mt-3 max-w-[44ch] text-[16px] opacity-80">{curso.resumo}</p>
            <a
              href={href}
              onClick={consultar}
              {...(!turma && acao.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              data-tipo={escura || curso.imagem ? "branco" : "azul"}
              className="ge-acao ge-acao-p mt-6"
            >
              <span>Consultar próximas turmas</span>
              <Seta />
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
