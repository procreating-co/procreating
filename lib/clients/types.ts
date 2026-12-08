/**
 * Tipos do template multi-cliente. Um cliente novo = uma pasta em `data/<slug>/`
 * exportando `clientConfig: ClientConfig`, `videos: ClientVideos` e
 * `galleryFolderDefs: GalleryFolderDef[]` (veja `data/_template/`).
 *
 * Campos sem `?` são obrigatórios — se um `config.ts` de cliente não preencher algo
 * essencial, o build/type-check falha imediatamente em vez de quebrar em produção.
 */

/** Orientação do vídeo — define qual card/aspect-ratio ele ocupa. */
export type VideoFormat = "horizontal" | "vertical";

/** Um vídeo do projeto (redes sociais ou aquisição), com pôster, fonte e link de download. */
export type VideoItem = {
  /** Identificador estável (chave React, não exibido). */
  id: string;
  /** Numeração exibida ao lado do título (ex.: "01"). */
  number: string;
  /** Título completo (usado como legenda no lightbox). */
  title: string;
  /** Título curto para o cabeçalho do card, quando o completo não cabe. Se ausente, usa `title`. */
  shortTitle?: string;
  format: VideoFormat;
  poster: string;
  /** "contain-blur" evita cortar mal uma foto cujo formato não bate com o card. Padrão: "cover". */
  posterFit?: "cover" | "contain-blur";
  videoSrc: string;
  downloadHref: string;
  ready: boolean;
};

/** Os vídeos do projeto, agrupados nos blocos onde aparecem na Home. */
export type ClientVideos = {
  /** Bloco "Conteúdos para redes sociais" — ordem de exibição = ordem do array. */
  socialVideos: VideoItem[];
  /**
   * Bloco opcional "Conteúdos de aquisição/apresentação" — par lado a lado. Os dois campos
   * andam juntos: presentes os dois, a seção aparece; ausentes os dois (ex.: cliente sem
   * módulo de aquisição ativa), a seção inteira some da Home, sem card vazio.
   */
  acquisitionVideo?: VideoItem;
  presentationVideo?: VideoItem;
  /** Vídeos do bloco opcional "Anúncios Produzidos" (ver `videosSection.ads`). Preenchem as
   *  primeiras posições da grade; as restantes ficam "Em breve". Ausente = grade só com slots. */
  adsVideos?: VideoItem[];
  /** Acervo de vídeos da Galeria (`/galeria`) — cliente assiste e baixa em alta. Separado dos
   *  vídeos da Home; ausente (padrão) = Galeria sem seção de vídeos. */
  galleryVideos?: GalleryVideo[];
};

/** Par número+rótulo usado nas métricas do Hero (ex.: "05" + "vídeos produzidos"). */
export type Metric = { count: number; label: string };

/** Uma foto da Galeria, já resolvida com sua URL pública. */
export type GalleryPhoto = { src: string; alt: string };
/** Um vídeo da Galeria (acervo bruto pra cliente assistir/baixar). `src` é a URL pública (R2);
 *  o download passa pelo proxy `/api/download`. Leve de propósito — não é o `VideoItem` da Home. */
export type GalleryVideo = { src: string; title: string };
/** Uma pasta da Galeria com suas fotos já carregadas do filesystem. */
export type GalleryFolder = { id: string; label: string; photos: GalleryPhoto[] };
/** Metadata de uma pasta da galeria. Por padrão as fotos vêm do filesystem
 *  (`public/gallery/<slug>/<id>/`). Opcionalmente, `photos` fornece as fotos explicitamente
 *  (ex.: URLs públicas do Cloudflare R2) — nesse caso o disco é ignorado para essa pasta. */
export type GalleryFolderDef = { id: string; label: string; photos?: GalleryPhoto[] };

/** Foto em destaque no carrossel da Home (teaser da Galeria completa).
 *  `src` pode ser `null` — slot reservado que renderiza um card "Em breve" até a foto ser
 *  adicionada (ver `components/landing/features-section.tsx`). */
export type FeaturedPhoto = { src: string | null; alt: string; category: string };

/** Configuração do módulo opcional de Prospecção (teaser na Home + página `/prospeccao`). */
export type ProspeccaoConfig = {
  /** Código de acesso da área de prospecção (independente da senha da galeria). */
  accessCode: string;
  /** Data-alvo do desbloqueio do contador, ISO 8601 com timezone (ex.: "2026-07-30T00:00:00-03:00"). */
  unlockAt: string;
  /** Eyebrow do card-teaser na Home (ex.: "Estratégia de Aquisição"). */
  eyebrow: string;
  /** Início do heading do teaser, seguido da palavra que alterna ("<headingPrefix> <typingWords[i]>"). */
  headingPrefix: string;
  /** Palavras que alternam na animação de digitação do heading. */
  typingWords: [string, string, string];
  /** Rótulos dos 3 passos do funil (ícones de lista → disparo → reunião). */
  funnelSteps: [string, string, string];
  /** Título da página /prospeccao já desbloqueada (ex.: "Central de Prospecção"). */
  title: string;
  ctaLabel: string;
  toastText: string;
};

/** Config completa de um cliente — o que `data/<slug>/config.ts` deve exportar como `clientConfig`. */
export type ClientConfig = {
  /** Precisa bater com o nome da pasta em `data/<slug>/` e com a chave em `lib/clients/registry.ts`. */
  slug: string;
  brandName: string;
  /** Logo exibido nas duas lock screens (Galeria e Prospecção). */
  logo: string;
  metadata: {
    title: string;
    description: string;
    /** Imagem de preview ao compartilhar o link (OG/Twitter). Se ausente, usa `logo`. */
    ogImage?: string;
  };
  theme: {
    /** Cor de destaque do cliente (hex). Pascoal usa o dourado atual, "#d4af6a". */
    accentColor: string;
  };
  nav: {
    galleryLabel: string;
    /** Opcional — destino do botão de galeria do menu. Ausente (padrão) = rota `/galeria` do
     *  cliente. Uma URL absoluta (http…) abre em nova aba (ex.: Lançamento aponta pro Drive). */
    galleryHref?: string;
    prospeccaoCtaLabel: string;
    /** Opcional — `false` esconde os botões "Acessar Galeria" (no menu e no bloco de fotos).
     *  Ausente (padrão) = galeria visível, como sempre foi. Usado em páginas-vitrine (ex.: `/pros`)
     *  que não têm galeria de cliente por trás. */
    showGallery?: boolean;
    /** Opcional — um link extra no menu (desktop e mobile), ex.: uma proposta comercial.
     *  Ausente (padrão) = menu igual a sempre foi, sem item extra. */
    extraLink?: {
      label: string;
      href: string;
      /** Opcional — atraso (ms) antes do link aparecer no menu. Ausente (padrão) = aparece imediatamente. */
      delayMs?: number;
    };
  };
  hero: {
    /** As duas linhas da animação de boas-vindas digitada. */
    welcomeLines: [string, string];
    backgroundVideo: string;
    /** Opcional — `true` usa o fundo atmosférico animado das propostas (`ProposalHeroAtmosphere`:
     *  grid sutil + glows + trajetória SVG na cor do cliente) no lugar do vídeo/preto sólido.
     *  Usado quando o cliente não tem vídeo de fundo. Ausente (padrão) = vídeo (ou preto) como sempre. */
    atmosphere?: boolean;
    /** Opcional — fotos (URLs) de um slideshow em crossfade no fundo do Hero, em opacidade baixa.
     *  Quando presente e não-vazio, tem prioridade sobre `atmosphere`/vídeo. Usado na entrega de
     *  fotos (ex.: Lançamento Leandra), onde o próprio ensaio é o fundo. */
    slideshow?: string[];
    paragraph: string;
    /** Opcional — `true` mostra o parágrafo centralizado, menor, piscando, com uma seta que
     *  "pula" convidando a rolar a página pra baixo (em vez do bloco de parágrafo + números).
     *  Usado na entrega de fotos (Lançamento). Ausente (padrão) = parágrafo normal. */
    scrollCue?: boolean;
    /** Opcional — botão de ação no Hero (ex.: "Acessar todas as fotos" → Google Drive). Renderiza
     *  só quando presente e com `href` não-vazio. Abre em nova aba. */
    ctaButton?: { label: string; href: string };
    /** Opcional — as métricas numéricas do Hero (vídeos/fotos). Ausente (padrão: presente) =
     *  Hero mostra só o parágrafo, sem os números (ex.: cliente cujos números ainda não existem). */
    stats?: {
      videos: Metric;
      /** Opcional — ausente mostra só a métrica de vídeos (ex.: fotos ainda em contagem). */
      photos?: Metric;
    };
  };
  features: {
    eyebrow: string;
    heading: string;
    blockNumber: string;
    blockTitle: string;
    subtitle: string;
    galleryButtonLabel: string;
    /** Fotos em destaque no carrossel da Home (teaser da galeria completa). */
    photos: FeaturedPhoto[];
    /** Opcional — vídeo de fundo do bloco "01" (mesmo tratamento visual do Hero: vídeo com
     *  overlay escuro atrás do conteúdo). Ausente (padrão) = fundo sólido preto, como sempre foi. */
    backgroundVideo?: string;
  };
  /** Opcional — bloco de vídeos da Home ("Vídeos Produzidos"). Ausente = a seção inteira some da
   *  Home (ex.: cliente sem vídeos sociais produzidos; o acervo fica só na Galeria). */
  videosSection?: {
    eyebrow: string;
    headingPrefix: string;
    headingSuffix: string;
    blockNumber: string;
    blockTitle: string;
    subtitle: string;
    acquisitionEyebrow: string;
    acquisitionHeadingPrefix: string;
    acquisitionHeadingSuffix: string;
    /** Opcional — grade de `count` posições: os vídeos entregues (`videos.socialVideos`) preenchem
     *  suas posições (por `number`) e o resto fica "Em breve". Se `label` existir, mostra também um
     *  contador animado (0 → `count`) acima da grade (ex.: "12 vídeos em produção"); sem `label`,
     *  só a grade, estilo Elenita. Ausente (padrão) = seção renderiza os vídeos normalmente.
     *  `columns` fixa quantas colunas a grade tem no desktop (padrão 4; ex.: `/pros/02` usa 3 para
     *  um layout 3×3 limpo). */
    production?: { count: number; label?: string; columns?: 2 | 3 | 4 };
    /** Opcional — `true` esconde número/título/botão de download dos vídeos verticais, deixando
     *  só o vídeo clicável. Ausente (padrão) = cabeçalho completo, como sempre foi. */
    hideVideoMeta?: boolean;
    /** Opcional — bloco extra "Anúncios Produzidos" abaixo do bloco de vídeos, mesmo visual
     *  (número + título à esquerda, grade de slots à direita). A grade usa `production` (count +
     *  columns) e é preenchida por `videos.adsVideos`. Ausente (padrão) = sem bloco de anúncios. */
    ads?: {
      blockNumber: string;
      blockTitle: string;
      subtitle?: string;
      production: { count: number; columns?: 2 | 3 | 4 };
    };
  };
  footer: {
    legalLine: string;
    /** Imagem de fundo do rodapé. Se ausente, usa a imagem decorativa padrão do template. */
    backgroundImage?: string;
  };
  gallery: {
    accessCodes: string[];
    lockScreenTitle: string;
    /** Link para o Google Drive (ou outro storage) com o acervo completo. Se ausente, o convite some da Galeria. */
    driveUrl?: string;
    /** Opcional — `true` mostra um botão de download em cada foto da grade (além do botão no
     *  lightbox). Ausente (padrão) = sem botão por foto, como sempre foi nas outras galerias. */
    allowDownload?: boolean;
    /** Opcional — `true` aplica um realce visual sutil (saturação/contraste/brilho) nas fotos da
     *  grade e do lightbox, via filtro CSS. Ausente (padrão) = sem filtro, como nas outras galerias. */
    enhance?: boolean;
  };
  /** Opcional — galeria COMPLETA embutida logo abaixo do Hero na própria Home, no lugar do
   *  carrossel-teaser + botão "ver galeria" do bloco de features. Usado na entrega de fotos
   *  (ex.: Lançamento): todas as fotos aparecem direto na Home, cada uma abre no lightbox em alta.
   *  Ausente (padrão) = Home mostra o bloco de features normal, como sempre foi. */
  homeGallery?: {
    photos: GalleryPhoto[];
    allowDownload?: boolean;
    enhance?: boolean;
    /** Opcional — URL de um .zip com TODAS as fotos. Presente = mostra um botão "Baixar todas as
     *  fotos" no topo da galeria embutida que baixa o arquivo direto. Ausente = sem o botão. */
    downloadAllUrl?: string;
  };
  /** Módulo opcional. `null` desativa a rota `/clients/<slug>/prospeccao`, a seção na Home e o CTA no menu. */
  prospeccao: ProspeccaoConfig | null;
  /**
   * Opcional — quando presente, a Home (`/clients/<slug>/public`) fica atrás de uma tela de
   * senha (mesmo componente/UX de `gallery.lockScreenTitle`/`LockScreen`) antes de mostrar
   * qualquer conteúdo. Ausente (padrão) = Home aberta, só a Galeria pede senha, como sempre foi.
   * Não persiste entre visitas (sem localStorage), mesmo comportamento da Galeria.
   */
  siteLock?: {
    accessCodes: string[];
    lockScreenTitle: string;
  };
};
