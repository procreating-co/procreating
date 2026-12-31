import type { ReactNode } from "react";
import { LinkTexto } from "./base";
import { CERTIFICACAO, CIDADES, CURSOS, ROTA } from "./dados";

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/**
 * Perguntas que decidem a inscrição (auditoria, p. 18). Só o que está documentado. Onde a GETESP ainda
 * não informou a política (valor, parcelamento, cancelamento, pré-requisitos), a resposta diz como obter
 * a informação, sem inventar condição.
 */
export function perguntasFrequentes(): { id: string; pergunta: string; resposta: ReactNode }[] {
  const certs = CERTIFICACAO.entregas.map((e) => `${CURSOS.find((c) => c.id === e.cursoId)?.titulo}: ${e.texto}`);
  return [
    {
      id: "valor",
      pergunta: "Quanto custa?",
      resposta: "O valor depende do curso e da turma e é informado pela equipe no WhatsApp. Ao tocar em “Consultar inscrição”, marque “Valor e formas de pagamento” e a pergunta já vai na mensagem.",
    },
    { id: "parcelar", pergunta: "Posso parcelar?", resposta: "As condições de pagamento de cada turma são informadas pela equipe na conversa de reserva." },
    {
      id: "experiencia",
      pergunta: "Preciso ter experiência?",
      resposta: "Depende do curso. Ao consultar a inscrição, marque “Pré-requisitos” e a equipe responde o que o curso pede antes da inscrição.",
    },
    {
      id: "pratica",
      pergunta: "Como são as aulas práticas?",
      resposta: "A teoria vem junto da prática, com simulações realísticas, materiais e equipamentos, sempre com orientação de professores com experiência assistencial.",
    },
    {
      id: "certificado",
      pergunta: "Como funciona a certificação?",
      resposta: (
        <>
          Cada curso tem a sua. {certs.join(". ")}. Para os demais cursos, a equipe informa na inscrição. A aceitação do certificado para concurso ou horas complementares depende da instituição: confira o edital.
        </>
      ),
    },
    { id: "cancelar", pergunta: "E se eu precisar cancelar?", resposta: "As regras de cancelamento e de troca de turma são informadas pela equipe na inscrição." },
    {
      id: "publico",
      pergunta: "Quem pode participar?",
      resposta: "Os cursos de urgência, emergência e procedimentos são para estudantes de enfermagem, técnicos de enfermagem, enfermeiros e demais profissionais da saúde. Para Primeiros Socorros Pediátricos, confirme o público com a equipe.",
    },
    {
      id: "onde",
      pergunta: "Onde acontecem os treinamentos?",
      resposta: (
        <>
          Em {juntar(CIDADES.map((c) => c.nome))}, no Rio Grande do Sul. O endereço de cada turma é confirmado pela equipe na inscrição. Veja as datas na <LinkTexto href={`${ROTA}/agenda`}>agenda</LinkTexto>.
        </>
      ),
    },
  ];
}

/** Lista de perguntas sem JavaScript (`<details>`): legível, imprimível e acessível por padrão. */
export function Faq({ id = "perguntas", titulo = "Perguntas frequentes" }: { id?: string; titulo?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-20">
      <h2 id={`${id}-t`} className="ge-t ge-h2">
        {titulo}
      </h2>
      <div className="mt-8 border-t border-[var(--linha)]">
        {perguntasFrequentes().map((p) => (
          <details key={p.id} id={`p-${p.id}`} className="group border-b border-[var(--linha)]">
            <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px] font-bold leading-snug [&::-webkit-details-marker]:hidden">
              {p.pergunta}
              <span aria-hidden="true" className="text-[22px] font-normal transition-transform duration-[273ms] group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="ge-corpo max-w-[64ch] pb-6">{p.resposta}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
