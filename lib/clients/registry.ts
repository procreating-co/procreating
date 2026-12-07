import type { ClientConfig, ClientVideos, GalleryFolderDef } from "@/lib/clients/types";
import { clientConfig as pascoalConfig } from "@/data/pascoal/config";
import { clientVideos as pascoalVideos } from "@/data/pascoal/videos";
import { galleryFolderDefs as pascoalGalleryDefs } from "@/data/pascoal/gallery";
import { clientConfig as elenitaConfig } from "@/data/elenita/config";
import { clientVideos as elenitaVideos } from "@/data/elenita/videos";
import { galleryFolderDefs as elenitaGalleryDefs } from "@/data/elenita/gallery";
import { clientConfig as sandraConfig } from "@/data/drasandragomboski/config";
import { clientVideos as sandraVideos } from "@/data/drasandragomboski/videos";
import { galleryFolderDefs as sandraGalleryDefs } from "@/data/drasandragomboski/gallery";
import { clientConfig as pros02Config } from "@/data/pros-02/config";
import { clientVideos as pros02Videos } from "@/data/pros-02/videos";
import { galleryFolderDefs as pros02GalleryDefs } from "@/data/pros-02/gallery";
import { clientConfig as pamelaConfig } from "@/data/drapamela/config";
import { clientVideos as pamelaVideos } from "@/data/drapamela/videos";
import { galleryFolderDefs as pamelaGalleryDefs } from "@/data/drapamela/gallery";
import { clientConfig as leandraConfig } from "@/data/lancamentoleandra/config";
import { clientVideos as leandraVideos } from "@/data/lancamentoleandra/videos";
import { galleryFolderDefs as leandraGalleryDefs } from "@/data/lancamentoleandra/gallery";

export type ClientEntry = {
  config: ClientConfig;
  videos: ClientVideos;
  galleryFolderDefs: GalleryFolderDef[];
};

/**
 * Switchboard de clientes ativos. Next.js precisa de imports estáticos para incluir
 * cada `data/<slug>/*` no bundle corretamente — por isso um cliente novo exige uma
 * linha aqui além da pasta em `data/`. Veja o passo a passo completo em `data/README.md`.
 */
const REGISTRY: Record<string, ClientEntry> = {
  pascoal: { config: pascoalConfig, videos: pascoalVideos, galleryFolderDefs: pascoalGalleryDefs },
  elenita: { config: elenitaConfig, videos: elenitaVideos, galleryFolderDefs: elenitaGalleryDefs },
  drasandragomboski: { config: sandraConfig, videos: sandraVideos, galleryFolderDefs: sandraGalleryDefs },
  drapamela: { config: pamelaConfig, videos: pamelaVideos, galleryFolderDefs: pamelaGalleryDefs },
  lancamentoleandra: { config: leandraConfig, videos: leandraVideos, galleryFolderDefs: leandraGalleryDefs },
  "pros-02": { config: pros02Config, videos: pros02Videos, galleryFolderDefs: pros02GalleryDefs },
};

export function getClientEntry(slug: string): ClientEntry | null {
  return REGISTRY[slug] ?? null;
}

export function getRegisteredClientSlugs(): string[] {
  return Object.keys(REGISTRY);
}
