/**
 * CONTEÚDO do site Editorial Couture de Nicole Kaspary (`/site/nicole`).
 *
 * Fase de layout: todo texto comercial é PLACEHOLDER entre colchetes, à espera da copy final.
 * Mídia:
 *  · vídeo do hero, fotografias reais e Calendly vêm da LP existente (`/clientes/nicolekaspary/lp1`),
 *    importados de `components/site-nicolekaspary/content.ts`, que segue intocada;
 *  · as imagens `ia/editorial-*.jpg` foram GERADAS POR IA para o kit de direção: são provisórias,
 *    sempre exibidas com o selo "Ilustração gerada por IA" e nunca apresentadas como trabalho da
 *    Nicole. Substituir por fotos reais autorizadas (basta trocar `src` e marcar `ia: false`).
 */
import { CALENDLY_URL, HERO_VIDEO, MARCA as MARCA_LP, RETRATO as RETRATO_LP } from "../site-nicolekaspary/content";

export { CALENDLY_URL, HERO_VIDEO };

export const MARCA = {
  nome: MARCA_LP.nome,
  rota: "/site/nicole",
  privacidade: `${MARCA_LP.rota}/privacidade`,
  /** Fase de layout com placeholders: fora do Google. */
  emAprovacao: true,
};

export type Foto = { id: string; src: string; alt: string; largura: number; altura: number; foco?: string; ia: boolean };

const ia = (n: number, alt: string, foco = "50% 35%"): Foto => ({
  id: `ia-${n}`,
  src: `/images/site-nicole/ia/editorial-${String(n).padStart(2, "0")}.jpg`,
  alt: `${alt} (ilustração gerada por IA, provisória)`,
  largura: 600,
  altura: 800,
  foco,
  ia: true,
});

/** Fotografias reais da LP (trabalho da Nicole, já em uso no site atual). */
const REAL = "/images/nicolekaspary/site";
export const FOTOS_REAIS = {
  noiva: { id: "real-noiva", src: `${REAL}/noiva.jpg`, alt: "Noiva de véu e vestido tomara que caia, em preto e branco, olhando para a luz.", largura: 1824, altura: 2736, foco: "50% 40%", ia: false },
  batom: { id: "real-batom", src: `${REAL}/fotonoiva.jpg`, alt: "Batom sendo finalizado em uma noiva de véu, em preto e branco.", largura: 1824, altura: 2736, foco: "50% 38%", ia: false },
  close: { id: "real-close", src: `${REAL}/noiva-batom-close.jpg`, alt: "Close do batom sendo aplicado na noiva, em preto e branco.", largura: 791, altura: 988, foco: "50% 40%", ia: false },
} satisfies Record<string, Foto>;

export const RETRATO: Foto = { id: "retrato", src: RETRATO_LP.src, alt: RETRATO_LP.alt, largura: RETRATO_LP.largura, altura: RETRATO_LP.altura, foco: RETRATO_LP.foco, ia: false };

export const IA = {
  ombro: ia(1, "Noiva de perfil sobre fundo escuro, brinco de cristal"),
  veuBranco: ia(2, "Noiva de olhos fechados, coque baixo e véu"),
  veuVinho: ia(3, "Noiva sob véu longo diante de cortina vinho", "50% 30%"),
  olharVeu: ia(4, "Close do olhar através do véu", "50% 40%"),
  vestido: ia(5, "Noiva de vestido branco de gola alta", "50% 25%"),
  maoVeu: ia(6, "Noiva com a mão no rosto, atrás do véu", "50% 45%"),
  perolas: ia(7, "Noiva de brincos de pérola, olhando para a câmera"),
  sardas: ia(8, "Noiva de pele natural e brincos de pérola"),
  costas: ia(9, "Noiva de costas com véu em movimento", "60% 30%"),
  olho: ia(10, "Close extremo do olho com cílios definidos", "50% 50%"),
  sentada: ia(11, "Noiva sentada em vestido tomara que caia", "50% 30%"),
  labios: ia(12, "Close dos lábios através do véu", "50% 55%"),
};

/* ───────────── Texto (placeholders) ───────────── */

export const CTA = "Agendar reunião";

export const HERO = {
  h1: ["[H1 — Proposta", "de valor", "principal]"],
  sub: "[Subtítulo — serviço e público em uma frase]",
};

/** Bloco 02: título funcional (cases, fotos e vídeos). Nunca o antigo título em inglês. */
export const BLOCO_02 = {
  h2: ["Cases,", "fotos e vídeos."],
  intro: "[Texto de apoio do portfólio — uma frase]",
};

/** Cases: estrutura pronta. Sem cases reais ainda: título e texto em placeholder, vídeo "a inserir". */
export type CaseNoiva = { id: string; titulo: string; texto: string; capa: Foto; detalhe: Foto; video: { src: string; poster: string } | null };
export const CASES: CaseNoiva[] = [
  { id: "case-01", titulo: "[Case 01 — nome da noiva]", texto: "[Contexto do casamento e da produção]", capa: IA.veuVinho, detalhe: IA.olho, video: null },
  { id: "case-02", titulo: "[Case 02 — nome da noiva]", texto: "[Contexto do casamento e da produção]", capa: IA.perolas, detalhe: IA.labios, video: null },
  { id: "case-03", titulo: "[Case 03 — nome da noiva]", texto: "[Contexto do casamento e da produção]", capa: IA.vestido, detalhe: IA.olharVeu, video: null },
];

/** Ordem da visualização ampliada: fotos reais primeiro, depois as capas e detalhes dos cases. */
export const GALERIA: Foto[] = [FOTOS_REAIS.noiva, FOTOS_REAIS.batom, ...CASES.flatMap((c) => [c.capa, c.detalhe])];
export const indiceGaleria = (f: Foto) => GALERIA.findIndex((g) => g.id === f.id);

export const JORNADA = {
  h2: ["[Jornada —", "título da seção]"],
  etapas: [
    { nome: "Reunião inicial", texto: "[Texto da etapa 01 — o primeiro encontro]", foto: IA.maoVeu },
    { nome: "Planejamento", texto: "[Texto da etapa 02 — referências e estilo]", foto: IA.veuBranco },
    { nome: "Definição da beleza", texto: "[Texto da etapa 03 — a beleza definida]", foto: IA.olho },
    { nome: "O grande dia", texto: "[Texto da etapa 04 — o dia do casamento]", foto: IA.costas },
  ],
};

export const ASSINATURA = {
  h2: ["[Assinatura —", "filosofia da artista]"],
  texto: "[Texto curto sobre o olhar e a técnica da Nicole]",
  planos: [IA.olharVeu, FOTOS_REAIS.close, IA.ombro, IA.labios, IA.sardas, IA.olho],
};

export const ARTISTA = {
  rotulo: "A artista",
  texto: "[Texto de apresentação — trajetória e formação]",
  detalhe: "[Frase de assinatura da artista]",
};

export const HISTORIAS = {
  h2: ["Histórias", "reais."],
  pendente: "Depoimentos de noivas entram aqui somente com autorização por escrito.",
  /** Vazio até haver relatos autorizados. Nunca preencher com textos fictícios. */
  itens: [] as { nome: string; texto: string; foto?: Foto }[],
};

export const AGENDA = {
  h2: ["[Agendamento —", "chamada final]"],
  texto: "[Instrução curta sobre a reunião]",
  pendente: {
    titulo: "A agenda online está sendo configurada.",
    texto: "Assim que o calendário da Nicole for conectado, os horários disponíveis aparecem aqui.",
  },
};

export const FAQ = [
  { p: "[Pergunta 01 — serviços e valores]", r: "[Resposta 01]" },
  { p: "[Pergunta 02 — disponibilidade da data]", r: "[Resposta 02]" },
  { p: "[Pergunta 03 — reserva e contratação]", r: "[Resposta 03]" },
  { p: "[Pergunta 04 — prova e preparação]", r: "[Resposta 04]" },
];

export const CREDITO = "Developed by Procreating Co.";
