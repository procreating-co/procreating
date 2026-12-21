/**
 * CONFIGURAÇÃO ÚNICA do site da Exclusivo Táxi Cadeirante (`/site/taxi`).
 *
 * Fonte dos dados: site oficial da empresa (exclusivotaxicadeirante.com.br, páginas Quem somos,
 * Dúvidas, Área de atuação, Contato e Depoimentos, lidas em 21/12/2026) e fotos enviadas pelo cliente
 * (pasta "fotos do carro", dez/2026).
 *
 * Regras de conteúdo:
 *  · nada de estatística sem confirmação (o site antigo diz +20 mil e +30 mil usuários: nenhum dos dois);
 *  · pioneirismo só com atribuição à própria empresa;
 *  · modelo, dimensões e especificações do veículo só com confirmação do cliente;
 *  · foto de cliente só com autorização: as selfies com passageiros do site antigo ficam de fora;
 *  · nada de diagnóstico ou dado médico no formulário.
 */

export type Foto = { src: string; alt: string; largura: number; altura: number };

export const EMPRESA = {
  nome: "Exclusivo Táxi Cadeirante",
  desde: 2016,
  /** Só dígitos com DDI e DDD. Conferido com o link do site antigo e com o adesivo dos carros. */
  whatsapp: "5551997025543",
  whatsapp2: "5551992211301",
  email: "contato@exclusivotaxicadeirante.com.br",
  endereco: { rua: "Av. Independência, 155", bairro: "Centro", cidade: "Porto Alegre", uf: "RS", cep: "90035-074" },
  horarios: [
    { dias: "Segunda a sexta", como: "Atendimento 24h" },
    { dias: "Sábados, domingos e feriados", como: "Com agendamento" },
  ],
  pagamento: ["Dinheiro", "Pix", "Cartão de débito", "Cartão de crédito"],
  instagram: "https://www.instagram.com/exclusivo_cadeirante",
  facebook: "https://www.facebook.com/people/Exclusivo-Cadeirante/61563020445517/",
  siteOficial: "https://exclusivotaxicadeirante.com.br/",
  depoimentosFonte: "https://exclusivotaxicadeirante.com.br/depoimentos/",
  privacidade: "https://exclusivotaxicadeirante.com.br/politica-de-privacidade-e-protecao-de-dados/",
} as const;

export const AREA = {
  base: "Porto Alegre, Rio Grande do Sul",
  principal: ["Porto Alegre", "Região Metropolitana"],
  programadas: ["Serra Gaúcha", "Litoral Norte", "Outros municípios do RS, sob consulta"],
};

const F = (src: string, alt: string, largura: number, altura: number): Foto => ({ src: `/images/site-taxi/${src}.jpg`, alt, largura, altura });

/** Frota atual (fotos do cliente). */
export const FOTOS = {
  frente: F("veiculo-frente", "Táxi branco da Exclusivo Táxi Cadeirante, visto de frente, estacionado em uma garagem coberta", 1080, 1080),
  lateral: F("veiculo-lateral", "Lateral do táxi adaptado, com a faixa vermelha dos táxis de Porto Alegre e o símbolo de acessibilidade na porta", 1600, 738),
  rampa: F("veiculo-rampa", "Táxi visto por trás, com a tampa traseira aberta e a rampa de acesso apoiada na calçada", 1080, 1080),
  acesso: F("veiculo-acesso", "Porta traseira aberta e rampa estendida até o chão, vista de frente", 1080, 1080),
  assoalho: F("veiculo-assoalho", "Detalhe da rampa e do assoalho por onde a cadeira de rodas entra no veículo", 1080, 1080),
  traseira: F("veiculo-traseira", "Traseira do táxi adaptado fechada, com o símbolo de acessibilidade, estacionado em uma garagem", 899, 1599),
  recolhida: F("veiculo-rampa-recolhida", "Rampa recolhida junto ao para-choque traseiro do veículo", 1080, 1080),
  embarque: F("veiculo-embarque", "Passageira em cadeira de rodas, de costas, diante da rampa aberta do táxi para embarcar", 900, 1600),
  frota: F("frota", "Três táxis brancos da frota estacionados lado a lado em um pátio arborizado", 1559, 942),
  patio: F("frota-patio", "Veículos da frota estacionados em um pátio de Porto Alegre", 1600, 760),
};

/**
 * A bordo do veículo atual (pasta "fotos" do cliente, dez/2026): selfies do motorista com passageiros.
 * Sem nomes: não identificamos ninguém. Publicação depende da autorização de imagem dos passageiros,
 * a cargo do cliente que enviou as fotos para o site.
 */
const AB = (n: string, alt: string) => F(`a-bordo-${n}`, alt, 1600, 900);
export const A_BORDO = {
  tres: AB("01", "Motorista ao volante e três passageiras sorrindo no veículo adaptado"),
  casal: AB("02", "Motorista ao volante e dois passageiros sentados no banco traseiro"),
  grupo: AB("03", "Motorista e passageiras a bordo, uma delas fazendo sinal de paz"),
  senhora: AB("04", "Motorista ao volante e, ao fundo, uma passageira idosa com acompanhante"),
  dupla: AB("05", "Motorista ao volante e dois passageiros no banco de trás"),
  cabine: AB("06", "Interior do veículo: motorista à frente e dois passageiros nos bancos traseiros"),
};

/** Arquivo de viagens publicado no site oficial: mostram o veículo anterior da empresa. */
export const ARQUIVO = {
  serra: F("viagem-serra", "Táxi laranja da empresa em uma estrada de serra, com montanhas ao fundo", 1350, 1800),
  gramado: F("viagem-gramado", "Táxi da empresa estacionado diante de uma igreja de pedra decorada para o Natal, na Serra Gaúcha", 1350, 1800),
  natal: F("viagem-natal", "Táxi da empresa à noite, em frente a uma cúpula iluminada de evento de Natal", 1350, 1800),
  novaPetropolis: F("viagem-nova-petropolis", "Táxi da empresa à noite ao lado do letreiro de Nova Petrópolis", 1350, 1800),
  rioPardo: F("viagem-rio-pardo", "Táxi da empresa estacionado no gramado ao lado do letreiro de Rio Pardo", 1600, 1200),
  igreja: F("viagem-igreja", "Táxi da empresa estacionado diante de uma igreja, sob céu azul", 1350, 1800),
};

/**
 * Avaliações do Google reproduzidas na página Depoimentos do site oficial. Trechos do texto original:
 * só foram corrigidos espaços, pontuação e acentos óbvios, e marcados com […] os cortes (inclusive os
 * nomes de motoristas, que não identificamos). Sem notas nem estrelas.
 */
export const DEPOIMENTOS = [
  { autor: "Kenia Cajal", tema: "Atendimento", texto: "Atendimento excelente! Respondeu na hora quando entrei em contato para buscar meu pai no hospital São Lucas da PUC. […] Foi super educado, prestativo, atencioso e cuidadoso." },
  { autor: "Taty Gonçalves", tema: "Segurança", texto: "Foi a primeira vez que usamos, nossa gente, uma experiência incrível, motoristas super educados, o carro limpo e o mais importante super seguro: a minha filha, que é cadeirante, ficou super segura." },
  { autor: "Lucianne dos Santos", tema: "Cuidado com idosos", texto: "Ótimo atendimento, muito atencioso, delicado ao tratar com idoso, gentil com os familiares. Excelente em todos os ângulos." },
  { autor: "Leonice Tiede de Souza", tema: "Pontualidade", texto: "Pontual, calmo, atencioso e cordial […], recomendo sim e voltarei a usar." },
  { autor: "Vera Regina Tafernaberri", tema: "Segurança", texto: "Muito atencioso, cuidadoso e educado e com toda segurança e preço justo pelo serviço prestado. Super recomendo." },
  { autor: "Andreia Lara", tema: "Pontualidade", texto: "Foi super gentil […], um trabalho com excelência, pontual no horário." },
  { autor: "Juliana Butkus", tema: "Conforto", texto: "Muito prestativo e amável. Adoramos o serviço e o atendimento." },
];

export const ROTA = "/site/taxi";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

// ───────────────────────────── Formulário → WhatsApp ─────────────────────────────

export type Pedido = {
  origem: string;
  destino: string;
  data: string;
  horario: string;
  acompanhantes: string;
  embarque: string;
  observacoes: string;
};

export const PEDIDO_VAZIO: Pedido = { origem: "", destino: "", data: "", horario: "", acompanhantes: "", embarque: "", observacoes: "" };

const dataBr = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Mensagem estruturada que o passageiro revisa e envia. Sem campos médicos. */
export function montarMensagem(p: Pedido) {
  const linhas = [
    "Olá! Gostaria de solicitar um orçamento de transporte.",
    "",
    `Origem: ${p.origem.trim()}`,
    `Destino: ${p.destino.trim()}`,
    `Data: ${dataBr(p.data)}`,
    `Horário: ${p.horario}`,
  ];
  if (p.acompanhantes) linhas.push(`Acompanhantes: ${p.acompanhantes}`);
  const emb = p.embarque.trim();
  if (emb) linhas.push(`Embarque: ${emb}`);
  const obs = p.observacoes.trim();
  if (obs) linhas.push("", `Observações: ${obs}`);
  return linhas.join("\n");
}

export const MENSAGEM_PADRAO = "Olá! Gostaria de agendar um transporte acessível.";

export const linkWhatsapp = (mensagem: string = MENSAGEM_PADRAO, numero: string = EMPRESA.whatsapp) => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

export const linkTelefone = (numero: string = EMPRESA.whatsapp) => `tel:+${numero}`;

/** "5551999999999" → "(51) 99999-9999". */
export function telefoneLegivel(numero: string) {
  const d = numero.replace(/^55/, "");
  const m = /^(\d{2})(\d{4,5})(\d{4})$/.exec(d);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : numero;
}
