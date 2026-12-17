import { SECOES, contarDiagnostico, respondida, type Contagem, type Resposta } from "../../components/reuniao-marcelogomes/portal";

/**
 * Diagnóstico para exportação. As palavras do cliente saem como foram escritas: sem resumo, correção ou
 * reformatação. Nada administrativo entra aqui (códigos, sessões, versões, status internos).
 */
export type Diagnostico = {
  data: string;
  contagem: Contagem;
  secoes: { n: string; titulo: string; perguntas: { n: string; texto: string; resposta: string | null }[] }[];
};

export const TITULO = "Projeto de Posicionamento Digital";
export const CLIENTE = "GETESP + Marcelo Gomes";
export const DOCUMENTO = "Diagnóstico Estratégico";
export const SEM_RESPOSTA = "Pergunta ainda não respondida.";
const dois = (n: number) => String(n).padStart(2, "0");

export function montarDiagnostico(respostas: Record<string, Resposta>, hojeISO: string): Diagnostico {
  return {
    data: `${hojeISO.slice(8, 10)}/${hojeISO.slice(5, 7)}/${hojeISO.slice(0, 4)}`,
    contagem: contarDiagnostico(respostas),
    secoes: SECOES.map((s, k) => ({
      n: dois(k + 1),
      titulo: s.titulo,
      perguntas: s.perguntas.map((p, j) => ({ n: `${k + 1}.${j + 1}`, texto: p.texto, resposta: respondida(respostas, p.id) ? respostas[p.id].texto : null })),
    })),
  };
}

export const resumo = (d: Diagnostico) => `${d.contagem.feitos} de ${d.contagem.total} perguntas respondidas`;

export function emMarkdown(d: Diagnostico): string {
  const l = [`# ${TITULO}`, "", `**${CLIENTE}**`, "", `${DOCUMENTO}`, "", `Exportado em ${d.data}. ${resumo(d)}.`, ""];
  for (const s of d.secoes) {
    l.push(`## ${s.n} — ${s.titulo}`, "");
    for (const p of s.perguntas) l.push(`### ${p.n} ${p.texto}`, "", p.resposta ?? `_${SEM_RESPOSTA}_`, "");
  }
  return l.join("\n");
}

export function emTexto(d: Diagnostico): string {
  const l = [TITULO.toUpperCase(), CLIENTE.toUpperCase(), DOCUMENTO.toUpperCase(), "", `Exportado em ${d.data}. ${resumo(d)}.`, ""];
  for (const s of d.secoes) {
    const t = `${s.n} — ${s.titulo.toUpperCase()}`;
    l.push("", t, "=".repeat(t.length), "");
    for (const p of s.perguntas) l.push(`${p.n} ${p.texto}`, "", p.resposta ?? `[${SEM_RESPOSTA}]`, "", "-".repeat(40), "");
  }
  return l.join("\n");
}
