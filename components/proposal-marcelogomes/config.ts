/**
 * CONFIGURAÇÃO ÚNICA da proposta "Projeto Marcelo" (`/proposta/marcelogomes`).
 * Tudo que depende de confirmação do cliente ou da Procreating mora aqui — a página não tem
 * nenhum desses dados espalhado. Valores monetários em CENTAVOS inteiros.
 *
 * Pendências antes da publicação definitiva (preencher aqui, sem mexer na arquitetura):
 *  - `cliente.instagram` / `cliente.logo`: ainda não confirmados → a página não mostra logo nem @.
 *  - `calendario[].data`: datas definidas com o cliente após a confirmação → enquanto `null`,
 *    a etapa mostra "Data a definir".
 *  - `investimento.detalhamento[].valor`: divisão por categoria ainda não confirmada → enquanto
 *    houver `null`, a página mostra só o escopo e o total. Quando preenchido, a soma TEM de ser
 *    exatamente `investimento.valor` (garantido por teste) e o detalhamento aparece sozinho.
 *  - `taxasCartao`: confirmar na conta Nu Empresas da Procreating.
 */

export const PROPOSTA_MARCELO = {
  rota: "/proposta/marcelogomes",
  /** Como o projeto é citado na mensagem do WhatsApp. */
  projeto: "Projeto de Posicionamento da GETESP",
  cliente: {
    /** Nome da empresa. */
    empresa: "GETESP" as string | null,
    /** @ do Instagram oficial — `null` até confirmação. */
    instagram: null as string | null,
    /** Logo do cliente (caminho em /public) — `null` até receber o material. */
    logo: null as { src: string; alt: string } | null,
    /** Como a página se refere à empresa enquanto o nome não é confirmado. */
    referencia: "sua empresa",
    responsavel: "Marcelo Gomes",
  },
  contato: {
    /** WhatsApp oficial da Procreating (+55 51 98280-5917), confirmado pelo Santiago. */
    whatsapp: "5551982805917",
    /** Quem recebe a mensagem. */
    destinatario: "Santiago",
  },
  /**
   * Calendário de planejamento. `data` em texto livre (ex.: "14 jan." ou "14 a 16 jan."),
   * `null` = ainda não definida. Não preencher sem confirmação com o cliente.
   */
  calendario: [
    { etapa: "Reunião de planejamento", texto: "Construção do mapa mental, definição das estratégias e direcionamento dos conteúdos.", data: null as string | null },
    { etapa: "Pré-produção", texto: "Estruturação dos perfis, desenvolvimento dos roteiros e organização da captação.", data: null as string | null },
    { etapa: "Captação", texto: "Produção audiovisual e fotográfica.", data: null as string | null },
    { etapa: "Pós-produção", texto: "Edição e finalização dos seis vídeos.", data: null as string | null },
    { etapa: "Distribuição", texto: "Organização dos conteúdos, publicações fixadas e direcionamento estratégico das publicações.", data: null as string | null },
  ],
  investimento: {
    /** Valor comercial de referência (aproximado) — aparece de forma secundária. */
    referencia: 750_000,
    /** Condição comercial especial — valor que a Procreating recebe (líquido). */
    valor: 382_500,
    /** Divisão por categoria. `null` = ainda não confirmado (não exibido). Soma = `valor`. */
    detalhamento: [
      { categoria: "Planejamento estratégico", valor: null as number | null },
      { categoria: "Estruturação digital", valor: null as number | null },
      { categoria: "Pré-produção", valor: null as number | null },
      { categoria: "Captação audiovisual e fotográfica", valor: null as number | null },
      { categoria: "Pós-produção", valor: null as number | null },
      { categoria: "Planejamento e distribuição", valor: null as number | null },
    ],
  },
  /**
   * Taxas públicas do LINK DE PAGAMENTO do Nu Empresas, cartão de crédito, recebimento em 1 dia
   * (consultadas em 09/12/2026). Em pontos-base (399 = 3,99%). São taxas TOTAIS da modalidade,
   * não juros mensais. Fontes: nubank.com.br/contratos · nubank.com.br/empresas/solucoes-para-cobranca ·
   * blog.nubank.com.br/calculadoras/calculadora-taxas-nu-empresas
   */
  taxasCartao: {
    1: 399,
    2: 599,
    3: 699,
    4: 789,
    5: 879,
    6: 959,
    7: 1049,
    8: 1149,
    9: 1399,
    10: 1499,
    11: 1579,
    12: 1649,
  } as Record<number, number>,
  avisoPagamento:
    "Parcelamento realizado por meio do Link de Pagamento do Nu Empresas. Os valores apresentados são simulações, sujeitos à confirmação das condições no momento da cobrança.",
} as const;

export type PropostaMarcelo = typeof PROPOSTA_MARCELO;
