import { PROPOSTA_MARCELO } from "../proposal-marcelogomes/config";
import type { Video } from "../proposal-restaurantes/data";
import { r2Url } from "../../lib/r2";

/**
 * CONFIGURAÇÃO ÚNICA da proposta Nicole Kaspary (`/proposta/nicolekaspary`).
 * Valores monetários em CENTAVOS inteiros.
 *
 * Pendências (preencher aqui, sem mexer na arquitetura):
 *  - `calendario[].data`: datas definidas com a Nicole → enquanto `null`, "Data a definir".
 *  - Composição dos pacotes de noivas (análise 02): validar com o PDF comercial da Nicole.
 */

/** Buckets públicos R2 da Procreating já usados no repositório (urban/formaturas/drasandra). */
const R2_CASES = "https://pub-f87d83578f1b4ce08acc561c934e7077.r2.dev";
const R2_FORMATURA = "https://pub-78e72cf4dd7043ea99c3b45cf1ae9b00.r2.dev";
const R2_SANDRA = "https://pub-efdfecafe11a4cb4aacac47948335da3.r2.dev";

export type Referencia = Video & { categoria: string };

const ref = (src: string, titulo: string, poster: string, formato: Video["formato"], categoria: string): Referencia => ({
  src,
  poster: `/images/nicolekaspary/${poster}.jpg`,
  titulo,
  origem: "autoral",
  formato,
  categoria,
});

export const PROPOSTA_NICOLE = {
  rota: "/proposta/nicolekaspary",
  cliente: { nome: "Nicole Kaspary", primeiroNome: "Nicole" },
  /** Como o projeto é citado na mensagem do WhatsApp. */
  projeto: "projeto de desenvolvimento dos dois sites e produção dos três vídeos",
  /** Mesmo WhatsApp oficial e destinatário da proposta GETESP. */
  contato: PROPOSTA_MARCELO.contato,
  /**
   * `valor` é a base de TODOS os cálculos de pagamento. `integral` é só referência
   * (soma dos serviços contratados individualmente) e nunca entra no simulador.
   */
  investimento: { valor: 350_000 },
  integral: [
    { servico: "Site oficial para noivas", valor: 250_000 },
    { servico: "Site de vendas para formandas", valor: 250_000 },
    { servico: "Captação audiovisual", valor: 120_000 },
    { servico: "Edição do vídeo de apresentação para noivas", valor: 80_000 },
    { servico: "Edição do vídeo de experiência da noiva", valor: 80_000 },
    { servico: "Edição do vídeo para formandas", valor: 80_000 },
  ],
  /** Rótulo da base no detalhamento do simulador. */
  rotuloBase: "Condição especial",
  hero: {
    /** Recorte de 9 s do "Aftermovie Sophia XV" (Procreating), comprimido para fundo. */
    video: { horizontal: "/videos/nicolekaspary/hero-1280.mp4", vertical: "/videos/nicolekaspary/hero-540.mp4" },
    poster: { horizontal: "/images/nicolekaspary/hero-1280.jpg", vertical: "/images/nicolekaspary/hero-540.jpg" },
  },
  /** Link de Pagamento Nu Empresas, recebimento em 1 dia (consultadas em 10/12/2026). Pontos-base. */
  taxasCartao: { ...PROPOSTA_MARCELO.taxasCartao } as Record<number, number>,
  /** Tabela de referência da Nicole: total arredondado para cima; centavos distribuídos nas parcelas. */
  arredondamento: "total" as const,
  avisoPagamento: PROPOSTA_MARCELO.avisoPagamento,

  /** Serviços e valores para formandas, informados pela Nicole na reunião. */
  formandas: [
    { id: "express", nome: "Maquiagem Express", valor: 20_000, descricao: "Realizada em até 30 minutos." },
    { id: "social", nome: "Maquiagem Social", valor: 28_000, descricao: "Modalidade intermediária." },
    { id: "blindada", nome: "Pele Blindada", valor: 35_000, descricao: "Técnica diferenciada para festas e formaturas." },
  ],

  /** Calendário de planejamento. `data` em texto livre (ex.: "15 jan."); `null` = a definir. */
  calendario: [
    {
      etapa: "Reunião de planejamento",
      itens: ["Alinhamento estratégico.", "Definição da estrutura dos sites.", "Recebimento dos pacotes de noivas.", "Seleção de materiais.", "Definição das funcionalidades."],
      data: null as string | null,
    },
    {
      etapa: "Desenvolvimento digital",
      itens: ["Desenvolvimento do site oficial.", "Desenvolvimento do site de formandas.", "Construção das interfaces.", "Organização dos serviços e informações."],
      data: null as string | null,
    },
    {
      etapa: "Produção audiovisual",
      itens: ["Desenvolvimento dos três roteiros.", "Planejamento da captação.", "Produção dos três vídeos."],
      data: null as string | null,
    },
    {
      etapa: "Pós-produção",
      itens: ["Edição dos vídeos.", "Finalização audiovisual.", "Inserção dos conteúdos nos sites."],
      data: null as string | null,
    },
    {
      etapa: "Integrações e validação",
      itens: [
        "Configuração do agendamento.",
        "Integrações com Google Agenda e Google Meet.",
        "Configuração das solicitações pelo WhatsApp.",
        "Testes das funcionalidades.",
        "Apresentação para Nicole.",
        "Ajustes conforme o escopo acordado.",
      ],
      data: null as string | null,
    },
    {
      etapa: "Publicação e entrega",
      itens: ["Configuração do domínio.", "Revisão final.", "Publicação dos dois sites.", "Orientação para utilização da estrutura."],
      data: null as string | null,
    },
  ],

  /**
   * Referências de produção (vídeos reais da Procreating, URLs validadas com HTTP 200 em
   * 10/12/2026). Pôsteres extraídos dos próprios vídeos. Produções para outros clientes.
   */
  referencias: [
    ref(r2Url(R2_CASES, "Fernanda XV.mp4"), "Fernanda XV", "ref-fernanda-xv", "horizontal", "Evento · retrato"),
    ref(
      r2Url(R2_SANDRA, "8. Por que eu não falo apenas de beleza.mp4"),
      "Dra. Sandra Gomboski — Por que eu não falo apenas de beleza",
      "ref-sandra-beleza",
      "vertical",
      "Posicionamento pessoal",
    ),
    ref(r2Url(R2_CASES, "Aftermovie Sophia XV.mp4"), "Aftermovie — Sophia XV", "ref-sophia-xv", "horizontal", "Evento de alto padrão"),
    ref(
      r2Url(R2_SANDRA, "6. Por trás do atendimento uma tragetória de estudo.mp4"),
      "Dra. Sandra Gomboski — Por trás do atendimento",
      "ref-sandra-trajetoria",
      "horizontal",
      "Apresentação profissional",
    ),
    ref(
      `${R2_FORMATURA}/Melhores%20Momentos%20%20%20Formatura%20Famecos%2025.2%20V1.mp4`,
      "Melhores momentos — Formatura Famecos 25.2",
      "ref-formatura-famecos",
      "horizontal",
      "Formatura",
    ),
  ] as Referencia[],
} as const;

export type ServicoFormanda = (typeof PROPOSTA_NICOLE.formandas)[number];
