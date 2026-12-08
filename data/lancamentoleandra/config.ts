import type { ClientConfig } from "@/lib/clients/types";
import { ALL_PHOTOS_ZIP_URL, DRIVE_URL, galleryPhotos, heroSlideshowSrcs } from "./gallery";

/**
 * Lançamento — Leandra e Bibiana. Duplicata da arquitetura da Dra. Pâmela
 * (`data/drapamela/config.ts`), pipeline legado via `lib/clients/registry.ts`, SEM vídeos.
 *
 *   - Hero: boas-vindas + parágrafo "As fotos do lançamento estão aqui...". Fundo = slideshow de
 *     fotos horizontais em opacidade baixa (crossfade). Sem botão no Hero.
 *   - Logo abaixo, na própria Home: a GALERIA COMPLETA embutida (`homeGallery`) — todas as fotos
 *     do R2, cada uma abre no lightbox em alta, com download.
 *   - Menu: botão "Acessar Todas as Fotos" → Google Drive (acervo completo em alta).
 *   - Sem senha (`accessCodes: []`, sem `siteLock`): entrega-presente, abre direto.
 */

export const clientConfig: ClientConfig = {
  slug: "lancamentoleandra",
  brandName: "Fotos do Lançamento",
  logo: "/placeholder-logo.svg",

  metadata: {
    title: "Fotos do Lançamento | Leandra e Bibiana",
    description: "As fotos do lançamento de Leandra e Bibiana para ver e baixar em alta.",
  },

  theme: {
    accentColor: "#c3a26b",
  },

  nav: {
    galleryLabel: "Acessar Fotos Brutas",
    // Botão do menu leva ao acervo completo (brutas) no Google Drive (URL absoluta → nova aba).
    galleryHref: DRIVE_URL,
    prospeccaoCtaLabel: "",
  },

  hero: {
    welcomeLines: ["Bem vindas,", "Leandra e Bibiana."],
    backgroundVideo: "",
    // Fundo do Hero: slideshow de fotos horizontais em crossfade (fade in/out).
    slideshow: heroSlideshowSrcs,
    paragraph: "As fotos do lançamento estão aqui...",
    // Parágrafo centralizado, menor, piscando + seta convidando a rolar pra baixo (galeria).
    scrollCue: true,
    // Sem botão no Hero (pedido) — as brutas ficam no botão do menu; as editadas, logo abaixo.
  },

  // Bloco de features não é usado (a Home mostra `homeGallery` no lugar), mas o tipo exige o campo.
  features: {
    eyebrow: "",
    heading: "",
    blockNumber: "",
    blockTitle: "",
    subtitle: "",
    galleryButtonLabel: "",
    photos: [],
  },

  // Galeria completa embutida na Home, logo abaixo do Hero (todas as fotos do R2, alta qualidade).
  homeGallery: {
    photos: galleryPhotos,
    allowDownload: true,
    enhance: true,
    // Botão "Baixar todas as fotos" → .zip (precisa estar subido no bucket com este nome).
    downloadAllUrl: ALL_PHOTOS_ZIP_URL,
  },

  footer: {
    legalLine: "Lançamento — Leandra e Bibiana.",
  },

  gallery: {
    // Rota /galeria segue existindo (destravada), mas o menu agora aponta pro Drive.
    accessCodes: [],
    lockScreenTitle: "Galeria do Lançamento",
    driveUrl: DRIVE_URL,
    allowDownload: true,
    enhance: true,
  },

  prospeccao: null,
};
