/**
 * CONTEÚDO do site de Nicole Kaspary (`/site/nicole`) — versão "Reconstrução visual".
 *
 * Dois tipos de fotografia, sempre separados e identificados:
 *  · TRABALHO REAL da Nicole (`F`, `RETRATO`): filme do hero, fotografias e retrato da LP
 *    (`/clientes/nicolekaspary/lp1`, intocada) e recortes de detalhe das mesmas fotos reais;
 *  · AMBIENTAÇÃO EDITORIAL (`E`): fotografias do Unsplash, Licença Unsplash (uso comercial
 *    permitido; conferida em cada página em 19/12/2026), baixadas e otimizadas para o projeto. Não
 *    são trabalhos da Nicole: o site diz isso junto das imagens e credita cada fotógrafo no rodapé.
 * Sem depoimentos autorizados, o bloco "Histórias" não é renderizado (e a numeração se ajusta).
 */
import { CALENDLY_URL, HERO_VIDEO, MARCA as MARCA_LP, RETRATO as RETRATO_LP } from "../site-nicolekaspary/content";

export { CALENDLY_URL, HERO_VIDEO };

export const MARCA = {
  nome: MARCA_LP.nome,
  oficio: "Maquiagem para noivas",
  rota: "/site/nicole",
  siteUrl: MARCA_LP.siteUrl,
  privacidade: `${MARCA_LP.rota}/privacidade`,
  /** Fora do Google até o agendamento real (Calendly) estar conectado e a biografia validada. */
  emAprovacao: true,
};

export const SEO = {
  titulo: "Nicole Kaspary | Maquiagem para Noivas",
  descricao: "Beleza pensada para seu grande dia. Conheça o trabalho de Nicole Kaspary em maquiagem para noivas e agende sua reunião.",
};

export type Foto = { id: string; src: string; alt: string; largura: number; altura: number; foco?: string };
export type FotoEditorial = Foto & { autor: string; pagina: string };

const LP = "/images/nicolekaspary/site";
const RECORTE = "/images/site-nicole/real";
const ED = "/images/site-nicole/editorial";

/** Fotografias reais (trabalho da Nicole). */
export const F = {
  noiva: { id: "noiva", src: `${LP}/noiva.jpg`, alt: "Noiva de véu e vestido tomara que caia, em preto e branco, olhando para a luz.", largura: 1824, altura: 2736, foco: "50% 40%" },
  preparo: { id: "preparo", src: `${LP}/fotonoiva.jpg`, alt: "Batom sendo finalizado em uma noiva de véu, em preto e branco.", largura: 1824, altura: 2736, foco: "50% 38%" },
  rosto: { id: "rosto", src: `${RECORTE}/rosto.jpg`, alt: "Rosto da noiva maquiada, de perfil, com brinco de pérola, em preto e branco.", largura: 880, altura: 1100, foco: "50% 40%" },
  labios: { id: "labios", src: `${RECORTE}/labios.jpg`, alt: "Pincel finalizando os lábios da noiva, em preto e branco.", largura: 900, altura: 1125, foco: "50% 45%" },
  veu: { id: "veu", src: `${LP}/noiva-pano.jpg`, alt: "Noiva de véu olhando para a luz, em plano aberto, em preto e branco.", largura: 1824, altura: 776, foco: "70% 50%" },
  perfume: { id: "perfume", src: `${RECORTE}/perfume.jpg`, alt: "Mãos da noiva com o perfume, sobre o vestido e o véu, em preto e branco.", largura: 1000, altura: 1000, foco: "50% 50%" },
  batom: { id: "batom", src: `${LP}/noiva-batom-close.jpg`, alt: "Close do batom sendo aplicado na noiva, em preto e branco.", largura: 791, altura: 988, foco: "50% 40%" },
} satisfies Record<string, Foto>;

export const RETRATO: Foto = { id: "retrato", src: RETRATO_LP.src, alt: "Retrato de Nicole Kaspary.", largura: RETRATO_LP.largura, altura: RETRATO_LP.altura, foco: "50% 26%" };

const u = (id: string) => `https://unsplash.com/photos/${id}`;

/** Ambientação editorial (Unsplash). Nunca apresentada como trabalho da Nicole. */
export const E = {
  perola: { id: "perola", src: `${ED}/noiva-perola.jpg`, alt: "Noiva negra de véu e colar, olhando para a câmera.", largura: 2000, altura: 3006, foco: "50% 30%", autor: "cindy baffour", pagina: u("nMBZq4yy92k") },
  renda: { id: "renda", src: `${ED}/veu-renda.jpg`, alt: "Noiva de véu de renda, de olhos baixos, em preto e branco.", largura: 1200, altura: 1800, foco: "50% 30%", autor: "Alvin Mahmudov", pagina: u("OtNiDIbjIsI") },
  luz: { id: "luz", src: `${ED}/veu-luz.jpg`, alt: "Noiva de perfil com véu de renda, contra a luz natural.", largura: 1200, altura: 1800, foco: "50% 30%", autor: "Jonathan Borba", pagina: u("__kW-2LA1cM") },
  ouro: { id: "ouro", src: `${ED}/olhar-ouro.jpg`, alt: "Noiva indiana com joias douradas, de olhos baixos.", largura: 1600, altura: 1065, foco: "62% 40%", autor: "gurpreet singh", pagina: u("S29gGomXEfU") },
  penumbra: { id: "penumbra", src: `${ED}/penumbra.jpg`, alt: "Noiva junto à janela, na penumbra, segurando o buquê.", largura: 1198, altura: 1800, foco: "62% 40%", autor: "Petr Ovralov", pagina: u("qQ01rvKkE0w") },
  coroa: { id: "coroa", src: `${ED}/coroa.jpg`, alt: "Retrato em preto e branco de mulher com coroa de flores.", largura: 1440, altura: 1800, foco: "50% 24%", autor: "Dmytro Tolokonov", pagina: u("W-6PUFGYtLc") },
  tule: { id: "tule", src: `${ED}/perfil-tule.jpg`, alt: "Perfil de mulher parcialmente coberto por um tule claro.", largura: 1302, altura: 1800, foco: "40% 40%", autor: "ola szkolda", pagina: u("_PBO2PdGH54") },
  veuRosto: { id: "veu-rosto", src: `${ED}/veu-rosto.jpg`, alt: "Rosto sereno visto através de um véu fino.", largura: 1600, altura: 1066, foco: "50% 45%", autor: "Taylor Heery", pagina: u("aRuN6OMsbZY") },
  retratoVeu: { id: "retrato-veu", src: `${ED}/retrato-veu.jpg`, alt: "Mulher asiática emoldurada por um véu, olhando para a câmera.", largura: 1200, altura: 1800, foco: "50% 30%", autor: "Leandra Rieger", pagina: u("5yo65pSHp50") },
  pele: { id: "pele", src: `${ED}/pele-perfil.jpg`, alt: "Perfil de mulher negra de olhos fechados, com a pele iluminada pelo sol.", largura: 1199, altura: 1800, foco: "60% 45%", autor: "JR Clavant", pagina: u("gK26zeBuW48") },
  delineado: { id: "delineado", src: `${ED}/delineado.jpg`, alt: "Close de um olho fechado com delineado preto e sombra quente.", largura: 1200, altura: 1800, foco: "50% 40%", autor: "Taylor Heery", pagina: u("7tz7I7naQ8c") },
  labios: { id: "labios-nude", src: `${ED}/labios-nude.jpg`, alt: "Close de lábios com batom nude.", largura: 1440, altura: 1800, foco: "45% 55%", autor: "Tony Litvyak", pagina: u("V1HlnmgS1fM") },
  pincel: { id: "pincel", src: `${ED}/acabamento-pincel.jpg`, alt: "Pincel fino aplicando o acabamento no olhar, em preto e branco.", largura: 1600, altura: 1065, foco: "50% 50%", autor: "Jamie Coupaud", pagina: u("_B5vT7ZfCzg") },
  aplicacao: { id: "aplicacao", src: `${ED}/olhar-pincel.jpg`, alt: "Pincel aplicando sombra cintilante na pálpebra.", largura: 1200, altura: 1800, foco: "50% 40%", autor: "LOLA AZIZADA", pagina: u("I3y-aJ4DWng") },
  brinco: { id: "brinco", src: `${ED}/brinco-perola.jpg`, alt: "Noiva de véu e tiara colocando um brinco de pérola.", largura: 1200, altura: 1800, foco: "50% 28%", autor: "Jonathan Borba", pagina: u("rlbh55iTLsY") },
} satisfies Record<string, FotoEditorial>;

export const AVISO_EDITORIAL = "Imagens editoriais de referência (Unsplash). Não são trabalhos de Nicole Kaspary.";

/** Ordem da visualização ampliada: somente trabalhos reais. */
export const GALERIA: Foto[] = [F.noiva, F.preparo, F.veu, F.batom, F.labios, F.perfume];
export const indiceGaleria = (f: Foto) => GALERIA.findIndex((g) => g.id === f.id);

/* ───────────── Copy ───────────── */

export const CTA = { principal: "Agendar minha reunião", curto: "Agendar reunião", trabalhos: "Ver o trabalho" };

export const HERO = {
  /** Exatamente: "Beleza pensada para seu grande dia." — em linhas para a composição. */
  h1: ["Beleza pensada", "para seu grande dia."],
  sub: "Maquiagem para noivas que valoriza seus traços e respeita seu estilo.",
};
export const H1_TEXTO = "Beleza pensada para seu grande dia.";

/** 02 — a exposição. Molduras em ordem de entrada; `de` = de onde a máscara abre. */
export const EXPOSICAO = {
  rotulo: "A arte da noiva",
  titulo: ["A arte", "da noiva."],
  texto: "Pele verdadeira, luz natural e o detalhe no lugar certo.",
  principal: E.perola,
  molduras: [
    { foto: E.renda, de: "baixo", legenda: "Véu" },
    { foto: E.luz, de: "cima", legenda: "Luz" },
    { foto: E.ouro, de: "esquerda", legenda: "Ouro" },
    { foto: E.penumbra, de: "direita", legenda: "Penumbra" },
    { foto: E.coroa, de: "baixo", legenda: "Retrato" },
  ] as { foto: FotoEditorial; de: "baixo" | "cima" | "esquerda" | "direita"; legenda: string }[],
};

/** O espaço próprio dos trabalhos autênticos da Nicole. */
export const TRABALHOS = {
  rotulo: "Trabalhos de Nicole",
  h3: "Noivas reais, maquiadas por Nicole.",
  itens: [
    { foto: F.noiva, legenda: "O retrato" },
    { foto: F.preparo, legenda: "Preparação" },
    { foto: F.veu, legenda: "O véu" },
    { foto: F.batom, legenda: "O batom" },
  ],
};

export const ASSINATURA = {
  h2: ["No seu grande dia,", "o mais importante", "é ser você."],
  destaque: "Sua beleza não precisa seguir um padrão. Precisa fazer sentido para você.",
  foto: E.retratoVeu,
};

export const DETALHES = {
  h2: "Os detalhes.",
  texto: "De perto, onde a maquiagem se revela.",
  itens: [
    { rotulo: "Pele", texto: "Preparação e acabamento que respeitam a textura natural.", foto: E.pele },
    { rotulo: "Olhar", texto: "Definição na medida do seu estilo.", foto: E.delineado },
    { rotulo: "Lábios", texto: "Cor e contorno pensados com o todo.", foto: E.labios },
    { rotulo: "Acabamento", texto: "O último gesto antes das fotografias.", foto: E.pincel },
  ],
};

export const JORNADA = {
  h2: "Seu grande dia começa muito antes do altar.",
  texto: "Tudo começa com uma conversa.",
  etapas: [
    { rotulo: "Primeiro encontro", titulo: "Primeiro, vamos nos conhecer.", texto: "Conversamos sobre seu casamento, suas expectativas e o que você imagina para sua produção.", foto: { ...RETRATO, foco: "50% 24%" }, pb: true },
    { rotulo: "Planejamento", titulo: "Cada detalhe tem seu lugar.", texto: "Reunimos referências, conversamos sobre seu estilo e começamos a definir a direção da maquiagem.", foto: { ...F.veu, foco: "72% 42%" }, pb: false },
    { rotulo: "Definição", titulo: "Uma beleza pensada para você.", texto: "A proposta ganha forma a partir das suas preferências, dos seus traços e da identidade que deseja transmitir.", foto: E.aplicacao as Foto, pb: false },
    { rotulo: "O grande dia", titulo: "Chegou o seu momento.", texto: "É hora de dar vida ao que planejamos e viver a preparação para o casamento com atenção aos detalhes.", foto: E.brinco as Foto, pb: false },
  ],
};

export const ARTISTA = {
  h2: "Por trás de cada detalhe, existe um olhar.",
  nome: "Nicole Kaspary",
  oficio: "Maquiadora de noivas",
  /** Proposta editorial em primeira pessoa — a validar pela Nicole. */
  bio: [
    "Sou Nicole Kaspary, maquiadora de noivas.",
    "Para mim, uma produção começa muito antes da maquiagem. Começa quando conheço a mulher, sua história e o que ela imagina para o dia do casamento.",
    "Meu trabalho é reunir técnica, sensibilidade e atenção aos detalhes para construir uma beleza que respeite sua identidade e combine com esse momento.",
  ],
};

export const HISTORIAS = {
  h2: "Momentos que ficam para sempre.",
  texto: "Mais do que o resultado da maquiagem, cada casamento carrega histórias, emoções e lembranças.",
  /** Só depoimentos reais e autorizados (texto, nome e foto). Vazio = bloco oculto. */
  itens: [] as { nome: string; texto: string; foto: Foto }[],
};

export const AGENDA = {
  eyebrow: "Nosso primeiro encontro",
  h2: "Vamos conversar sobre o seu grande dia?",
  /** O mesmo título, em linhas para a composição do encerramento. */
  linhas: ["Vamos conversar", "sobre o seu", "grande dia?"],
  texto: "Na reunião, conversamos sobre seus planos, os formatos de atendimento, a disponibilidade da data e os próximos passos.",
  micro: "A reunião é o primeiro passo para conhecer o atendimento. A reserva da data depende da disponibilidade e da formalização da contratação.",
  foto: E.tule,
  /** Estado honesto enquanto o Calendly real da Nicole não estiver conectado. */
  indisponivel: {
    titulo: "A agenda online está sendo conectada.",
    texto: "Os horários para a reunião aparecem aqui assim que o calendário da Nicole estiver ativo.",
  },
};

export const FAQ = {
  h2: "Antes do nosso encontro.",
  itens: [
    { p: "Como funciona a primeira reunião?", r: "É o momento de conversarmos sobre seu casamento, suas referências e suas expectativas. Também apresento os formatos de atendimento e os próximos passos." },
    { p: "Como conheço os valores?", r: "Na reunião, apresento os formatos de atendimento e os investimentos, considerando as particularidades do seu casamento." },
    { p: "Como verifico a disponibilidade da minha data?", r: "Ao agendar, informe a data prevista do casamento. Assim, podemos conversar sobre a disponibilidade durante nossa reunião." },
    { p: "A reunião garante a reserva da data?", r: "Não. A reserva depende da disponibilidade e da formalização da contratação." },
    { p: "E se eu ainda não souber qual maquiagem quero?", r: "Não tem problema. Podemos conversar sobre suas referências, o estilo do casamento e o que faz você se sentir bonita. Essas informações ajudam a orientar a proposta de maquiagem." },
  ],
};

/** Índice do rodapé (não há menu no topo). */
export const NAV = [
  { href: "#exposicao", rotulo: "A arte da noiva" },
  { href: "#experiencia", rotulo: "A experiência" },
  { href: "#artista", rotulo: "Sobre Nicole" },
];

export const CREDITO = "Developed by Procreating Co.";

/** Todas as fotografias editoriais usadas, para os créditos. */
export const CREDITOS_FOTOS: FotoEditorial[] = Object.values(E);

/** Numeração visível dos blocos — se "Histórias" for omitido, os seguintes sobem um número. */
export function numeracao(temHistorias: boolean) {
  const ordem = ["hero", "exposicao", "assinatura", "detalhes", "experiencia", "artista", ...(temHistorias ? ["historias"] : []), "agenda", "faq"];
  return (id: string) => String(ordem.indexOf(id) + 1).padStart(2, "0");
}
