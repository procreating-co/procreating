import { CATEGORIAS, CURSOS_PUBLICADOS, type CategoriaId, type Curso, type Turma } from "./dados";
import { periodo } from "./cronograma";

/**
 * "Encontre sua próxima capacitação": navegação guiada por REGRAS TRANSPARENTES sobre os dados reais
 * (área do curso, cidade e datas das turmas, destaque comercial). Não é IA, não avalia perfil nem aptidão
 * e não guarda nada: o objetivo escolhido só entra na mensagem de WhatsApp, se a pessoa quiser enviá-la.
 */

export type Objetivo = "iniciar" | "aperfeicoar" | "atualizar" | "novas-areas" | "equipe";

export const OBJETIVOS: { id: Objetivo; rotulo: string }[] = [
  { id: "iniciar", rotulo: "Começar minha formação prática" },
  { id: "aperfeicoar", rotulo: "Aperfeiçoar habilidades" },
  { id: "atualizar", rotulo: "Atualizar meus conhecimentos" },
  { id: "novas-areas", rotulo: "Conhecer novas áreas de atuação" },
  { id: "equipe", rotulo: "Capacitar minha equipe" },
];

export type Criterios = { cidade: string | null; area: CategoriaId | null; comTurma: boolean };

export type Resultado = {
  curso: Curso;
  /** Motivos objetivos da correspondência, um por critério atendido. */
  motivos: string[];
  /** Próximas turmas que atendem aos critérios (cidade, se escolhida). */
  turmas: Turma[];
};

const nomeArea = (id: CategoriaId) => CATEGORIAS.find((c) => c.id === id)?.nome ?? "";

/**
 * Regras:
 *  1. área escolhida → só cursos daquela área;
 *  2. cidade escolhida → só cursos com turma programada naquela cidade;
 *  3. "só com turma programada" → só cursos com alguma turma futura (na cidade, se houver);
 *  4. ordem: turma mais próxima primeiro; depois os mais procurados; depois a ordem do catálogo.
 */
export function recomendar(c: Criterios, proximas: Turma[], cursos: Curso[] = CURSOS_PUBLICADOS): Resultado[] {
  const lista: Resultado[] = [];
  for (const curso of cursos) {
    if (c.area && curso.categoria !== c.area) continue;
    const turmas = proximas.filter((t) => t.courseId === curso.id && (!c.cidade || t.city === c.cidade));
    if ((c.cidade || c.comTurma) && turmas.length === 0) continue;
    const motivos: string[] = [];
    if (c.area) motivos.push(`Área: ${nomeArea(c.area)}.`);
    if (turmas[0]) motivos.push(`Turma ${c.cidade ? `em ${c.cidade}` : `em ${turmas[0].city}`}: ${periodo(turmas[0])}.`);
    if (curso.destaque) motivos.push("Um dos treinamentos mais procurados da GETESP.");
    if (motivos.length === 0) motivos.push(`Curso da área ${nomeArea(curso.categoria)}.`);
    lista.push({ curso, motivos, turmas });
  }
  const primeira = (r: Resultado) => (r.turmas[0] ? proximas.indexOf(r.turmas[0]) : Infinity);
  return lista.sort((a, b) => primeira(a) - primeira(b) || Number(Boolean(b.curso.destaque)) - Number(Boolean(a.curso.destaque)));
}

/**
 * Sem correspondência exata: cursos relacionados, relaxando primeiro a cidade e a disponibilidade e
 * mantendo a área (se houver). Vazio só se a área não tiver curso publicado.
 */
export function relacionados(c: Criterios, proximas: Turma[], cursos: Curso[] = CURSOS_PUBLICADOS): Resultado[] {
  return recomendar({ cidade: null, area: c.area, comTurma: false }, proximas, cursos).slice(0, 3);
}

/** Mensagem de WhatsApp com o contexto escolhido (objetivo, curso e cidade). */
export function mensagemDescoberta(objetivo: Objetivo | null, curso: Curso | null, cidade: string | null) {
  const meta = OBJETIVOS.find((o) => o.id === objetivo)?.rotulo.toLowerCase();
  const partes = [
    curso ? `Olá! Tenho interesse no curso de ${curso.titulo}` : "Olá! Estou procurando um curso da GETESP",
    cidade ? ` em ${cidade}` : "",
    ".",
    meta ? ` Meu objetivo: ${meta}.` : "",
  ];
  return partes.join("");
}
