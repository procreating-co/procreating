/**
 * CONTEÚDO do site de Nicole Kaspary (`/site/nicole`) — versão 3.
 *
 * Copy aprovada no briefing V3 (não alterar a H1). Mídia somente REAL:
 *  · filme do hero, fotografias e retrato vêm da LP (`/clientes/nicolekaspary/lp1`, intocada);
 *  · `/images/site-nicole/real/*` são recortes de detalhe das MESMAS fotografias reais
 *    (noiva.jpg e fotonoiva.jpg), sem alteração de conteúdo;
 *  · nenhuma imagem gerada por IA, de banco ou de terceiros.
 * Sem depoimentos autorizados, o bloco "Histórias reais" não é renderizado (e a numeração se ajusta).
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

const LP = "/images/nicolekaspary/site";
const RECORTE = "/images/site-nicole/real";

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

/** Ordem da visualização ampliada (portfólio). */
export const GALERIA: Foto[] = [F.noiva, F.preparo, F.veu, F.batom, F.labios, F.perfume];
export const indiceGaleria = (f: Foto) => GALERIA.findIndex((g) => g.id === f.id);

/* ───────────── Copy aprovada ───────────── */

export const CTA = { principal: "Agendar minha reunião", curto: "Agendar reunião", trabalhos: "Conhecer os trabalhos" };

export const HERO = {
  eyebrow: "Nicole Kaspary — Maquiagem para noivas",
  /** Exatamente: "Beleza pensada para seu grande dia." — em linhas para a composição. */
  h1: ["Beleza pensada", "para seu", "grande dia."],
  sub: "Maquiagem para noivas que valoriza seus traços, respeita seu estilo e acompanha cada detalhe desse momento especial.",
};
export const H1_TEXTO = "Beleza pensada para seu grande dia.";

export const PORTFOLIO = {
  h2: ["Belezas reais.", "Histórias únicas."],
  texto: "Cada noiva tem seu próprio estilo, suas referências e sua maneira de viver esse momento. É isso que torna cada produção especial.",
  legendas: { noiva: "O retrato", preparo: "Preparação", veu: "O véu" },
  /** Sequência de detalhes (tela 9:16): cenas reais, na ordem do acabamento. */
  detalhes: [
    { rotulo: "O batom", foto: F.batom },
    { rotulo: "Acabamento", foto: F.labios },
    { rotulo: "Os últimos detalhes", foto: F.perfume },
  ],
};

export const JORNADA = {
  h2: "Seu grande dia começa muito antes do altar.",
  texto: "Tudo começa com uma conversa. Antes de definir a maquiagem, é importante entender seu estilo, suas referências e como você deseja se sentir no dia do casamento.",
  etapas: [
    { rotulo: "Primeiro encontro", titulo: "Primeiro, vamos nos conhecer.", texto: "Conversamos sobre seu casamento, suas expectativas e o que você imagina para sua produção.", foto: { ...RETRATO, foco: "50% 24%" }, pb: true },
    { rotulo: "Planejamento", titulo: "Cada detalhe tem seu lugar.", texto: "Reunimos referências, conversamos sobre seu estilo e começamos a definir a direção da maquiagem.", foto: { ...F.veu, foco: "72% 42%" }, pb: false },
    { rotulo: "Definição", titulo: "Uma beleza pensada para você.", texto: "A proposta ganha forma a partir das suas preferências, dos seus traços e da identidade que deseja transmitir.", foto: { ...F.batom, foco: "50% 40%" }, pb: false },
    { rotulo: "O grande dia", titulo: "Chegou o seu momento.", texto: "É hora de dar vida ao que planejamos e viver a preparação para o casamento com atenção aos detalhes.", foto: { ...F.noiva, foco: "50% 30%" }, pb: false },
  ],
};

export const ASSINATURA = {
  h2: "No seu grande dia, o mais importante é ser você.",
  texto: "A maquiagem deve valorizar o que faz parte de quem você é. Seus traços, suas escolhas, seu estilo e a maneira como deseja se reconhecer nas fotografias desse momento.",
  destaque: "Sua beleza não precisa seguir um padrão. Precisa fazer sentido para você.",
  principal: F.rosto,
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
  final: "Uma produção pensada para você, do primeiro encontro ao grande dia.",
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
  texto: [
    "Quero conhecer seus planos para o casamento e entender o que você imagina para sua produção.",
    "Em nossa reunião, vamos conversar sobre os formatos de atendimento, a disponibilidade da data e os próximos passos.",
  ],
  micro: "A reunião é o primeiro passo para conhecer o atendimento. A reserva da data depende da disponibilidade e da formalização da contratação.",
  /** Estado honesto enquanto o Calendly real da Nicole não estiver conectado. */
  indisponivel: {
    titulo: "A agenda online está sendo conectada.",
    texto: "Os horários para a reunião aparecem aqui assim que o calendário da Nicole estiver ativo.",
  },
};

export const FAQ = {
  eyebrow: "Informações",
  h2: "Antes do nosso encontro.",
  itens: [
    { p: "Como funciona a primeira reunião?", r: "É o momento de conversarmos sobre seu casamento, suas referências e suas expectativas. Também apresento os formatos de atendimento e os próximos passos." },
    { p: "Como conheço os valores?", r: "Na reunião, apresento os formatos de atendimento e os investimentos, considerando as particularidades do seu casamento." },
    { p: "Como verifico a disponibilidade da minha data?", r: "Ao agendar, informe a data prevista do casamento. Assim, podemos conversar sobre a disponibilidade durante nossa reunião." },
    { p: "A reunião garante a reserva da data?", r: "Não. A reserva depende da disponibilidade e da formalização da contratação." },
    { p: "E se eu ainda não souber qual maquiagem quero?", r: "Não tem problema. Podemos conversar sobre suas referências, o estilo do casamento e o que faz você se sentir bonita. Essas informações ajudam a orientar a proposta de maquiagem." },
  ],
};

export const NAV = [
  { href: "#portfolio", rotulo: "Portfólio" },
  { href: "#experiencia", rotulo: "A experiência" },
  { href: "#artista", rotulo: "Sobre Nicole" },
];

export const CREDITO = "Developed by Procreating Co.";

/** Numeração visível dos blocos — se "Histórias reais" for omitido, os seguintes sobem um número. */
export function numeracao(temHistorias: boolean) {
  const ordem = ["portfolio", "beleza", "experiencia", "artista", ...(temHistorias ? ["historias"] : []), "agenda", "faq"];
  return (id: string) => `${String(ordem.indexOf(id) + 1).padStart(2, "0")} /`;
}
