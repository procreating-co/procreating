import type { ClientConfig, FeaturedPhoto } from "@/lib/clients/types";
import { DRIVE_URL, TOTAL_PHOTOS, featuredPhotoSrcs, heroSlideshowSrcs } from "./gallery";

/**
 * Lançamento — Leandra e Bibiana. Duplicata da arquitetura da Dra. Pâmela
 * (`data/drapamela/config.ts`), pipeline legado via `lib/clients/registry.ts`, SEM vídeos.
 *
 *   - Hero: boas-vindas às duas + "926 fotos ao todo" + botão "Acessar todas as fotos" que
 *     leva ao Google Drive (acervo completo em alta). Fundo atmosférico (sem vídeo).
 *   - Abaixo: bloco "Fotos do Lançamento" com carrossel-teaser + botão para a galeria das
 *     EDITADAS (bem menos que 926), onde dá pra ver todas e baixar.
 *   - Sem senha (`accessCodes: []` e sem `siteLock`): a página é uma entrega-presente, abre direto.
 */

// Carrossel-teaser da Home: 6 fotos horizontais em destaque (fonte única em gallery.ts).
const TEASER_SLOTS: FeaturedPhoto[] = featuredPhotoSrcs.map((src): FeaturedPhoto => ({
  src,
  alt: "Foto do lançamento — Leandra e Bibiana",
  category: "",
}));

export const clientConfig: ClientConfig = {
  slug: "lancamentoleandra",
  brandName: "Leandra & Bibiana",
  logo: "/placeholder-logo.svg",

  metadata: {
    title: "Lançamento | Leandra e Bibiana",
    description: "Galeria do lançamento — as fotos de Leandra e Bibiana para ver e baixar em alta.",
  },

  theme: {
    accentColor: "#c3a26b",
  },

  nav: {
    galleryLabel: "Ver Fotos Editadas",
    prospeccaoCtaLabel: "",
  },

  hero: {
    welcomeLines: ["Bem vindas,", "Leandra e Bibiana."],
    backgroundVideo: "",
    // Fundo do Hero: slideshow de fotos horizontais em opacidade baixa (pedido).
    slideshow: heroSlideshowSrcs,
    paragraph: `As fotos do lançamento estão aqui... ${TOTAL_PHOTOS} fotos ao todo.`,
    // Botão principal → Google Drive (todas as 926, alta qualidade). Some enquanto DRIVE_URL vazio.
    ctaButton: { label: "Acessar todas as fotos", href: DRIVE_URL },
  },

  features: {
    eyebrow: "",
    heading: "",
    blockNumber: "01.",
    blockTitle: "Fotos do Lançamento",
    subtitle: "Uma seleção editada do lançamento — veja todas aqui e baixe as que quiser em alta.",
    galleryButtonLabel: "Ver todas as fotos editadas",
    photos: TEASER_SLOTS,
  },

  footer: {
    legalLine: "Lançamento — Leandra e Bibiana.",
  },

  gallery: {
    // Sem senha: galeria abre direto (ver GalleryExperience — accessCodes vazio começa destravado).
    accessCodes: [],
    lockScreenTitle: "Galeria do Lançamento",
    // Acervo completo (926) no Drive, para baixar em alta. Some enquanto vazio.
    driveUrl: DRIVE_URL,
    // Botão de download em cada foto editada da grade.
    allowDownload: true,
    // Realce visual (saturação/contraste suaves) na grade e no lightbox — pedido.
    enhance: true,
  },

  prospeccao: null,
};
