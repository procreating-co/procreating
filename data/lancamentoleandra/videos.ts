import type { ClientVideos } from "@/lib/clients/types";

/**
 * Lançamento (Leandra e Bibiana) — SEM vídeos (pedido). `socialVideos` vazio e sem
 * `galleryVideos`, então nem a Home nem a Galeria mostram seção de vídeos.
 */
export const clientVideos: ClientVideos = {
  socialVideos: [],
};
