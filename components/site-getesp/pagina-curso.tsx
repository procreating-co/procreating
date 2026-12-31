"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATEGORIAS, CURSOS, EQUIPE, INSTITUICAO, ROTA, TURMAS, equipePublicada, paginaPronta, type Curso, type DetalhesCurso } from "./dados";
import { acaoDaTurma, classificar, diaSP, linkWhatsapp, mensagemCurso, periodo, quandoFrase } from "./cronograma";
import { CtaMovel, type AcaoMovel } from "./cta-movel";
import { TituloCinetico, useMagnetismo } from "./movimento";
import { Rodape } from "./fechamento";
import { Acao, Marca, Marcador, Midia, PX, Placa, Revela, Seta, WRAP, rastrear, useRevelar } from "./primitivos";
import "./getesp.css";

/** Diferenciação por área: o acento muda, a identidade não. */
const ACENTO: Record<string, string> = {
  "urgencia-emergencia": "#ff5a4f",
  "procedimentos-pratica-clinica": "#f0a900",
  "primeiros-socorros": "#9fc3ff",
};

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/** Bloco numerado da página. Título à esquerda, conteúdo à direita (empilha no celular). */
function Bloco({ id, n, titulo, children, fundo = "bg-white" }: { id?: string; n: string; titulo: string; children: ReactNode; fundo?: string }) {
  const tid = `${id ?? `bloco-${n}`}-t`;
  return (
    <section id={id} aria-labelledby={tid} className={`${fundo} ${PX} py-16 sm:py-20 lg:py-24`}>
      <div className={`${WRAP} grid gap-8 lg:grid-cols-12 lg:gap-x-8`}>
        <Revela as="header" className="lg:col-span-4">
          <p aria-hidden="true" className="ge-num text-[13px] font-semibold text-[var(--vermelho)]">
            {n}
          </p>
          <h2 id={tid} className="ge-t mt-3 text-[clamp(1.7rem,1.3rem+1.4vw,2.6rem)] !leading-[1.02] text-[var(--tinta)]">
            {titulo}
          </h2>
        </Revela>
        <Revela atraso={0.08} className="text-[16.5px] leading-relaxed text-[var(--tinta-suave)] lg:col-span-7 lg:col-start-6">
          {children}
        </Revela>
      </div>
    </section>
  );
}

const Lista = ({ itens }: { itens: string[] }) => (
  <ul className="space-y-3">
    {itens.map((i) => (
      <li key={i} className="flex gap-3 text-[var(--tinta)]">
        <span aria-hidden="true" className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-[var(--vermelho)]" />
        {i}
      </li>
    ))}
  </ul>
);

/**
 * Investimento: componente pronto, mas só mostra valor quando `detalhes.investimento` for aprovado pela
 * GETESP. Até lá, diz como o valor é informado (sem preço inventado).
 */
function Investimento({ d }: { d: DetalhesCurso }) {
  if (!d.investimento) return <>Informado pela equipe no atendimento, junto com as condições de pagamento da turma escolhida.</>;
  return (
    <>
      <span className="ge-t ge-num block text-[1.4rem] text-[var(--tinta)]">{d.investimento.valor}</span>
      {d.investimento.parcelamento && <span className="mt-1 block">{d.investimento.parcelamento}</span>}
    </>
  );
}

/** Perguntas do curso montadas SOMENTE com dados documentados (público, certificação, cidades, atendimento). */
export function perguntasDoCurso(curso: Curso, d: DetalhesCurso, cidades: string[]) {
  const itens: { pergunta: string; resposta: string }[] = [];
  if (d.publico) itens.push({ pergunta: "Quem pode participar?", resposta: d.publico });
  if (d.certificacao)
    itens.push({
      pergunta: "O curso oferece certificado?",
      resposta: `Sim. Ao concluir o curso de ${curso.titulo}, o aluno recebe ${d.certificacao.replace(/\.$/, "")}.`,
    });
  if (cidades.length) itens.push({ pergunta: "Onde acontecem as turmas?", resposta: `As próximas turmas programadas são em ${juntar(cidades)} (RS). O endereço é informado no atendimento.` });
  itens.push({
    pergunta: "Como consultar valores e condições de pagamento?",
    resposta: "Pelo WhatsApp da GETESP. A equipe apresenta conteúdo, local, certificação, valores e condições de pagamento, orienta o pagamento e confirma a inscrição.",
  });
  return [...itens, ...d.perguntas];
}

/**
 * Página individual de curso (`/site/getesp/cursos/[id]`). Só existe quando `paginaPronta(curso)`.
 * Blocos: 01 apresentação · o que você vai aprender · como funciona · professores · registros ·
 * informações importantes · próximas turmas · perguntas · conversão.
 * Bloco sem dado documentado NÃO aparece (nada de "em breve" ou texto de preenchimento); a numeração
 * acompanha só os blocos visíveis.
 */
export function PaginaCurso({ curso, classeFonte, hojeServidor }: { curso: Curso; classeFonte: string; hojeServidor: string }) {
  const d = curso.detalhes!;
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);
  useMagnetismo(raiz);

  // Regenerada de hora em hora; no navegador, o dia (São Paulo) é conferido de novo.
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);
  const turmas = useMemo(() => classificar(TURMAS.filter((t) => t.courseId === curso.id), hoje).proximas, [curso.id, hoje]);
  const cidades = [...new Set(turmas.map((t) => t.city).filter((c): c is string => Boolean(c)))];

  useEffect(() => {
    rastrear("getesp_course_view", { curso: curso.id });
  }, [curso.id]);

  const whatsapp = linkWhatsapp(mensagemCurso(curso.titulo));
  const professores = equipePublicada(EQUIPE.filter((p) => d.professores.includes(p.id)));
  const categoria = CATEGORIAS.find((c) => c.id === curso.categoria)?.nome;
  const foto = curso.imagem ?? d.midias.find((m) => m.tipo === "imagem") ?? null;
  const outros = CURSOS.filter((c) => c.id !== curso.id && paginaPronta(c));
  const perguntas = perguntasDoCurso(curso, d, cidades);
  const aprender = [...d.competencias, ...d.conteudo];

  const info: [string, ReactNode][] = [];
  if (d.formato) info.push(["Formato", d.formato]);
  if (d.cargaHoraria) info.push(["Carga horária", d.cargaHoraria]);
  if (d.requisitos) info.push(["Pré-requisitos", d.requisitos]);
  if (cidades.length) info.push(["Local", `${juntar(cidades)} (RS). Endereço informado no atendimento.`]);
  info.push(["Investimento", <Investimento key="inv" d={d} />]);

  // Numeração só dos blocos visíveis (01 é a apresentação).
  let k = 1;
  const n = () => String(++k).padStart(2, "0");

  const proxima = turmas[0] ? acaoDaTurma(turmas[0], curso) : null;
  const regras = useMemo<Record<string, AcaoMovel | null>>(() => ({ turmas: null, "contato-curso": null }), []);
  const padrao = useMemo<AcaoMovel | null>(
    () =>
      turmas.length
        ? { rotulo: "Ver próximas datas", href: "#turmas", evento: ["getesp_course_cta_click", { curso: curso.id, destino: "turmas" }] }
        : whatsapp
          ? { rotulo: "Quero informações sobre o curso", href: whatsapp, evento: ["getesp_whatsapp_click", { curso: curso.id }] }
          : null,
    [turmas.length, whatsapp, curso.id],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div ref={raiz} className={`ge overflow-x-clip ${classeFonte}`} style={{ ["--acento" as string]: ACENTO[curso.categoria] } as React.CSSProperties}>
        <a href="#conteudo" className="ge-pular">
          Pular para o conteúdo
        </a>

        {/* 01 · Apresentação */}
        <header id="topo" className="relative bg-[var(--azul)] text-white">
          <div className="grid lg:min-h-[88svh] lg:grid-cols-12">
            <div className={`${PX} flex flex-col pb-16 pt-8 lg:col-span-7 lg:pb-20 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pr-12 lg:pt-12`}>
              <a href={ROTA} aria-label={`Voltar ao site da ${INSTITUICAO.sigla}`} className="self-start">
                <Marca tamanho="pequena" />
              </a>
              <nav aria-label="Você está em" className="mt-16 text-[13.5px] text-white/60 lg:mt-auto lg:pt-16">
                <a href={`${ROTA}/cursos`} className="ge-link hover:text-white">
                  Cursos
                </a>
                <span aria-hidden="true" className="mx-2">
                  /
                </span>
                <span aria-current="page" className="text-white/85">
                  {curso.curto}
                </span>
              </nav>
              <p className="ge-rotulo mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-white/70">
                {categoria}
                {curso.destaque && (
                  <span className="inline-flex items-center gap-2 text-[var(--ouro)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--ouro)]" />
                    Mais procurado
                  </span>
                )}
              </p>
              <TituloCinetico className="ge-t mt-5 max-w-[14ch] text-[clamp(2.5rem,1.4rem+4.4vw,5.4rem)] !leading-[0.95]" linhas={[curso.titulo]} atraso={0.15} />
              {d.apresentacao && <p className="ge-corpo mt-7 max-w-[52ch] text-white/85">{d.apresentacao}</p>}
              {d.publico && (
                <p className="mt-6 max-w-[56ch] border-l-2 border-[var(--acento)] pl-4 text-[15px] leading-relaxed text-white/75">
                  <span className="font-semibold text-white">Para quem é:</span> {d.publico}
                </p>
              )}
              {turmas[0] && (
                <p className="ge-entra mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-white/15 pt-5 text-[15px]" style={{ ["--i" as string]: 4 } as React.CSSProperties}>
                  <span className="ge-rotulo !text-[11px] text-[var(--acento)]">Próxima turma</span>
                  <span className="font-semibold text-white">{periodo(turmas[0])}</span>
                  <span className="text-white/65">· {turmas[0].city} / {turmas[0].state}</span>
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                {turmas.length > 0 && (
                  <Acao href="#turmas" seta="baixo" evento={["getesp_course_cta_click", { curso: curso.id, local: "hero", destino: "turmas" }]}>
                    Ver próximas datas
                  </Acao>
                )}
                {whatsapp && (
                  <Acao href={whatsapp} tipo={turmas.length ? "contorno" : "principal"} evento={["getesp_whatsapp_click", { curso: curso.id, local: "curso-hero" }]}>
                    Quero informações sobre o curso
                  </Acao>
                )}
              </div>
            </div>
            <div className={`relative min-h-[260px] overflow-hidden sm:min-h-[380px] lg:col-span-5 lg:min-h-0 ${foto ? "" : "hidden lg:block"}`}>
              {foto ? <Midia midia={foto} sizes="(min-width: 1024px) 42vw, 100vw" prioridade /> : <Placa indice={CURSOS.findIndex((c) => c.id === curso.id)} />}
            </div>
          </div>
        </header>

        <main id="conteudo" tabIndex={-1} className="outline-none">
          {aprender.length > 0 && (
            <Bloco n={n()} titulo="O que você vai aprender">
              <Lista itens={aprender} />
            </Bloco>
          )}

          {(d.metodologia || d.formato) && (
            <Bloco n={n()} titulo="Como funciona" fundo="bg-[var(--papel)]">
              {d.metodologia && <p className="text-[clamp(1.1rem,1rem+0.4vw,1.35rem)] !leading-[1.5] text-[var(--tinta)]">{d.metodologia}</p>}
              {d.formato && <p className="mt-5">{d.formato}</p>}
            </Bloco>
          )}

          {d.certificacao && (
            <section aria-labelledby="cert-t" className={`bg-[var(--azul)] text-white ${PX} py-16 sm:py-20 lg:py-24`}>
              <div className={`${WRAP} grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8`}>
                <Revela as="header" className="lg:col-span-4">
                  <p aria-hidden="true" className="ge-num text-[13px] font-semibold text-[var(--acento)]">
                    {n()}
                  </p>
                  <h2 id="cert-t" className="ge-t mt-3 text-[clamp(1.7rem,1.3rem+1.4vw,2.6rem)] !leading-[1.02]">
                    Certificação
                  </h2>
                </Revela>
                <Revela atraso={0.08} className="lg:col-span-7 lg:col-start-6">
                  <p className="ge-rotulo !text-[11px] text-white/55">Ao concluir, o aluno recebe</p>
                  <p className="ge-t mt-4 text-[clamp(2rem,1.3rem+2.6vw,3.8rem)] !leading-[0.98]">{d.certificacao}</p>
                </Revela>
              </div>
            </section>
          )}

          {professores.length > 0 && (
            <Bloco n={n()} titulo="Professores">
              <Lista itens={professores.map((p) => `${p.nome}${p.cargo ? `, ${p.cargo}` : ""}`)} />
            </Bloco>
          )}

          {d.midias.length > 0 && (
            <Bloco n={n()} titulo="Registros do curso">
              <ul className="grid gap-5 sm:grid-cols-2">
                {d.midias.map((m) => (
                  <li key={m.src} className="ge-foto relative aspect-[4/3] overflow-hidden bg-[var(--azul-2)]">
                    <div className="ge-foto-interno absolute inset-0">
                      <Midia midia={m} sizes="(min-width: 640px) 40vw, 100vw" />
                    </div>
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          <Bloco n={n()} titulo="Informações importantes">
            <dl className="border-t border-[var(--azul)]">
              {info.map(([dt, dd]) => (
                <div key={dt} className="grid gap-1.5 border-b border-[var(--linha)] py-5 sm:grid-cols-[170px_1fr] sm:gap-6">
                  <dt className="ge-rotulo pt-1 !text-[11px] text-[var(--tinta-suave)]">{dt}</dt>
                  <dd className="text-[var(--tinta)]">{dd}</dd>
                </div>
              ))}
            </dl>
          </Bloco>

          <Bloco id="turmas" n={n()} titulo="Próximas turmas" fundo="bg-[var(--papel)]">
            {turmas.length > 0 ? (
              <ol className="border-t border-[var(--azul)]">
                {turmas.map((t) => {
                  const a = acaoDaTurma(t, curso);
                  return (
                    <li key={t.id} className="grid gap-4 border-b border-[var(--linha)] py-6 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div>
                        <p className="ge-t text-[clamp(1.2rem,1.05rem+0.5vw,1.5rem)] !leading-[1.15] text-[var(--tinta)]">{periodo(t)}</p>
                        <p className="mt-1.5 flex items-center gap-2.5 text-[15px] font-medium text-[var(--tinta)]">
                          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--ouro)]" />
                          {t.city}
                          {t.state && <span className="text-[var(--tinta-suave)]">/ {t.state}</span>}
                        </p>
                      </div>
                      {a && (
                        <a
                          href={a.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${a.rotulo}: ${curso.titulo} em ${t.city}, ${quandoFrase(t) ?? ""}`}
                          onClick={() => {
                            rastrear("getesp_class_inquiry_click", { turma: t.id, curso: curso.id, cidade: t.city ?? "", origem: "pagina-curso" });
                            rastrear("getesp_whatsapp_click", { local: "pagina-curso-turma", curso: curso.id });
                          }}
                          className="ge-ag-cta"
                        >
                          <span>{a.rotulo}</span>
                          <Seta />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-[var(--tinta)]">As próximas datas deste curso estão sendo definidas. Consulte a equipe para saber quando abre a próxima turma.</p>
            )}
            <p className="mt-6 text-[14px]">
              Todas as cidades e cursos estão na{" "}
              <a href={`${ROTA}#turmas`} className="font-semibold text-[var(--azul)] underline underline-offset-4">
                agenda da GETESP
              </a>
              .
            </p>
          </Bloco>

          <Bloco n={n()} titulo="Perguntas frequentes">
            <ul className="border-t border-[var(--azul)]">
              {perguntas.map((p) => (
                <li key={p.pergunta} className="border-b border-[var(--linha)]">
                  <details className="ge-det">
                    <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-4 font-semibold text-[var(--tinta)]">
                      {p.pergunta}
                      <span aria-hidden="true" className="ge-faq-icone grid size-9 shrink-0 place-items-center rounded-full text-[var(--azul)]">
                        <svg width="13" height="13" viewBox="0 0 14 14">
                          <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      </span>
                    </summary>
                    <p className="pb-6 pr-12">{p.resposta}</p>
                  </details>
                </li>
              ))}
            </ul>
          </Bloco>

          {/* Conversão */}
          <section id="contato-curso" aria-labelledby="contato-curso-t" className={`bg-[var(--azul-3)] text-white ${PX} py-20 sm:py-24 lg:py-32`}>
            <div className={`${WRAP} grid gap-10 lg:grid-cols-12 lg:items-end`}>
              <Revela className="lg:col-span-7">
                <Marcador branco />
                <h2 id="contato-curso-t" className="ge-t text-[clamp(2.1rem,1.3rem+3vw,4.2rem)] !leading-[0.98]">
                  Dê o próximo passo com {curso.curto}.
                </h2>
                <p className="ge-corpo mt-6 max-w-[46ch] text-white/75">Fale com a equipe da GETESP: a mensagem já vai com o nome do curso{proxima ? ", a cidade e a data" : ""}.</p>
              </Revela>
              <Revela atraso={0.1} className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                {proxima && (
                  <Acao href={proxima.href} evento={["getesp_class_inquiry_click", { curso: curso.id, turma: turmas[0].id, origem: "pagina-curso-fim" }]}>
                    {`Consultar a turma de ${turmas[0].city}`}
                  </Acao>
                )}
                {whatsapp && (
                  <Acao href={whatsapp} tipo={proxima ? "branco" : "principal"} evento={["getesp_whatsapp_click", { curso: curso.id, local: "pagina-curso-fim" }]}>
                    Quero informações sobre o curso
                  </Acao>
                )}
              </Revela>
            </div>
            {outros.length > 0 && (
              <div className={`${WRAP} mt-16 border-t border-white/15 pt-8`}>
                <p className="ge-rotulo text-white/55">Conheça também</p>
                <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                  {outros.map((c) => (
                    <li key={c.id}>
                      <a href={`${ROTA}/cursos/${c.id}`} className="ge-link inline-flex min-h-11 items-center gap-2 text-[17px] font-semibold text-white">
                        {c.titulo} <Seta />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </main>

        <Rodape
          nav={[
            { href: `${ROTA}#turmas`, rotulo: "Próximas turmas" },
            { href: `${ROTA}/cursos`, rotulo: "Todos os cursos" },
            { href: `${ROTA}#instituicoes`, rotulo: "Para empresas" },
            { href: `${ROTA}/cursos#perguntas`, rotulo: "Perguntas frequentes" },
          ]}
          ano={hoje.slice(0, 4)}
        />
        <CtaMovel inicio="topo" padrao={padrao} regras={regras} />
      </div>
    </MotionConfig>
  );
}
