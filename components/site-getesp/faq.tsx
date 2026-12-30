"use client";

import { useState, type ReactNode } from "react";
import { CERTIFICACAO, CURSOS } from "./dados";
import { cidadesDaAgenda, linkWhatsapp, type Classificacao } from "./cronograma";
import { Marcador, PX, Revela, Seta, WRAP, irPara, rastrear } from "./primitivos";

type Pergunta = { id: string; pergunta: string; resposta: ReactNode; whatsapp?: string };

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/**
 * Respostas SOMENTE com o que o Marcelo informou no diagnóstico (2026-12-30) ou com os dados do site.
 * Valores, parcelamento e descontos não foram informados: a resposta encaminha ao atendimento, sem
 * prometer condição comercial.
 */
function perguntas(classificacao: Classificacao): Pergunta[] {
  const cidades = cidadesDaAgenda(classificacao.proximas);
  const entregas = CERTIFICACAO.entregas
    .map((e) => {
      const c = CURSOS.find((x) => x.id === e.cursoId && x.publicado);
      return c ? `${c.curto}: ${e.texto}` : null;
    })
    .filter((x): x is string => Boolean(x));
  return [
    {
      id: "valores",
      pergunta: "Como consultar os valores dos cursos?",
      resposta: "Os valores são informados pela equipe da GETESP no WhatsApp, junto com as informações da turma escolhida: datas, local e certificação.",
      whatsapp: "Olá! Gostaria de saber o valor de um curso da GETESP.",
    },
    {
      id: "parcelamento",
      pergunta: "Posso parcelar minha inscrição?",
      resposta: "As condições de pagamento são apresentadas no atendimento, de acordo com o curso e a turma. Consulte a equipe antes de fazer a inscrição.",
      whatsapp: "Olá! Gostaria de saber as condições de pagamento de um curso da GETESP.",
    },
    {
      id: "estudantes",
      pergunta: "Estudantes podem participar?",
      resposta: "Sim. Estudantes de enfermagem e da área da saúde fazem parte do público das capacitações, ao lado de técnicos, enfermeiros e outros profissionais. Se um curso tiver requisito específico, a equipe informa no atendimento.",
    },
    {
      id: "pratica",
      pergunta: "Os cursos possuem atividades práticas?",
      resposta: "Sim. A metodologia associa o conteúdo teórico à prática, com materiais, equipamentos e simulações realísticas, conforme o que está previsto em cada curso.",
    },
    {
      id: "certificacao",
      pergunta: "Como funciona a certificação?",
      resposta: `Cada curso segue seus próprios critérios e carga horária.${entregas.length ? ` O aluno recebe, ao concluir, ${entregas.join("; ")}.` : ""} Para os demais cursos, confirme as condições no atendimento.`,
    },
    {
      id: "local",
      pergunta: "Onde acontecem as capacitações?",
      resposta: cidades.length
        ? `As turmas com data definida acontecem em ${juntar(cidades)}, no Rio Grande do Sul. O endereço de cada turma é informado pela equipe no atendimento.`
        : "O local de cada turma é informado pela equipe da GETESP no atendimento.",
    },
    {
      id: "turmas",
      pergunta: "Como consultar as próximas turmas?",
      resposta: (
        <>
          Na{" "}
          <a
            href="#agenda"
            onClick={(e) => {
              e.preventDefault();
              irPara("agenda");
            }}
            className="font-semibold text-[var(--azul)] underline underline-offset-4"
          >
            agenda desta página
          </a>
          , organizada por data, cidade e curso. Cada turma tem um botão que abre o WhatsApp com o curso, a cidade e a data já escritos.
        </>
      ),
    },
    {
      id: "empresas",
      pergunta: "A GETESP realiza treinamentos para empresas?",
      resposta: "Sim. Hospitais, clínicas, empresas e instituições públicas e privadas podem contratar treinamentos personalizados, planejados a partir de um diagnóstico das necessidades da equipe e realizados na própria instituição ou em local definido.",
      whatsapp: "Olá! Gostaria de informações sobre treinamentos da GETESP para a minha instituição.",
    },
  ];
}

/** 10 · Perguntas frequentes. Accordion acessível; várias respostas podem ficar abertas. */
export function Faq({ classificacao }: { classificacao: Classificacao }) {
  const lista = perguntas(classificacao);
  const [abertas, setAbertas] = useState<string[]>([]);
  const alternar = (id: string) => {
    setAbertas((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
    if (!abertas.includes(id)) rastrear("getesp_faq", { pergunta: id });
  };

  return (
    <section id="perguntas" aria-labelledby="faq-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12 lg:gap-x-8`}>
        <Revela as="header" className="lg:col-span-4">
          <Marcador />
          <h2 id="faq-t" className="ge-t ge-h2 text-[var(--tinta)]">
            Perguntas frequentes.
          </h2>
          <p className="ge-corpo mt-6 max-w-[36ch] text-[var(--tinta-suave)]">As dúvidas que mais chegam ao atendimento da GETESP.</p>
        </Revela>
        <Revela atraso={0.1} className="lg:col-span-7 lg:col-start-6">
          <ul className="border-t border-[var(--azul)]">
            {lista.map((p) => {
              const on = abertas.includes(p.id);
              const wa = p.whatsapp ? linkWhatsapp(p.whatsapp) : null;
              return (
                <li key={p.id} className="border-b border-[var(--linha)]">
                  <h3>
                    <button
                      type="button"
                      id={`faq-b-${p.id}`}
                      aria-expanded={on}
                      aria-controls={`faq-p-${p.id}`}
                      onClick={() => alternar(p.id)}
                      className="ge-faq-gatilho flex min-h-[76px] w-full items-center justify-between gap-6 py-5 text-left"
                    >
                      <span className="ge-t text-[clamp(1.1rem,1rem+0.45vw,1.4rem)] !font-semibold !leading-[1.2] !tracking-[-0.012em] text-[var(--tinta)]">{p.pergunta}</span>
                      <span aria-hidden="true" className="ge-faq-icone grid size-9 shrink-0 place-items-center rounded-full text-[var(--azul)]" data-aberto={on}>
                        <svg width="13" height="13" viewBox="0 0 14 14">
                          <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-p-${p.id}`} role="region" aria-labelledby={`faq-b-${p.id}`} inert={!on} className="ge-mac-corpo" data-aberto={on}>
                    <div>
                      <div className="pb-7 pr-12">
                        <p className="max-w-[60ch] text-[16px] leading-relaxed text-[var(--tinta-suave)]">{p.resposta}</p>
                        {wa && (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => rastrear("getesp_whatsapp", { local: "faq", pergunta: p.id })}
                            className="mt-4 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[var(--vermelho)] underline-offset-4 hover:underline"
                          >
                            Perguntar no WhatsApp <Seta />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Revela>
      </div>
    </section>
  );
}
