import { IMG, type Midia, type Video } from "./data";

/**
 * ESTUDOS de prospecção — a camada personalizada de cada proposta em
 * `/proposta/restaurantes/<slug>`. A estrutura comercial (entregáveis, investimento, simulador,
 * processo) continua vindo de `config.ts`; aqui mora só o que é específico de cada restaurante:
 * leitura do perfil, sugestões de bio/fixados/destaques, formatos audiovisuais e oportunidades.
 *
 * REGRAS (valem para qualquer estudo novo):
 *  - Só informações públicas e verificáveis (site oficial, imprensa, guias). Nada de faturamento,
 *    ticket médio, público ou "problemas" presumidos. Sem reunião ou contrato apresentados como fatos.
 *  - Nome de chef só quando mais de uma fonte pública confirma; senão, "o chef" / "a cozinha".
 *  - Dados do Instagram (seguidores etc.) só quando vieram de uma captura real enviada pelo time.
 *  - As imagens do conceito de feed são produções da Procreating, rotuladas como ilustrativas.
 *  - Formatos são POSSIBILIDADES criativas; a quantidade contratada segue `oferta` (config.ts).
 */

export type RefId = "pascoal" | "provocateur";

export type Formato = {
  titulo: string;
  conceito: string;
  formato: string;
  objetivo: string;
  cenas: string[];
  /** Perguntas-guia (nunca falas prontas para o chef). */
  abordagens?: string[];
  ref?: RefId;
};

export type Oportunidade = { titulo: string; identificamos: string; trabalhar: string[] };

export type Estudo = {
  /** Identificação curta do hero: "PROCREATING CO. | <rotulo>". */
  rotulo: string;
  instagram: string | null;
  local: string;
  segmento: string;
  capa: { titulo: string; sub: string };
  perfil: {
    /** Só com captura real do perfil. */
    dados: { valor: string; rotulo: string }[];
    destaquesAtuais: string[];
    leitura: string;
    jaFunciona: string[];
    desenvolver: string[];
  };
  bio: string[];
  fixados: [{ titulo: string; desc: string }, { titulo: string; desc: string }, { titulo: string; desc: string }];
  destaques: string[];
  notaDestaques?: string;
  /** 9 imagens do conceito de feed (produções da Procreating, ilustrativas). */
  conceito: Midia[];
  formatos: Formato[];
  oportunidades: Oportunidade[];
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// Referências audiovisuais obrigatórias (trabalhos reais da Procreating)
// ────────────────────────────────────────────────────────────────────────────────────────────

/** "Entrevista com Pascoal." — mesmo arquivo de `data/pascoal/videos.ts` (bucket R2 da Pascoal). */
const PASCOAL: Video = {
  src: "https://pub-925b76414c3f40558af2fc11a5d46fb4.r2.dev/V%C3%ADdeo%20de%20Rede%20Social%2001%20%28Nosso%20processo%20de%20produ%C3%A7%C3%A3o%20%7BHorizontal%29.mp4",
  poster: "/images/gallery/video-01-horizontal.jpg",
  titulo: "Pascoal · entrevista",
  origem: "autoral",
  formato: "horizontal",
};

/**
 * Provocateur — fica na pasta `portfolio/` do bucket pub-540ca…, que não pode ser listado.
 * Enquanto o nome exato do arquivo não for confirmado, `null` (o bloco não aparece; nada é
 * substituído por outro vídeo). Para ativar: `{ src, poster, titulo, origem: "autoral", formato }`.
 */
const PROVOCATEUR: Video | null = null;

export const REFERENCIAS: Record<RefId, { video: Video | null; rotulo: string; formatoRef: string; nome: string }> = {
  pascoal: {
    video: PASCOAL,
    nome: "Pascoal — Entrevista",
    rotulo: "Formato documental",
    formatoRef: "Referência de formato: narrativa documental conduzida por entrevista.",
  },
  provocateur: {
    video: PROVOCATEUR,
    nome: "Provocateur — Produção Procreating Co.",
    rotulo: "Formato cinematográfico",
    formatoRef: "Referência de formato: cobertura cinematográfica de experiências e eventos.",
  },
};

// ────────────────────────────────────────────────────────────────────────────────────────────
// Estudos
// ────────────────────────────────────────────────────────────────────────────────────────────

const F = IMG;

export const ESTUDOS: Record<string, Estudo> = {
  // Fontes: lebistrot.com.br (site e página de eventos), captura do perfil enviada pelo time.
  lebistrot: {
    rotulo: "LE BISTROT",
    instagram: "lebistrotgourmet",
    local: "Praça Japão · Boa Vista · Porto Alegre",
    segmento: "Gastronomia contemporânea e internacional, desde 1999",
    capa: {
      titulo: "O Le Bistrot é uma experiência que começa antes da primeira garfada.",
      sub: "Uma proposta de posicionamento e produção audiovisual pensada para valorizar a gastronomia, a história e as experiências do Le Bistrot.",
    },
    perfil: {
      dados: [
        { valor: "19,9 mil", rotulo: "seguidores" },
        { valor: "1.375", rotulo: "publicações" },
      ],
      destaquesAtuais: ["Menu de Natal", "Contatos", "Eventos", "Cardápio", "Localização", "Alertas sobre golpes"],
      leitura:
        "Um perfil ativo, com audiência construída e comunicação sazonal: pratos, sobremesas, conteúdos com um profissional da casa e as opções do período de dezembro.",
      jaFunciona: ["Audiência construída", "Presença constante", "Comunicação sazonal", "Destaques úteis para quem quer reservar"],
      desenvolver: [
        "Maior consistência estética entre as publicações.",
        "Capas mais editoriais.",
        "Conteúdos cinematográficos sobre a experiência da casa.",
        "Maior valorização da história e da autoridade gastronômica.",
        "Comunicação específica para eventos.",
        "Melhor direcionamento das publicações fixadas.",
      ],
    },
    bio: ["Gastronomia contemporânea desde 1999.", "Almoços, jantares e eventos.", "Praça Japão | Porto Alegre.", "Reservas e eventos ↓"],
    fixados: [
      { titulo: "Conheça o Le Bistrot", desc: "Vídeo cinematográfico apresentando a casa, sua identidade, seu ambiente e a experiência gastronômica." },
      { titulo: "A gastronomia", desc: "A cozinha, os pratos, os ingredientes, as técnicas e a autoridade gastronômica." },
      { titulo: "Eventos", desc: "A estrutura do Le Bistrot para celebrações sociais e corporativas." },
    ],
    destaques: ["A Casa", "Gastronomia", "Cardápio", "Eventos", "Reservas", "Localização"],
    notaDestaques: "Os destaques sazonais e o alerta sobre golpes continuam quando necessários. Capas com uma identidade visual única, respeitando a marca existente.",
    conceito: [F.salaoNoite, F.massaFresca, F.jantarVelas, F.cozinhaAberta, F.mesaPosta, F.drinkEspuma, F.areaExterna, F.pratosMesa, F.encontro],
    formatos: [
      {
        titulo: "A essência do Le Bistrot",
        conceito: "Desde 1999, uma história à mesa.",
        formato: "Vídeo institucional cinematográfico, com linguagem documental.",
        objetivo: "Apresentar a história, a essência, o ambiente e a identidade do Le Bistrot — sem cara de institucional corporativo.",
        cenas: ["Fachada", "Praça Japão", "Jardim", "Varandas", "Preparação do salão", "Organização das mesas", "Equipe", "Cozinha", "Finalização dos pratos", "Atendimento", "Clientes à mesa, mediante autorização"],
        ref: "pascoal",
      },
      {
        titulo: "Por trás do prato",
        conceito: "O conhecimento por trás de cada detalhe.",
        formato: "Entrevista curta com o chef, combinada com imagens cinematográficas da cozinha.",
        objetivo: "Construir autoridade gastronômica e comunicar os diferenciais técnicos da casa.",
        cenas: ["Escolha dos ingredientes", "Desenvolvimento de pratos", "Técnicas de preparo", "Defumação", "Flor de jambu", "Harmonizações", "Clássicos da casa", "Novidades do cardápio"],
        abordagens: [
          "O que faz um prato se tornar parte da identidade de um restaurante?",
          "Como nasce um prato no Le Bistrot?",
          "Por que utilizamos determinada técnica de preparo?",
          "O que existe por trás dos sabores que chegam à mesa?",
        ],
      },
      {
        titulo: "Uma experiência à mesa",
        conceito: "Do primeiro olhar à última garfada.",
        formato: "Vídeo sensorial e cinematográfico, com sound design.",
        objetivo: "Gerar desejo de conhecer e frequentar a casa — vendendo a experiência completa, não só closes de comida.",
        cenas: ["Ingredientes frescos", "Texturas e molhos", "Vapor", "Finalização", "Serviço do vinho", "Coquetéis autorais", "Sobremesas", "Luz natural do jardim", "Experiência noturna"],
      },
      {
        titulo: "Celebre no Le Bistrot",
        conceito: "Grandes momentos merecem uma mesa especial.",
        formato: "Vídeo cinematográfico direcionado à aquisição de clientes para eventos.",
        objetivo: "Apresentar a casa como espaço para celebrações sociais e corporativas — até 120 pessoas, espaços flexíveis e menus personalizados.",
        cenas: ["Preparação do espaço", "Montagem de mesas", "Decoração", "Recepção dos convidados", "Serviço de bebidas", "Interação entre convidados", "Atenção da equipe", "Diferentes configurações do ambiente"],
        ref: "provocateur",
      },
      {
        titulo: "Da cozinha à mesa",
        conceito: "Tudo o que acontece antes de servir.",
        formato: "Série contínua de bastidores.",
        objetivo: "Humanizar a comunicação, valorizar a equipe e mostrar o que o cliente não vê durante a visita.",
        cenas: ["Preparação da cozinha", "Organização dos ingredientes", "Preparação do salão", "Rotina da equipe", "Bastidores de eventos", "Menus personalizados"],
      },
    ],
    oportunidades: [
      {
        titulo: "História e autoridade",
        identificamos: "Uma trajetória desde 1999 e uma identidade gastronômica construída ao longo dos anos — um ativo importante de posicionamento.",
        trabalhar: ["Conteúdos documentais", "História da casa", "Entrevistas", "Identidade gastronômica", "Experiência da equipe", "Autoridade do chef"],
      },
      {
        titulo: "Percepção de valor",
        identificamos: "Gastronomia, ambiente, atendimento e localização compõem a experiência — e podem ser comunicados de maneira mais integrada.",
        trabalhar: ["Direção cinematográfica", "Fotografia gastronômica", "Valorização da arquitetura", "Atmosfera", "Identidade editorial", "Experiência de atendimento"],
      },
      {
        titulo: "Aquisição para eventos",
        identificamos: "Estrutura para eventos sociais e empresariais, com capacidade divulgada de até 120 pessoas e menus personalizados — uma frente com necessidades de comunicação próprias.",
        trabalhar: ["Vídeos específicos para eventos", "Comunicação da estrutura", "Possibilidades gastronômicas", "Conteúdos para cerimonialistas e organizadores", "Comunicação para empresas", "Materiais para apresentação comercial"],
      },
      {
        titulo: "Construção de desejo",
        identificamos: "O ambiente, o momento, a companhia e a experiência também influenciam a escolha de um restaurante.",
        trabalhar: ["Experiências à mesa", "Almoços e jantares", "Celebrações e encontros", "Harmonizações", "Conteúdos sensoriais"],
      },
      {
        titulo: "Estratégia de distribuição",
        identificamos: "Cada captação pode virar ativos para diferentes canais, e não apenas para o feed.",
        trabalhar: ["Reels e Stories", "Publicações fixadas", "Site institucional", "Apresentações comerciais", "Materiais para eventos", "Campanhas sazonais"],
      },
    ],
  },

  // Fontes: Jornal do Comércio (06/2024 e 07/2026), CNN Brasil ("Onde os chefs comem?").
  lunico: {
    rotulo: "L'UNICO",
    instagram: "lunicorestaurante",
    local: "São João · Porto Alegre",
    segmento: "Cozinha ítalo-gaúcha autoral",
    capa: {
      titulo: "A Itália e o Sul do Brasil à mesma mesa.",
      sub: "Uma proposta de posicionamento e produção audiovisual para contar a cozinha autoral do L'unico — de onde ela vem e por que ela é única.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Uma casa recente com uma história rara: o chef Alex Corrêa voltou ao Brasil depois de mais de 20 anos cozinhando fora, e abriu um restaurante de cardápio autoral, sazonal, que une a Itália aos sabores do Sul. O Instagram também é o canal de reservas.",
      jaFunciona: ["Cardápio autoral e sazonal", "A trajetória internacional do chef", "Jantares e brunch como dois momentos distintos"],
      desenvolver: [
        "Contar a trajetória do chef como fio condutor da marca.",
        "Explicar o conceito ítalo-gaúcho em imagens, não só em legendas.",
        "Separar a comunicação do jantar e a do brunch.",
        "Mostrar a sazonalidade: o que muda e por quê.",
        "Fixados que levem direto à reserva.",
      ],
    },
    bio: ["Cozinha ítalo-gaúcha autoral.", "Jantares de terça a sábado · brunch aos sábados.", "São João | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O L'unico", desc: "Quem é o chef, de onde vem a cozinha e o que é ítalo-gaúcho na prática." },
      { titulo: "A estação", desc: "O cardápio atual e os ingredientes que definem esta temporada." },
      { titulo: "Jantar & brunch", desc: "Os dois jeitos de viver a casa, e como reservar cada um." },
    ],
    destaques: ["O Chef", "Cardápio", "Jantar", "Brunch", "Reservas", "Localização"],
    conceito: [F.massaFresca, F.fogo, F.jantarVelas, F.corte, F.pratoFundo, F.encontro, F.cozinhaAberta, F.loucas, F.salaoNoite],
    formatos: [
      {
        titulo: "Uma volta para casa",
        conceito: "Vinte anos cozinhando pelo mundo. Uma cozinha para chamar de sua.",
        formato: "Mini-documentário conduzido por entrevista com o chef.",
        objetivo: "Transformar a trajetória do chef na história da marca — a origem do nome e do conceito.",
        cenas: ["Chegada à casa", "Mise en place", "Mãos na massa", "Caderno de receitas", "Primeiro serviço da noite", "Salão se enchendo"],
        ref: "pascoal",
      },
      {
        titulo: "Ítalo-gaúcho, na prática",
        conceito: "Onde a Itália encontra o Sul.",
        formato: "Série curta: um prato por episódio, da origem do ingrediente à mesa.",
        objetivo: "Tornar o conceito concreto — cada prato explica um encontro entre as duas cozinhas.",
        cenas: ["Ingrediente gaúcho", "Técnica italiana", "Preparo", "Empratamento", "Primeira garfada"],
        abordagens: ["O que é italiano e o que é gaúcho neste prato?", "Que ingrediente da estação inspirou esta receita?", "O que o chef aprendeu fora e trouxe para cá?"],
      },
      {
        titulo: "Noite no L'unico",
        conceito: "O jantar como acontecimento.",
        formato: "Vídeo sensorial e cinematográfico do serviço da noite.",
        objetivo: "Gerar desejo de reservar o jantar, comunicando atmosfera e cuidado.",
        cenas: ["Luz baixa", "Vinho sendo servido", "Massa finalizada", "Conversas à mesa", "Sobremesa", "Última taça"],
        ref: "provocateur",
      },
      {
        titulo: "Sábado de brunch",
        conceito: "Outro L'unico, à luz do dia.",
        formato: "Reel leve e luminoso, focado no brunch.",
        objetivo: "Apresentar o brunch a um público novo sem confundir com o posicionamento do jantar.",
        cenas: ["Luz natural", "Mesa compartilhada", "Pratos do brunch", "Café", "Movimento de sábado"],
      },
    ],
    oportunidades: [
      {
        titulo: "A história do chef como marca",
        identificamos: "A trajetória internacional do chef é pública e rara — e é o que diferencia a casa de outros italianos da cidade.",
        trabalhar: ["Documentário curto", "Entrevistas", "Bastidores da criação", "Autoridade do chef"],
      },
      {
        titulo: "Explicar o conceito",
        identificamos: "\"Ítalo-gaúcho\" é um conceito forte, mas precisa ser visto para ser entendido.",
        trabalhar: ["Série por prato", "Ingredientes locais", "Técnicas italianas", "Legendas editoriais"],
      },
      {
        titulo: "Dois públicos, duas comunicações",
        identificamos: "Jantar e brunch atendem momentos diferentes; o brunch foi lançado para alcançar um novo público.",
        trabalhar: ["Linhas editoriais separadas", "Destaques por ocasião", "Conteúdos para o fim de semana"],
      },
      {
        titulo: "Sazonalidade como pauta",
        identificamos: "Um cardápio sazonal gera assunto novo a cada estação.",
        trabalhar: ["Lançamentos de estação", "Ingredientes do momento", "Calendário editorial sazonal"],
      },
    ],
  },

  // Fontes: The World's 50 Best (Discovery), Folha de Pernambuco, Exame (100 Melhores), guias locais.
  capincho: {
    rotulo: "CAPINCHO",
    instagram: null,
    local: "Moinhos de Vento · Porto Alegre",
    segmento: "Cozinha do Sul e da fronteira",
    capa: {
      titulo: "O Capincho já é reconhecido pelo Brasil. Agora, ele merece ser sentido.",
      sub: "Uma proposta de posicionamento e produção audiovisual para traduzir em imagens a cozinha do Sul, as estações e o bar do Capincho.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Uma das casas mais reconhecidas de Porto Alegre: cozinha que celebra o Sul do Brasil e a fronteira com Argentina e Uruguai, cardápio que muda quatro vezes ao ano, presença no 50 Best Discovery e na lista dos 100 melhores restaurantes do Brasil da Exame — e um bar no andar de cima com coquetelaria autoral.",
      jaFunciona: ["Reconhecimento nacional e internacional", "Identidade regional clara", "Cardápio por estação", "Coquetelaria autoral"],
      desenvolver: [
        "Transformar cada troca de estação em um lançamento audiovisual.",
        "Dar ao bar uma linguagem visual própria.",
        "Mostrar de onde vêm os ingredientes e quem os produz.",
        "Traduzir os prêmios em experiência, e não só em selos.",
        "Uma estética consistente entre restaurante e bar.",
      ],
    },
    bio: ["Cozinha do Sul e da fronteira.", "Cardápio por estação · bar no andar de cima.", "Moinhos de Vento | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O Capincho", desc: "A cozinha do Sul, a fronteira e o que o reconhecimento significa para a casa." },
      { titulo: "A estação", desc: "O cardápio atual, seus ingredientes e os pratos que permanecem." },
      { titulo: "O bar", desc: "A coquetelaria autoral do andar de cima, com linguagem própria." },
    ],
    destaques: ["A Casa", "Estação", "Bar", "Ingredientes", "Reservas", "Localização"],
    conceito: [F.fogo, F.drinkEspuma, F.pratosMesa, F.ingrediente, F.salaoNoite, F.xarope, F.corte, F.jantarVelas, F.castanhas],
    formatos: [
      {
        titulo: "Cozinha de fronteira",
        conceito: "O Sul que não cabe em um só país.",
        formato: "Documentário curto conduzido por entrevista com o chef Marcelo Schambeck.",
        objetivo: "Contar a ideia da casa — o Sul do Brasil e a fronteira com Argentina e Uruguai — pela voz de quem a criou.",
        cenas: ["Produtores e ingredientes", "Fogo e brasa", "Cozinha em serviço", "Empratamento", "Salão"],
        ref: "pascoal",
      },
      {
        titulo: "Quatro estações",
        conceito: "Cada estação, um novo Capincho.",
        formato: "Vídeo de lançamento a cada troca de cardápio.",
        objetivo: "Transformar a sazonalidade em acontecimento e motivo para voltar.",
        cenas: ["Ingredientes da estação", "Testes de cozinha", "Pratos novos", "Pratos que permanecem"],
        abordagens: ["O que a estação trouxe de novo?", "Por que este prato fica de uma estação para a outra?"],
      },
      {
        titulo: "Lá em cima",
        conceito: "O bar como um destino.",
        formato: "Vídeo cinematográfico noturno da coquetelaria autoral.",
        objetivo: "Posicionar o bar com identidade própria, para quem vem só pelo drink.",
        cenas: ["Preparo dos drinks", "Gelo e luz", "Balcão", "Conversas", "Música", "Fim de noite"],
        ref: "provocateur",
      },
      {
        titulo: "Da origem à mesa",
        conceito: "Quem está por trás de cada ingrediente.",
        formato: "Série de bastidores com produtores e equipe.",
        objetivo: "Dar rosto à cadeia que sustenta a cozinha regional.",
        cenas: ["Produtor", "Recebimento", "Preparo", "Serviço"],
      },
    ],
    oportunidades: [
      {
        titulo: "Prêmio vira experiência",
        identificamos: "O reconhecimento já existe; o desafio é fazer quem ainda não foi sentir o porquê.",
        trabalhar: ["Conteúdos sensoriais", "Direção cinematográfica", "Narrativa da casa"],
      },
      {
        titulo: "Sazonalidade como calendário",
        identificamos: "Quatro cardápios por ano criam quatro grandes momentos de comunicação.",
        trabalhar: ["Lançamentos de estação", "Calendário editorial", "Fotografia de cardápio"],
      },
      {
        titulo: "O bar com voz própria",
        identificamos: "A coquetelaria autoral do andar de cima atrai um público e um horário diferentes.",
        trabalhar: ["Linha editorial do bar", "Conteúdo noturno", "Destaque próprio"],
      },
      {
        titulo: "Origem dos ingredientes",
        identificamos: "Uma cozinha regional se fortalece quando mostra quem produz.",
        trabalhar: ["Série com produtores", "Bastidores", "Autoridade gastronômica"],
      },
    ],
  },

  // Fontes: Guia da Semana, Wanderlog, Sympla (eventos da casa).
  peppo: {
    rotulo: "PEPPO CUCINA",
    instagram: null,
    local: "Moinhos de Vento · Porto Alegre",
    segmento: "Cozinha italiana em um casarão dos anos 1950",
    capa: {
      titulo: "Um casarão, luz de velas e a cozinha italiana como deve ser.",
      sub: "Uma proposta de posicionamento e produção audiovisual para comunicar a atmosfera, a carta de vinhos e os rituais do Peppo Cucina.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Um italiano de atmosfera: um casarão dos anos 1950 na Rua Dona Laura, ambiente à luz de velas, carta de vinhos reconhecida e rituais como o nhoque do dia 29 e os jantares harmonizados.",
      jaFunciona: ["Atmosfera única do casarão", "Carta de vinhos", "Rituais que geram recorrência", "Eventos harmonizados"],
      desenvolver: [
        "Fazer da arquitetura do casarão uma protagonista.",
        "Transformar o dia 29 em um evento aguardado todo mês.",
        "Comunicar a carta de vinhos com autoridade.",
        "Divulgar os jantares harmonizados antes, e não só durante.",
        "Uma estética noturna consistente.",
      ],
    },
    bio: ["Cozinha italiana em um casarão de 1950.", "Vinhos, jantares harmonizados e nhoque do dia 29.", "Moinhos de Vento | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O casarão", desc: "A casa, sua história e a atmosfera à luz de velas." },
      { titulo: "A carta", desc: "Os vinhos e como eles conversam com a cozinha." },
      { titulo: "Dia 29", desc: "O ritual do nhoque, explicado e celebrado." },
    ],
    destaques: ["A Casa", "Cardápio", "Vinhos", "Dia 29", "Harmonizados", "Reservas"],
    conceito: [F.jantarVelas, F.salaoNoite, F.massaFresca, F.mesaPosta, F.loucas, F.detalheMesa, F.encontro, F.pratoFundo, F.azulejos],
    formatos: [
      {
        titulo: "A casa da Dona Laura",
        conceito: "Uma casa com história serve mais do que pratos.",
        formato: "Documentário curto conduzido por entrevista com quem faz a casa.",
        objetivo: "Contar a história do casarão e do restaurante, criando vínculo e memória.",
        cenas: ["Fachada", "Detalhes arquitetônicos", "Velas sendo acesas", "Salão", "Cozinha", "Primeiros clientes"],
        ref: "pascoal",
      },
      {
        titulo: "Dia 29",
        conceito: "Um ritual que se repete todo mês.",
        formato: "Reel recorrente sobre o nhoque da sorte.",
        objetivo: "Transformar a tradição em um compromisso mensal na agenda do público.",
        cenas: ["Massa sendo feita", "Nhoque sendo cortado", "Molho", "Nota sob o prato", "Mesa cheia"],
      },
      {
        titulo: "À luz de velas",
        conceito: "O jantar como experiência.",
        formato: "Vídeo sensorial e cinematográfico de uma noite na casa.",
        objetivo: "Vender a atmosfera completa — luz, vinho, conversa e cozinha.",
        cenas: ["Vinho sendo decantado", "Taças", "Pratos à mesa", "Conversas", "Sobremesa"],
        ref: "provocateur",
      },
      {
        titulo: "Harmonizados",
        conceito: "Cada prato, um vinho, uma história.",
        formato: "Série de divulgação dos jantares harmonizados.",
        objetivo: "Vender os eventos com antecedência, com conteúdo que mostra o que acontece na noite.",
        cenas: ["Seleção dos vinhos", "Menu sendo testado", "Mesa montada", "Serviço"],
        abordagens: ["Por que este vinho com este prato?", "O que torna este jantar diferente de uma noite comum?"],
      },
    ],
    oportunidades: [
      {
        titulo: "Arquitetura como ativo",
        identificamos: "Poucos restaurantes da cidade têm um casarão dos anos 1950 como cenário.",
        trabalhar: ["Fotografia de arquitetura", "Detalhes", "Atmosfera noturna"],
      },
      {
        titulo: "Rituais que geram recorrência",
        identificamos: "O nhoque do dia 29 e os jantares harmonizados já são motivos para voltar.",
        trabalhar: ["Conteúdo recorrente", "Divulgação antecipada", "Calendário de eventos"],
      },
      {
        titulo: "Autoridade em vinhos",
        identificamos: "A carta de vinhos é citada como diferencial da casa.",
        trabalhar: ["Conteúdos sobre a carta", "Harmonizações", "Serviço do vinho"],
      },
      {
        titulo: "Construção de desejo",
        identificamos: "O ambiente à luz de velas é o tipo de experiência que se escolhe para ocasiões especiais.",
        trabalhar: ["Datas especiais", "Jantares a dois", "Celebrações"],
      },
    ],
  },

  // Fontes: delivery oficial (Delivery Direto), Rappi, Restaurant Guru. Endereço não confirmado → não citado.
  kampeki: {
    rotulo: "KAMPEKI SUSHI",
    instagram: null,
    local: "Porto Alegre",
    segmento: "Culinária japonesa",
    capa: {
      titulo: "O cuidado do Kampeki começa muito antes do pedido chegar.",
      sub: "Uma proposta de posicionamento e produção audiovisual para mostrar o preparo, o cuidado e a qualidade por trás de cada peça.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Uma operação japonesa forte no delivery em Porto Alegre, com avaliações que destacam a qualidade e o cuidado com cada pedido — da montagem à embalagem.",
      jaFunciona: ["Qualidade reconhecida nas avaliações", "Cuidado com a embalagem", "Canal de delivery próprio"],
      desenvolver: [
        "Mostrar o preparo que o cliente de delivery nunca vê.",
        "Dar rosto aos sushimen.",
        "Fotografia consistente das peças e combinados.",
        "Comunicar o cuidado com a embalagem como diferencial.",
        "Fixados que levem direto ao pedido.",
      ],
    },
    bio: ["Culinária japonesa feita com cuidado.", "Peça pelo delivery oficial.", "Porto Alegre.", "Faça seu pedido ↓"],
    fixados: [
      { titulo: "Quem prepara", desc: "Os sushimen, a bancada e o cuidado com cada peça." },
      { titulo: "O cardápio", desc: "Os combinados e as peças da casa, fotografados de perto." },
      { titulo: "Do balcão à sua casa", desc: "A montagem, a embalagem e o pedido chegando." },
    ],
    destaques: ["Cardápio", "Combinados", "Bastidores", "Pedidos", "Avaliações", "Horários"],
    conceito: [F.corte, F.ingrediente, F.detalheMesa, F.cozinhaAberta, F.loucas, F.degustacao, F.castanhas, F.pratosMesa, F.mesaPosta],
    formatos: [
      {
        titulo: "Quem prepara",
        conceito: "Cada peça tem uma mão por trás.",
        formato: "Mini-documentário conduzido por entrevista com a equipe.",
        objetivo: "Humanizar a marca e mostrar o conhecimento técnico de quem prepara.",
        cenas: ["Corte do peixe", "Arroz", "Montagem", "Bancada", "Entrevista"],
        ref: "pascoal",
      },
      {
        titulo: "Precisão",
        conceito: "O detalhe que se vê de perto.",
        formato: "Vídeo sensorial em macro da preparação.",
        objetivo: "Gerar desejo e transmitir qualidade e frescor.",
        cenas: ["Lâmina", "Peixe", "Arroz", "Finalização", "Maçarico"],
        ref: "provocateur",
      },
      {
        titulo: "Do balcão à sua casa",
        conceito: "O cuidado que chega junto.",
        formato: "Reel do caminho do pedido.",
        objetivo: "Transformar a embalagem e a entrega em argumento de escolha.",
        cenas: ["Montagem", "Embalagem", "Itens separados", "Entrega", "Abertura do pedido"],
      },
      {
        titulo: "O combinado da semana",
        conceito: "Um motivo novo para pedir.",
        formato: "Série curta de destaques do cardápio.",
        objetivo: "Manter frequência de compra com novidade constante.",
        cenas: ["Peças em destaque", "Montagem", "Apresentação final"],
      },
    ],
    oportunidades: [
      {
        titulo: "Mostrar o invisível",
        identificamos: "No delivery, o cliente nunca vê o preparo — e é ali que está a qualidade.",
        trabalhar: ["Bastidores", "Preparo em macro", "Equipe"],
      },
      {
        titulo: "Embalagem como diferencial",
        identificamos: "Avaliações públicas destacam o cuidado com a separação e a embalagem dos itens.",
        trabalhar: ["Conteúdo de montagem", "Experiência de abertura", "Prova social"],
      },
      {
        titulo: "Frequência de pedido",
        identificamos: "Delivery depende de lembrança e de motivos novos para pedir.",
        trabalhar: ["Destaques semanais", "Calendário editorial", "Stories de pedido"],
      },
      {
        titulo: "Estratégia de distribuição",
        identificamos: "O mesmo material pode servir ao Instagram e às plataformas de pedido.",
        trabalhar: ["Fotos de cardápio", "Reels", "Capas para apps de delivery"],
      },
    ],
  },

  // Fontes: Revista Sabores do Sul, Tripadvisor, Restaurant Guru, páginas oficiais no Facebook.
  sushilab: {
    rotulo: "SUSHI LAB",
    instagram: null,
    local: "Auxiliadora · Porto Alegre",
    segmento: "Oriental premium por Cris Meotti",
    capa: {
      titulo: "Um laboratório de sabores orientais, assinado por quem cria.",
      sub: "Uma proposta de posicionamento e produção audiovisual para comunicar a autoria, o menu degustação e o espaço intimista do Sushi Lab.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Um espaço intimista que reúne diferentes cozinhas orientais, com menu à la carte e degustação, avaliações muito altas e uma nova fase mais premium e contemporânea — \"Gastronomic por Cris Meotti\".",
      jaFunciona: ["Autoria do chef no nome", "Avaliações muito altas", "Menu degustação", "Espaço intimista"],
      desenvolver: [
        "Comunicar a nova fase premium com uma estética à altura.",
        "Fazer do menu degustação um conteúdo próprio.",
        "Mostrar a amplitude das cozinhas orientais, além do sushi.",
        "Dar protagonismo à autoria do chef.",
        "Transformar as avaliações em experiência visível.",
      ],
    },
    bio: ["Oriental premium por Cris Meotti.", "Menu degustação e à la carte.", "Auxiliadora | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O Lab", desc: "A proposta da casa e a nova fase, pela voz do chef." },
      { titulo: "O degustação", desc: "Os passos do menu, um a um." },
      { titulo: "O espaço", desc: "A experiência intimista, do balcão à mesa." },
    ],
    destaques: ["O Chef", "Degustação", "Cardápio", "O Espaço", "Reservas", "Localização"],
    conceito: [F.detalheMesa, F.corte, F.jantarVelas, F.loucas, F.drink, F.cozinhaAberta, F.ingrediente, F.salaoNoite, F.degustacao],
    formatos: [
      {
        titulo: "O Lab",
        conceito: "Onde a técnica encontra a curiosidade.",
        formato: "Documentário curto conduzido por entrevista com o chef.",
        objetivo: "Apresentar a autoria e a nova fase da casa com profundidade.",
        cenas: ["Bancada", "Testes", "Ingredientes", "Empratamento", "Salão"],
        ref: "pascoal",
      },
      {
        titulo: "Passo a passo do degustação",
        conceito: "Uma sequência pensada do início ao fim.",
        formato: "Série curta: um passo por vídeo.",
        objetivo: "Vender o menu degustação mostrando a construção da experiência.",
        cenas: ["Cada etapa", "Serviço à mesa", "Explicação do prato", "Reação"],
        abordagens: ["Por que este passo vem antes do próximo?", "Que cozinha oriental inspirou este prato?"],
      },
      {
        titulo: "Noite no Lab",
        conceito: "Intimista por natureza.",
        formato: "Vídeo sensorial e cinematográfico do serviço.",
        objetivo: "Comunicar a atmosfera e gerar desejo de reservar.",
        cenas: ["Luz baixa", "Balcão", "Drinks", "Pratos", "Conversas"],
        ref: "provocateur",
      },
      {
        titulo: "Além do sushi",
        conceito: "O Oriente inteiro em um cardápio.",
        formato: "Reels por cozinha: tailandesa, japonesa e outras referências da casa.",
        objetivo: "Ampliar a percepção do cardápio para além do sushi.",
        cenas: ["Pratos tailandeses", "Risotos", "Peças especiais", "Finalização"],
      },
    ],
    oportunidades: [
      {
        titulo: "Autoria como posicionamento",
        identificamos: "O nome do chef já faz parte da marca — a comunicação pode tornar essa autoria visível.",
        trabalhar: ["Entrevistas", "Bastidores da criação", "Autoridade do chef"],
      },
      {
        titulo: "Nova fase premium",
        identificamos: "A casa vive uma fase mais premium e contemporânea, que pede uma estética à altura.",
        trabalhar: ["Direção de arte", "Fotografia editorial", "Identidade de feed"],
      },
      {
        titulo: "O degustação como produto",
        identificamos: "O menu degustação é uma experiência completa e pode ser vendido como tal.",
        trabalhar: ["Série por etapa", "Datas especiais", "Reservas"],
      },
      {
        titulo: "Prova social em imagem",
        identificamos: "As avaliações públicas são muito altas; a experiência que as gera ainda pode ser mais mostrada.",
        trabalhar: ["Momentos reais à mesa", "Conteúdos sensoriais", "Stories de serviço"],
      },
    ],
  },

  // Fontes: Jornal do Comércio (01/2025 e 11/2025).
  daikosen: {
    rotulo: "DAIKÔ SEN",
    instagram: null,
    local: "Terraço do Pontal Shopping · Cristal · Porto Alegre",
    segmento: "Cozinha japonesa clássica encontra a brasa gaúcha",
    capa: {
      titulo: "Quando a tradição japonesa encontra a brasa.",
      sub: "Uma proposta de posicionamento e produção audiovisual para comunicar o fogo, a técnica e a vista do Daikô Sen.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "A casa mais autoral da rede Daikô: fica no terraço do Pontal Shopping e une a gastronomia japonesa clássica à cultura gaúcha por meio da brasa — com pratos como a Gaita de Atum.",
      jaFunciona: ["Conceito claro e único", "A força de uma rede consolidada", "Localização com vista", "Pratos-assinatura"],
      desenvolver: [
        "Diferenciar o Sen das outras casas da rede.",
        "Fazer do fogo o protagonista visual.",
        "Mostrar o terraço e o pôr do sol do Guaíba.",
        "Explicar pratos-assinatura como a Gaita de Atum.",
        "Uma estética própria, mais autoral.",
      ],
    },
    bio: ["Cozinha japonesa clássica + brasa gaúcha.", "Uma casa Daikô.", "Terraço do Pontal | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O Sen", desc: "O conceito da casa: tradição japonesa, fogo e cultura gaúcha." },
      { titulo: "A brasa", desc: "As técnicas e os pratos que só existem aqui." },
      { titulo: "O terraço", desc: "A vista, o fim de tarde e a noite no Pontal." },
    ],
    destaques: ["O Sen", "Brasa", "Cardápio", "Terraço", "Reservas", "Localização"],
    conceito: [F.fogo, F.corte, F.salaoNoite, F.detalheMesa, F.drink, F.cozinhaAberta, F.ingrediente, F.jantarVelas, F.loucas],
    formatos: [
      {
        titulo: "Fogo e tradição",
        conceito: "Dois mundos, uma mesma chama.",
        formato: "Documentário curto conduzido por entrevista com o chef.",
        objetivo: "Explicar o conceito da casa pela voz de quem o criou.",
        cenas: ["Brasa sendo acesa", "Peixe", "Técnicas clássicas", "Grelha", "Empratamento"],
        ref: "pascoal",
      },
      {
        titulo: "A Gaita de Atum",
        conceito: "Um prato que conta a casa.",
        formato: "Série curta: um prato-assinatura por episódio.",
        objetivo: "Transformar pratos-assinatura em razões para conhecer o Sen.",
        cenas: ["Ingrediente", "Corte", "Brasa", "Montagem", "Mesa"],
        abordagens: ["O que a brasa muda em uma técnica japonesa?", "De onde veio a ideia deste prato?"],
      },
      {
        titulo: "Fim de tarde no terraço",
        conceito: "A vista também está no cardápio.",
        formato: "Vídeo sensorial e cinematográfico do pôr do sol à noite.",
        objetivo: "Vender a experiência completa, com a localização como diferencial.",
        cenas: ["Luz dourada", "Drinks", "Mesas no terraço", "Brasa à noite", "Salão cheio"],
        ref: "provocateur",
      },
      {
        titulo: "Por trás da brasa",
        conceito: "Tudo o que acontece antes do fogo.",
        formato: "Série contínua de bastidores.",
        objetivo: "Humanizar a equipe e mostrar a técnica.",
        cenas: ["Preparação da cozinha", "Mise en place", "Rotina da equipe", "Serviço"],
      },
    ],
    oportunidades: [
      {
        titulo: "Identidade própria dentro da rede",
        identificamos: "O Sen tem um conceito diferente das outras casas Daikô — a comunicação pode deixar isso evidente.",
        trabalhar: ["Linha visual própria", "Narrativa do conceito", "Fixados dedicados"],
      },
      {
        titulo: "O fogo como assinatura",
        identificamos: "A brasa aplicada à cozinha japonesa clássica é visualmente forte e pouco comum.",
        trabalhar: ["Direção cinematográfica", "Conteúdos de técnica", "Pratos-assinatura"],
      },
      {
        titulo: "Localização como experiência",
        identificamos: "O terraço do Pontal oferece um cenário que a maioria dos restaurantes não tem.",
        trabalhar: ["Fim de tarde", "Atmosfera noturna", "Conteúdos de ambiente"],
      },
      {
        titulo: "Estratégia de distribuição",
        identificamos: "Os materiais servem ao Instagram, ao shopping e às campanhas da rede.",
        trabalhar: ["Reels", "Stories", "Materiais para o Pontal", "Campanhas sazonais"],
      },
    ],
  },

  // Fontes: Brasilturis (World Culinary Awards 2026), Jornal do Comércio, Wanderlog.
  isoj: {
    rotulo: "ISOJ NIKKEI",
    instagram: null,
    local: "Orla do Guaíba · Cais Embarcadero · Porto Alegre",
    segmento: "Cozinha nikkei e coquetelaria",
    capa: {
      titulo: "O melhor restaurante do Brasil em 2026 merece uma imagem à altura.",
      sub: "Uma proposta de posicionamento e produção audiovisual para comunicar a cozinha nikkei, a orla do Guaíba e a experiência do ISOJ.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Eleito o melhor restaurante do Brasil no World Culinary Awards 2026, o ISOJ une a cozinha japonesa e a peruana na orla do Guaíba, com duas unidades e uma sequência — a Junjo Nikkei — elogiada pelo público.",
      jaFunciona: ["Reconhecimento internacional recente", "Conceito nikkei bem definido", "Localização na orla", "Sequência-assinatura"],
      desenvolver: [
        "Transformar o prêmio em uma narrativa, e não só em um anúncio.",
        "Explicar o que é nikkei para quem ainda não conhece.",
        "Fazer da orla e do pôr do sol parte da identidade visual.",
        "Diferenciar as duas unidades com clareza.",
        "Dar à coquetelaria um espaço próprio.",
      ],
    },
    bio: ["Cozinha nikkei · Japão + Peru.", "Melhor Restaurante do Brasil · World Culinary Awards 2026.", "Orla do Guaíba | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "O ISOJ", desc: "O que é cozinha nikkei e como ela chegou à orla do Guaíba." },
      { titulo: "O prêmio", desc: "Os bastidores do reconhecimento e quem o tornou possível." },
      { titulo: "Junjo Nikkei", desc: "A sequência-assinatura, passo a passo." },
    ],
    destaques: ["Nikkei", "Junjo", "Drinks", "Unidades", "Reservas", "Prêmios"],
    conceito: [F.detalheMesa, F.drinkEspuma, F.corte, F.areaExterna, F.loucas, F.bartender, F.ingrediente, F.salaoNoite, F.drink],
    formatos: [
      {
        titulo: "Melhor do Brasil",
        conceito: "O que existe por trás de um prêmio.",
        formato: "Documentário curto conduzido por entrevista com quem faz a casa.",
        objetivo: "Transformar o reconhecimento em uma história sobre pessoas, técnica e origem.",
        cenas: ["Cozinha", "Equipe", "Ingredientes", "Orla", "Serviço", "Entrevista"],
        ref: "pascoal",
      },
      {
        titulo: "Japão + Peru",
        conceito: "Nikkei, explicado no prato.",
        formato: "Série curta: um prato por episódio.",
        objetivo: "Educar o público sobre a cozinha nikkei e despertar curiosidade.",
        cenas: ["Leche de tigre", "Peixe", "Corte", "Montagem", "Prato à mesa"],
        abordagens: ["O que é japonês e o que é peruano neste prato?", "Como nasce uma receita nikkei?"],
      },
      {
        titulo: "Pôr do sol no Guaíba",
        conceito: "A orla como parte da experiência.",
        formato: "Vídeo sensorial e cinematográfico do fim de tarde à noite.",
        objetivo: "Vender a experiência completa, da vista ao último drink.",
        cenas: ["Luz dourada", "Drinks", "Mesas na orla", "Pratos", "Noite"],
        ref: "provocateur",
      },
      {
        titulo: "Junjo Nikkei",
        conceito: "Uma sequência, uma experiência.",
        formato: "Reel de cada passo da sequência.",
        objetivo: "Vender a sequência-assinatura mostrando seu ritmo.",
        cenas: ["Sushis", "Gyozas", "Rolinhos", "Sobremesa", "Mesa compartilhada"],
      },
    ],
    oportunidades: [
      {
        titulo: "Capitalizar o reconhecimento",
        identificamos: "Um prêmio internacional recente é uma janela de atenção que pede conteúdo à altura.",
        trabalhar: ["Documentário", "Entrevistas", "Bastidores", "Imprensa"],
      },
      {
        titulo: "Educar sobre o nikkei",
        identificamos: "Nikkei ainda é um conceito novo para parte do público.",
        trabalhar: ["Série por prato", "Origem das técnicas", "Legendas editoriais"],
      },
      {
        titulo: "A orla como cenário",
        identificamos: "As duas unidades ficam na orla do Guaíba — um cenário único na cidade.",
        trabalhar: ["Fim de tarde", "Fotografia de ambiente", "Experiência noturna"],
      },
      {
        titulo: "Duas unidades, uma marca",
        identificamos: "Duas casas precisam de clareza: onde ir, quando e por quê.",
        trabalhar: ["Destaques por unidade", "Fixados", "Stories de reserva"],
      },
    ],
  },

  // Fontes: Jornal do Comércio (12/2024 e 05/2025).
  laragazza: {
    rotulo: "LA RAGAZZA",
    instagram: "laragazzacucina",
    local: "Moinhos de Vento · Porto Alegre",
    segmento: "Cozinha inspirada na Toscana",
    capa: {
      titulo: "Um pedaço da Toscana em um casarão do Moinhos.",
      sub: "Uma proposta de posicionamento e produção audiovisual para comunicar a Toscana, os ingredientes italianos e o casarão da La Ragazza.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Uma casa inspirada na Toscana, instalada em um casarão na Rua Dinarte Ribeiro, com ingredientes vindos da Itália, cardápio sazonal, scachiatas, massa do dia e funcionamento do almoço ao jantar.",
      jaFunciona: ["Conceito regional claro", "Casarão como cenário", "Ingredientes italianos", "Massa do dia como hábito"],
      desenvolver: [
        "Fazer do casarão e da Toscana uma estética consistente.",
        "Contar a origem dos ingredientes italianos.",
        "Separar a comunicação do almoço e a do jantar.",
        "Dar à massa do dia um formato recorrente.",
        "Apresentar a scachiata como assinatura.",
      ],
    },
    bio: ["Um pedaço da Toscana no Moinhos.", "Almoço e jantar · massa do dia.", "Dinarte Ribeiro | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "La Ragazza", desc: "O casarão, a Toscana e a ideia da casa." },
      { titulo: "Da Itália", desc: "Os ingredientes que vêm de lá e o que muda com as estações." },
      { titulo: "Almoço & jantar", desc: "A massa do dia, as scachiatas e a noite na casa." },
    ],
    destaques: ["A Casa", "Cardápio", "Massa do Dia", "Scachiata", "Reservas", "Localização"],
    conceito: [F.massaFresca, F.areaExterna, F.pratoFundo, F.mesaPosta, F.almocoMesa, F.loucas, F.jantarVelas, F.azulejos, F.encontro],
    formatos: [
      {
        titulo: "Uma casa na Toscana",
        conceito: "Uma viagem sem sair do Moinhos.",
        formato: "Documentário curto conduzido por entrevista com o chef.",
        objetivo: "Apresentar a inspiração toscana e a história do casarão.",
        cenas: ["Fachada", "Detalhes do casarão", "Cozinha", "Ingredientes", "Salão"],
        ref: "pascoal",
      },
      {
        titulo: "Massa do dia",
        conceito: "Todo dia, uma razão para voltar.",
        formato: "Reel recorrente do almoço.",
        objetivo: "Criar hábito e frequência no almoço durante a semana.",
        cenas: ["Massa sendo aberta", "Corte", "Molho", "Prato servido"],
      },
      {
        titulo: "Notte toscana",
        conceito: "O jantar como uma viagem.",
        formato: "Vídeo sensorial e cinematográfico do jantar.",
        objetivo: "Vender a atmosfera da noite, com vinho, luz e cozinha.",
        cenas: ["Luz baixa", "Vinho", "Pratos à mesa", "Conversas", "Sobremesa"],
        ref: "provocateur",
      },
      {
        titulo: "Da Itália para cá",
        conceito: "Ingredientes que atravessam o oceano.",
        formato: "Série curta sobre os ingredientes importados.",
        objetivo: "Construir autoridade e justificar a sazonalidade do cardápio.",
        cenas: ["Ingrediente", "Origem", "Preparo", "Prato final"],
        abordagens: ["Por que este ingrediente precisa vir da Itália?", "O que muda no cardápio quando a estação muda?"],
      },
    ],
    oportunidades: [
      {
        titulo: "Uma estética toscana",
        identificamos: "O conceito regional e o casarão permitem uma identidade visual muito própria.",
        trabalhar: ["Direção de arte", "Fotografia editorial", "Paleta consistente"],
      },
      {
        titulo: "Almoço e jantar, dois públicos",
        identificamos: "A casa funciona do almoço ao jantar, com momentos e públicos diferentes.",
        trabalhar: ["Linhas editoriais separadas", "Massa do dia", "Conteúdo noturno"],
      },
      {
        titulo: "Autoridade dos ingredientes",
        identificamos: "Ingredientes vindos da Itália explicam o cardápio sazonal e a proposta da casa.",
        trabalhar: ["Série de ingredientes", "Origem", "Sazonalidade"],
      },
      {
        titulo: "Construção de desejo",
        identificamos: "A sensação de viagem é um argumento forte para ocasiões especiais.",
        trabalhar: ["Experiências à mesa", "Datas especiais", "Conteúdos sensoriais"],
      },
    ],
  },

  // Fontes: Wanderlog (unidade BarraShoppingSul), Guia Michelin e imprensa sobre a marca.
  pobrejuan: {
    rotulo: "POBRE JUAN",
    instagram: null,
    local: "BarraShoppingSul · Porto Alegre",
    segmento: "Parrilla argentina e cortes nobres",
    capa: {
      titulo: "O fogo da parrilla, contado em Porto Alegre.",
      sub: "Uma proposta de posicionamento e produção audiovisual para aproximar a unidade de Porto Alegre do público gaúcho, com a força da parrilla e dos cortes do Pobre Juan.",
    },
    perfil: {
      dados: [],
      destaquesAtuais: [],
      leitura:
        "Uma marca nacional de parrilla argentina, conhecida pelos cortes nobres e pelo Bife Ancho Pobre Juan, com unidade no BarraShoppingSul — em uma cidade em que a cultura da carne é parte da identidade.",
      jaFunciona: ["Marca nacional reconhecida", "Corte-assinatura", "Parrilla como ritual", "Localização em um grande shopping"],
      desenvolver: [
        "Dar à unidade de Porto Alegre uma voz local.",
        "Mostrar quem comanda a parrilla aqui.",
        "Fazer o corte-assinatura protagonista.",
        "Conversar com a cultura gaúcha da carne sem competir com ela.",
        "Comunicar ocasiões: almoço executivo, jantar, celebrações.",
      ],
    },
    bio: ["Parrilla argentina · cortes nobres.", "Almoço, jantar e celebrações.", "BarraShoppingSul | Porto Alegre.", "Reservas ↓"],
    fixados: [
      { titulo: "A parrilla", desc: "O fogo, o tempo e quem comanda a grelha em Porto Alegre." },
      { titulo: "O Bife Ancho", desc: "O corte-assinatura, do açougue ao prato." },
      { titulo: "Para cada ocasião", desc: "Almoço, jantar a dois e mesas para celebrar." },
    ],
    destaques: ["Parrilla", "Cortes", "Vinhos", "Ocasiões", "Reservas", "Localização"],
    conceito: [F.fogo, F.pratosMesa, F.salaoNoite, F.corte, F.jantarVelas, F.drink, F.encontro, F.mesaPosta, F.loucas],
    formatos: [
      {
        titulo: "O parrillero",
        conceito: "Quem comanda o fogo.",
        formato: "Documentário curto conduzido por entrevista com o parrillero da unidade.",
        objetivo: "Dar rosto e voz local a uma marca nacional.",
        cenas: ["Brasa sendo preparada", "Cortes", "Grelha", "Ponto da carne", "Serviço"],
        ref: "pascoal",
      },
      {
        titulo: "O corte",
        conceito: "Do açougue ao prato.",
        formato: "Série curta sobre os cortes nobres.",
        objetivo: "Construir autoridade sobre a carne e explicar cada escolha.",
        cenas: ["Peça inteira", "Corte", "Tempero", "Grelha", "Fatiamento"],
        abordagens: ["O que torna este corte especial?", "Qual o tempo certo de fogo para ele?"],
      },
      {
        titulo: "Uma noite de parrilla",
        conceito: "Fogo, vinho e boa companhia.",
        formato: "Vídeo sensorial e cinematográfico do jantar.",
        objetivo: "Vender a experiência à mesa, além da carne.",
        cenas: ["Chamas", "Vinho", "Mesa compartilhada", "Cortes servidos", "Brinde"],
        ref: "provocateur",
      },
      {
        titulo: "Para cada ocasião",
        conceito: "Do almoço rápido à celebração.",
        formato: "Reels por ocasião.",
        objetivo: "Ampliar os momentos de consumo da unidade.",
        cenas: ["Almoço", "Jantar a dois", "Mesa de amigos", "Celebração"],
      },
    ],
    oportunidades: [
      {
        titulo: "Voz local para uma marca nacional",
        identificamos: "A unidade de Porto Alegre pode ter uma comunicação própria, próxima do público gaúcho.",
        trabalhar: ["Equipe local", "Entrevistas", "Conteúdos da unidade"],
      },
      {
        titulo: "Autoridade em carne",
        identificamos: "Em Porto Alegre, a carne é assunto sério — e os cortes nobres são o centro da marca.",
        trabalhar: ["Série de cortes", "Técnica da parrilla", "Corte-assinatura"],
      },
      {
        titulo: "Ocasiões de consumo",
        identificamos: "Estar em um grande shopping permite atender diferentes momentos do dia e da semana.",
        trabalhar: ["Almoço", "Jantar", "Celebrações", "Datas especiais"],
      },
      {
        titulo: "Construção de desejo",
        identificamos: "O fogo é visualmente poderoso e pouco explorado em linguagem cinematográfica.",
        trabalhar: ["Conteúdos sensoriais", "Direção cinematográfica", "Fotografia de cortes"],
      },
    ],
  },
};
