import type { GalleryFolderDef, GalleryPhoto } from "@/lib/clients/types";

/**
 * Galeria do Lançamento (Leandra e Bibiana) — duplicata da arquitetura da Dra. Pâmela
 * (`data/drapamela/gallery.ts`), SEM vídeos. Entrega de fotos de um lançamento:
 *   - Acervo COMPLETO (926 fotos, alta qualidade, para baixar) → Google Drive (`DRIVE_URL`).
 *   - Seleção EDITADA (bem menos que 926) → galeria no site (`galleryFolderDefs`), com download
 *     por foto (`gallery.allowDownload`).
 *
 * As fotos editadas chegam depois: enquanto `PHOTOS` estiver vazio, a galeria aparece vazia e o
 * carrossel da Home usa slots "Em breve". Quando as fotos chegarem, preencher `PHOTOS` (URLs do
 * bucket R2 OU trocar por leitura de `public/gallery/lancamentoleandra/galeria/`).
 */

/** Link do Google Drive com as 926 fotos (download em alta). Vazio = botão/convite escondidos
 *  até o link ser informado. */
export const DRIVE_URL = "";

/** Total de marketing exibido no Hero (independe de quantas editadas entram na galeria). */
export const TOTAL_PHOTOS = 926;

/** Fotos editadas da galeria do site (preencher quando chegarem). */
const PHOTOS: GalleryPhoto[] = [];

export const galleryFolderDefs: GalleryFolderDef[] = [
  {
    id: "galeria",
    label: "Fotos do Lançamento",
    photos: PHOTOS,
  },
];
