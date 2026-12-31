"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIAS, CURSOS_PUBLICADOS, ROTA, TURMAS, paginaPronta } from "./dados";
import { classificar, dataLinha, diaSP, linkWhatsapp, mensagemCurso } from "./cronograma";
import { Faq } from "./faq";
import { Rodape } from "./fechamento";
import { useMagnetismo } from "./movimento";
import { Linhas, Marca, PX, Revela, Seta, WRAP, rastrear, useRevelar } from "./primitivos";
import "./getesp.css";

/**
 * `/site/getesp/cursos`: o catálogo completo, fora da home. Lista editorial por área: nome do curso,
 * próxima turma (quando houver) e uma seta. Com página publicada, o nome leva à página; sem página,
 * a seta abre o WhatsApp com o nome do curso. Perguntas frequentes no fim.
 */
export function Catalogo({ hojeServidor, classeFonte }: { hojeServidor: string; classeFonte: string }) {
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);
  const classificacao = useMemo(() => classificar(TURMAS, hoje), [hoje]);
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);
  useMagnetismo(raiz);
  const anoRef = classificacao.proximas[0]?.startDate?.slice(0, 4) ?? "";
  const areas = CATEGORIAS.map((a) => ({ ...a, cursos: CURSOS_PUBLICADOS.filter((c) => c.categoria === a.id) })).filter((a) => a.cursos.length);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={raiz} className={`ge overflow-x-clip bg-white ${classeFonte}`}>
        <a href="#conteudo" className="ge-pular">
          Pular para o conteúdo
        </a>
        <header className={`bg-[var(--azul-3)] text-white ${PX} pb-20 pt-8 lg:pb-28 lg:pt-12`}>
          <div className={WRAP}>
            <a href={ROTA} aria-label="Voltar ao início do site da GETESP" className="inline-block">
              <Marca tamanho="pequena" />
            </a>
            <h1 className="ge-t mt-24 text-[clamp(3rem,1.4rem+6vw,7rem)] !leading-[0.9] lg:mt-32">
              <span className="ge-entra-linha">
                <span>Cursos.</span>
              </span>
            </h1>
            <p className="ge-entra mt-6 max-w-[44ch] text-[clamp(1.05rem,0.95rem+0.4vw,1.3rem)] text-white/75" style={{ ["--i" as string]: 3 } as React.CSSProperties}>
              Capacitações presenciais em saúde, com prática orientada.
            </p>
          </div>
        </header>

        <main id="conteudo" tabIndex={-1} className={`outline-none ${PX} py-20 lg:py-28`}>
          <div className={`${WRAP} grid gap-20`}>
            {areas.map((a) => (
              <section key={a.id} aria-labelledby={`area-${a.id}`} className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
                <Revela as="header" className="lg:col-span-4">
                  <h2 id={`area-${a.id}`} className="ge-rotulo text-[var(--tinta-suave)]">
                    {a.nome}
                  </h2>
                </Revela>
                <ul className="border-t border-[var(--tinta)] lg:col-span-8">
                  {a.cursos.map((c) => {
                    const t = classificacao.proximas.find((x) => x.courseId === c.id);
                    const pagina = paginaPronta(c) ? `${ROTA}/cursos/${c.id}` : null;
                    const wa = linkWhatsapp(mensagemCurso(c.titulo));
                    const destino = pagina ?? wa;
                    return (
                      <li key={c.id} className="ge-tl border-b border-[var(--linha)]">
                        <a
                          href={destino ?? undefined}
                          {...(!pagina ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          onClick={() => rastrear(pagina ? "getesp_course_cta_click" : "getesp_whatsapp_click", { curso: c.id, local: "catalogo" })}
                          className="flex items-center gap-6 py-6"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="ge-tl-titulo ge-t block text-[clamp(1.35rem,1.05rem+1.1vw,2.25rem)] !leading-[1.05] text-[var(--tinta)]">{c.titulo}</span>
                            <span className="mt-2 block text-[15px] text-[var(--tinta-suave)]">
                              {t ? (
                                <>
                                  Próxima turma: {t.city} · <span className="ge-num">{dataLinha(t, anoRef)}</span>
                                </>
                              ) : (
                                "Datas sob consulta"
                              )}
                            </span>
                          </span>
                          <span className="ge-tl-cta" aria-hidden="true">
                            <span className="hidden sm:inline">{pagina ? "Conhecer" : "Consultar"}</span>
                            <Seta />
                          </span>
                          <span className="sr-only">{pagina ? "Ver página do curso" : "Consultar pelo WhatsApp (abre em nova aba)"}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </main>

        <Faq classificacao={classificacao} />

        <section className={`bg-[var(--azul-3)] text-white ${PX} py-20 lg:py-28`}>
          <div className={`${WRAP} flex flex-wrap items-end justify-between gap-8`}>
            <Linhas className="ge-t text-[clamp(2rem,1.2rem+3vw,4rem)] !leading-[0.95]" linhas={["Veja as próximas turmas."]} />
            <a href={`${ROTA}#turmas`} data-magnetico="0.2" className="ge-acao" data-tipo="principal">
              <span>Ir para a agenda</span>
              <Seta />
            </a>
          </div>
        </section>

        <Rodape
          nav={[
            { href: ROTA, rotulo: "Início" },
            { href: `${ROTA}#turmas`, rotulo: "Próximas turmas" },
            { href: `${ROTA}#instituicoes`, rotulo: "Para instituições" },
            { href: `${ROTA}#contato`, rotulo: "Contato" },
          ]}
          ano={hoje.slice(0, 4)}
        />
      </div>
    </MotionConfig>
  );
}
