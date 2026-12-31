"use client";

import { useMemo, useState } from "react";
import { CATEGORIAS, CURSOS_PUBLICADOS, ROTA, paginaPronta, type CategoriaId } from "./dados";
import { MENSAGEM_CORPORATIVA, cidadesDaAgenda, linkWhatsapp, periodo, type Classificacao } from "./cronograma";
import { OBJETIVOS, mensagemDescoberta, recomendar, relacionados, type Criterios, type Objetivo, type Resultado } from "./descoberta";
import { Acao, Marcador, PX, Revela, Seta, WRAP, irPara, rastrear } from "./primitivos";

const AREAS = CATEGORIAS.filter((a) => CURSOS_PUBLICADOS.some((c) => c.categoria === a.id));

function Opcao({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className="ge-desc-opcao">
      <span>{children}</span>
      <span aria-hidden="true" className="ge-desc-marca" />
    </button>
  );
}

function Cartao({ r, objetivo, cidade, i }: { r: Resultado; objetivo: Objetivo | null; cidade: string | null; i: number }) {
  const pagina = paginaPronta(r.curso) ? `${ROTA}/cursos/${r.curso.id}` : null;
  const wa = linkWhatsapp(mensagemDescoberta(objetivo, r.curso, cidade ?? r.turmas[0]?.city ?? null));
  return (
    <li className="ge-desc-resultado grid gap-5 border-b border-white/15 py-7 lg:grid-cols-12 lg:gap-8" style={{ ["--k" as string]: i } as React.CSSProperties}>
      <div className="lg:col-span-5">
        <h4 className="ge-t text-[clamp(1.5rem,1.2rem+0.9vw,2.1rem)] !leading-[1.05]">{r.curso.titulo}</h4>
        <ul className="mt-3 space-y-1.5 text-[14.5px] text-white/70">
          {r.motivos.map((m) => (
            <li key={m} className="flex gap-2.5">
              <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-full bg-[var(--ouro)]" />
              {m}
            </li>
          ))}
        </ul>
      </div>
      <div className="text-[14.5px] text-white/80 lg:col-span-3">
        <p className="ge-rotulo !text-[11px] text-white/50">Próximas turmas</p>
        {r.turmas.length ? (
          <ul className="mt-2 space-y-1">
            {r.turmas.slice(0, 2).map((t) => (
              <li key={t.id}>
                {periodo(t)} · {t.city}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2">Datas sob consulta.</p>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-3 lg:col-span-4 lg:justify-end">
        {pagina ? (
          <Acao href={pagina} evento={["getesp_course_cta_click", { curso: r.curso.id, local: "descoberta", destino: "pagina" }]}>
            Ver detalhes
          </Acao>
        ) : (
          wa && (
            <Acao href={wa} evento={["getesp_whatsapp_click", { curso: r.curso.id, local: "descoberta" }]}>
              Quero informações
            </Acao>
          )
        )}
        {pagina && wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => rastrear("getesp_whatsapp_click", { curso: r.curso.id, local: "descoberta" })} className="ge-link inline-flex min-h-[52px] items-center gap-2 text-[15px] font-semibold text-white">
            WhatsApp <Seta />
          </a>
        )}
      </div>
    </li>
  );
}

/**
 * "Encontre sua próxima capacitação": módulo opcional de navegação guiada (2 etapas).
 * Regras transparentes em `descoberta.ts`; o catálogo e a agenda continuam acessíveis sem passar por aqui.
 */
export function Descobridor({ classificacao }: { classificacao: Classificacao }) {
  const proximas = classificacao.proximas;
  const cidades = useMemo(() => cidadesDaAgenda(proximas), [proximas]);
  const [objetivo, setObjetivo] = useState<Objetivo | null>(null);
  const [crit, setCrit] = useState<Criterios>({ cidade: null, area: null, comTurma: false });
  const etapa = objetivo === null ? 1 : 2;
  const resultados = useMemo(() => recomendar(crit, proximas), [crit, proximas]);
  const alternativos = useMemo(() => (resultados.length ? [] : relacionados(crit, proximas)), [resultados, crit, proximas]);

  const escolher = (o: Objetivo) => {
    setObjetivo(o);
    rastrear("getesp_finder_step", { etapa: "objetivo", valor: o });
  };
  const mudar = (c: Partial<Criterios>) => {
    setCrit((x) => ({ ...x, ...c }));
    const [k, v] = Object.entries(c)[0];
    rastrear("getesp_finder_step", { etapa: k, valor: String(v ?? "todos") });
  };
  const recomecar = () => {
    setObjetivo(null);
    setCrit({ cidade: null, area: null, comTurma: false });
  };
  const chave = `${crit.cidade}|${crit.area}|${crit.comTurma}`;
  const corporativo = linkWhatsapp(MENSAGEM_CORPORATIVA);
  const geral = linkWhatsapp(mensagemDescoberta(objetivo, null, crit.cidade));

  return (
    <section id="encontre" aria-labelledby="encontre-t" className={`ge-desc relative overflow-hidden bg-[var(--azul-2)] text-white ${PX} py-24 sm:py-28 lg:py-32`}>
      <div className={`${WRAP} relative`}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Marcador branco />
            <p className="ge-rotulo mb-5 text-white/60">Não sabe por onde começar?</p>
            <h2 id="encontre-t" className="ge-t ge-h2">
              Encontre sua próxima capacitação.
            </h2>
          </div>
          <p className="ge-corpo text-white/70 lg:col-span-4 lg:col-start-9">
            Duas perguntas rápidas. As sugestões seguem a área, a cidade e as datas das turmas. Não é uma avaliação de perfil.
          </p>
        </Revela>

        <div className="mt-12 flex items-center gap-4 text-[13px] font-semibold lg:mt-16" aria-hidden="true">
          <span className={`ge-num ${etapa === 1 ? "text-[var(--ouro)]" : "text-white/50"}`}>01 Objetivo</span>
          <span className="h-px w-12 bg-white/25">
            <span className="block h-px bg-[var(--ouro)] transition-[width] duration-700" style={{ width: etapa === 2 ? "100%" : "0%" }} />
          </span>
          <span className={`ge-num ${etapa === 2 ? "text-[var(--ouro)]" : "text-white/50"}`}>02 Preferências</span>
        </div>

        {etapa === 1 ? (
          <fieldset key="e1" className="ge-desc-etapa mt-8">
            <legend className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)]">O que você procura?</legend>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {OBJETIVOS.map((o) => (
                <Opcao key={o.id} ativo={false} onClick={() => escolher(o.id)}>
                  {o.rotulo}
                </Opcao>
              ))}
            </div>
          </fieldset>
        ) : objetivo === "equipe" ? (
          <div key="eq" className="ge-desc-etapa mt-8 grid gap-6 border-t border-white/15 pt-8 lg:grid-cols-12">
            <p className="ge-t text-[clamp(1.4rem,1.1rem+1vw,2rem)] !leading-[1.15] lg:col-span-7">
              Para equipes, a GETESP desenvolve capacitações personalizadas, planejadas a partir das necessidades da instituição.
            </p>
            <div className="flex flex-wrap items-start gap-3 lg:col-span-5 lg:justify-end">
              {corporativo && (
                <Acao href={corporativo} evento={["getesp_corporate_inquiry_click", { local: "descoberta" }]}>
                  Solicitar uma proposta
                </Acao>
              )}
              <button type="button" onClick={() => irPara("instituicoes")} className="ge-link inline-flex min-h-[52px] items-center gap-2 text-[15px] font-semibold">
                Ver como funciona <Seta direcao="baixo" />
              </button>
            </div>
            <button type="button" onClick={recomecar} className="ge-link justify-self-start text-[14px] text-white/70 lg:col-span-12">
              ← Recomeçar
            </button>
          </div>
        ) : (
          <div key="e2" className="ge-desc-etapa mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="text-[15px] text-white/70">
                Objetivo: <span className="font-semibold text-white">{OBJETIVOS.find((o) => o.id === objetivo)?.rotulo}</span>
              </p>
              <button type="button" onClick={recomecar} className="ge-link text-[14px] text-white/70 hover:text-white">
                ← Recomeçar
              </button>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              <fieldset className="lg:col-span-5">
                <legend className="ge-rotulo !text-[11px] text-white/55">Cidade</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Opcao ativo={crit.cidade === null} onClick={() => mudar({ cidade: null })}>
                    Qualquer cidade
                  </Opcao>
                  {cidades.map((c) => (
                    <Opcao key={c} ativo={crit.cidade === c} onClick={() => mudar({ cidade: c })}>
                      {c}
                    </Opcao>
                  ))}
                </div>
              </fieldset>
              <fieldset className="lg:col-span-4">
                <legend className="ge-rotulo !text-[11px] text-white/55">Área de interesse</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Opcao ativo={crit.area === null} onClick={() => mudar({ area: null })}>
                    Todas
                  </Opcao>
                  {AREAS.map((a) => (
                    <Opcao key={a.id} ativo={crit.area === a.id} onClick={() => mudar({ area: a.id as CategoriaId })}>
                      {a.nome}
                    </Opcao>
                  ))}
                </div>
              </fieldset>
              <fieldset className="lg:col-span-3">
                <legend className="ge-rotulo !text-[11px] text-white/55">Disponibilidade</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Opcao ativo={crit.comTurma} onClick={() => mudar({ comTurma: !crit.comTurma })}>
                    Só com turma programada
                  </Opcao>
                </div>
              </fieldset>
            </div>

            <p aria-live="polite" className="mt-10 text-[14px] font-medium text-white/65">
              {resultados.length === 0 ? "Nenhum curso com essa combinação" : resultados.length === 1 ? "1 curso compatível" : `${resultados.length} cursos compatíveis`}
            </p>

            {resultados.length > 0 ? (
              <ol key={chave} className="mt-3 border-t border-white/30">
                {resultados.map((r, i) => (
                  <Cartao key={r.curso.id} r={r} objetivo={objetivo} cidade={crit.cidade} i={i} />
                ))}
              </ol>
            ) : (
              <div key={chave} className="mt-3 border-t border-white/30 pt-8">
                <p className="ge-t text-[clamp(1.3rem,1.1rem+0.8vw,1.8rem)] !leading-[1.15]">
                  {crit.cidade ? `Ainda não há turma programada em ${crit.cidade} com esses critérios.` : "Ainda não há turma programada com esses critérios."}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {geral && (
                    <Acao href={geral} evento={["getesp_whatsapp_click", { local: "descoberta-vazia" }]}>
                      {crit.cidade ? `Perguntar por turmas em ${crit.cidade}` : "Falar com a equipe"}
                    </Acao>
                  )}
                </div>
                {alternativos.length > 0 && (
                  <>
                    <p className="ge-rotulo mt-12 !text-[11px] text-white/55">Opções relacionadas</p>
                    <ol className="mt-3 border-t border-white/30">
                      {alternativos.map((r, i) => (
                        <Cartao key={r.curso.id} r={r} objetivo={objetivo} cidade={null} i={i} />
                      ))}
                    </ol>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
