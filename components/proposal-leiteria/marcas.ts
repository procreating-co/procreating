/**
 * As seis marcas do Grupo Leiteria — copy aprovada no briefing.
 * `midia`: fotografia real de cada marca (caminho em /public). Fontes: quadros do filme da retrospectiva
 * (Procreating) e fotos de imprensa do Jornal do Comércio (crédito exibido). Trocar por material próprio
 * do grupo quando houver. Com `null`, o bloco volta à composição tipográfica (nunca imagem de banco).
 * `formato`: proporção do quadro cinematográfico da marca. `tom`: fundo do bloco.
 */

export type Marca = {
  slug: string;
  nome: string;
  /** Como aparece no quadro (abreviado). */
  curto: string;
  posicionamento: string;
  copy: string[];
  trabalhar: string[];
  editoriais: [string, string, string];
  objetivo: string;
  estetica: string;
  tom: "escuro" | "claro";
  /** Acento discreto (linha, ponto, timecode) — a única variação de cor do bloco. */
  acento: string;
  formato: "2.39 : 1" | "16 : 9" | "4 : 5" | "1.85 : 1";
  midia: { tipo: "video" | "foto"; src: string; poster?: string; alt: string; credito?: string } | null;
};

export const MARCAS: Marca[] = [
  {
    slug: "leiteria",
    nome: "Espaço Leiteria",
    curto: "Leiteria",
    posicionamento: "Um lugar. Muitas maneiras de viver bons momentos.",
    copy: [
      "O Espaço Leiteria representa uma nova fase de uma marca que acompanha diferentes gerações e momentos da cidade.",
      "Queremos comunicar essa transformação valorizando encontros, experiências e a diversidade gastronômica reunida em um mesmo lugar.",
    ],
    trabalhar: [
      "Divulgação do conceito do espaço.",
      "Experiências de consumo.",
      "Encontros entre amigos e famílias.",
      "Diferentes opções gastronômicas.",
      "História da marca Leiteria.",
      "Herança da confeitaria e seus produtos.",
      "Novidades e eventos.",
    ],
    editoriais: ["Um Lugar, Muitas Histórias", "Encontros na Leiteria", "Novos Capítulos"],
    objetivo: "Fortalecer a identidade atual do espaço e estimular visitas.",
    estetica: "Humana, acolhedora, movimentada e documental.",
    tom: "claro",
    acento: "#b0855b",
    formato: "16 : 9",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-espaco.jpg", alt: "Salão do Espaço Leiteria, com os balcões de pizza, parrilla e xis", credito: "Foto: Nathan Lemos/JC" },
  },
  {
    slug: "buteco",
    nome: "Buteco do Leite",
    curto: "Buteco",
    posicionamento: "O encontro tem endereço. E tem história.",
    copy: [
      "O Buteco do Leite traduz a cultura brasileira em música, gastronomia e encontros.",
      "Nossa proposta é fazer com que essa personalidade seja sentida em cada conteúdo, mostrando a experiência de estar ali e as histórias que acontecem ao redor de uma mesa.",
    ],
    trabalhar: [
      "Cultura brasileira.",
      "Samba, pagode e futebol.",
      "Clientes e personagens reais.",
      "Bastidores do bar.",
      "Petiscos e bebidas.",
      "Eventos e programações.",
      "Histórias espontâneas.",
    ],
    editoriais: ["Histórias de Mesa", "O Som do Buteco", "Mais Uma Rodada"],
    objetivo: "Criar uma comunidade ativa e fortalecer o movimento da casa.",
    estetica: "Brasileira, espontânea, calorosa, com fotografia documental e energia de boteco.",
    tom: "escuro",
    acento: "#e3b341",
    formato: "4 : 5",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-buteco.jpg", alt: "Mesas na calçada do Buteco do Leite", credito: "Quadro do filme Retrospectiva — Procreating Co." },
  },
  {
    slug: "churrascada",
    nome: "Leiteria Churrascada",
    curto: "Churrascada",
    posicionamento: "O clássico bem-feito nunca sai de moda.",
    copy: [
      "O churrasco é mais do que um produto. É parte da cultura e da identidade do Rio Grande do Sul.",
      "Queremos transformar essa conexão em uma linguagem audiovisual que valorize a tradição, o fogo, o preparo e a experiência de sentar à mesa.",
    ],
    trabalhar: [
      "Churrasco tradicional.",
      "Preparação dos cortes.",
      "Bastidores da cozinha.",
      "Experiência do atendimento.",
      "Almoço e jantar.",
      "Equipe e histórias da operação.",
      "Produtos e diferenciais.",
    ],
    editoriais: ["Respeito ao Fogo", "Por Trás da Brasa", "O Clássico Bem-Feito"],
    objetivo: "Aumentar reconhecimento, desejo e preferência pela churrascada.",
    estetica: "Cinematográfica, robusta, com textura, fogo, movimento e valorização do produto.",
    tom: "escuro",
    acento: "#d4541c",
    formato: "2.39 : 1",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-churrascada.jpg", alt: "Entrada da Leiteria Churrascada, com o letreiro da marca", credito: "Foto: Isadora Jacoby/Especial/JC" },
  },
  {
    slug: "madre",
    nome: "Madre Restaurante",
    curto: "Madre",
    posicionamento: "Tem sabores que fazem a gente voltar.",
    copy: [
      "O Madre parte de algo que todos reconhecemos: a memória afetiva da comida de casa.",
      "Queremos fazer dessa conexão emocional o centro da comunicação, valorizando o cuidado, as receitas e os pequenos detalhes que transformam uma refeição em lembrança.",
    ],
    trabalhar: [
      "Comida afetiva.",
      "Receitas e preparações.",
      "Histórias de família.",
      "Almoço do dia.",
      "Equipe.",
      "Bastidores da cozinha.",
      "Experiência de acolhimento.",
    ],
    editoriais: ["Tem Gosto de Casa", "Receitas de Memória", "Da Nossa Panela"],
    objetivo: "Tornar o Madre uma escolha recorrente para o almoço e fortalecer a ligação emocional com o público.",
    estetica: "Quente, sensível, próxima e humana.",
    tom: "claro",
    acento: "#b4593f",
    formato: "1.85 : 1",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-madre.jpg", alt: "Fachada vermelha do Madre Restaurante", credito: "Foto: Jornal do Comércio" },
  },
  {
    slug: "ferro",
    nome: "Ferro Xiseria",
    curto: "Ferro",
    posicionamento: "O xis gaúcho com personalidade própria.",
    copy: [
      "A Ferro combina a tradição de um dos sabores mais reconhecidos do Rio Grande do Sul com criatividade e identidade.",
      "Nossa proposta é uma comunicação direta, marcante e apetitosa, em que o produto e a personalidade da marca sejam protagonistas.",
    ],
    trabalhar: [
      "Produtos e sabores.",
      "Preparo na chapa.",
      "Ingredientes.",
      "Lançamentos.",
      "Reações e experiências reais.",
      "Campanhas de consumo.",
      "Pedidos e delivery.",
    ],
    editoriais: ["Ferro na Chapa", "Xis Sem Cerimônia", "O Xis da Vez"],
    objetivo: "Estimular desejo, pedidos, visitas e lembrança de marca.",
    estetica: "Dinâmica, intensa, urbana e visualmente apetitosa.",
    tom: "escuro",
    acento: "#ff3b30",
    formato: "4 : 5",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-ferro.jpg", alt: "Xis da Ferro Xiseria na embalagem da marca", credito: "Foto: Nathan Lemos/JC" },
  },
  {
    slug: "ferradura",
    nome: "Ferradura Pizzaria",
    curto: "Ferradura",
    posicionamento: "Uma assinatura própria em cada pizza.",
    copy: [
      "A Ferradura valoriza a produção artesanal, os ingredientes e a criatividade.",
      "Queremos reforçar essa identidade com conteúdos que mostrem processo, técnica e experiências, criando ainda mais reconhecimento para a marca.",
    ],
    trabalhar: [
      "Preparo da massa.",
      "Ingredientes regionais.",
      "Bastidores da cozinha.",
      "Experiência gastronômica.",
      "Novos sabores.",
      "Colaborações.",
      "Histórias de quem faz.",
      "Campanhas e lançamentos.",
    ],
    editoriais: ["Da Massa à Mesa", "Assinatura Ferradura", "Encontros de Forno"],
    objetivo: "Aumentar reconhecimento, preferência e intenção de compra.",
    estetica: "Artesanal, autoral, sofisticada e gastronômica.",
    tom: "claro",
    acento: "#6f8a4e",
    formato: "16 : 9",
    midia: { tipo: "foto", src: "/images/proposta-leiteria/marca-ferradura.jpg", alt: "Pizza de mortadela, burrata e pistache da Ferradura Pizzaria", credito: "Foto: Júlia Fernandes/Especial/JC" },
  },
];
