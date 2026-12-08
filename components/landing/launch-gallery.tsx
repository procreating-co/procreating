"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Download } from "lucide-react";
import { optimizedGallerySrc, type GalleryPhoto } from "@/lib/gallery";

const PhotoLightbox = dynamic(() => import("@/components/gallery/photo-lightbox").then((mod) => mod.PhotoLightbox));

/** Realce visual sutil (igual ao da galeria): mais cor/contraste/brilho, sem exagero. */
const ENHANCE_FILTER = "saturate(1.1) contrast(1.06) brightness(1.02)";

/**
 * Galeria COMPLETA embutida na Home (logo abaixo do Hero) — entrega de fotos (Lançamento).
 * Mostra todas as fotos do R2 numa grade; clicar abre o mesmo lightbox da galeria (centralizado,
 * alta qualidade q90 + original, com botão "Baixar"). Fonte das fotos: `config.homeGallery`.
 */
export function LaunchGallery({ photos, allowDownload, enhance }: { photos: GalleryPhoto[]; allowDownload?: boolean; enhance?: boolean }) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <section id="galeria" className="relative bg-background py-16 text-foreground lg:py-24">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((photo, i) => (
            <div
              key={photo.src}
              className="group relative overflow-hidden border border-white/10 bg-background transition-colors hover:border-[var(--client-accent)]/70"
            >
              <button type="button" onClick={() => setIndex(i)} className="block w-full" aria-label={`Abrir foto ${i + 1}`}>
                <img
                  src={optimizedGallerySrc(photo.src, 750)}
                  srcSet={`${optimizedGallerySrc(photo.src, 384)} 384w, ${optimizedGallerySrc(photo.src, 640)} 640w, ${optimizedGallerySrc(photo.src, 750)} 750w, ${optimizedGallerySrc(photo.src, 1080)} 1080w`}
                  sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={enhance ? { filter: ENHANCE_FILTER } : undefined}
                  className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </button>
              {allowDownload && (
                <a
                  href={`/api/download?src=${encodeURIComponent(photo.src)}`}
                  download
                  onClick={(event) => event.stopPropagation()}
                  className="absolute right-2 top-2 z-10 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-all hover:border-[var(--client-accent)] hover:text-[var(--client-accent)] sm:opacity-0 sm:group-hover:opacity-100"
                  aria-label={`Baixar foto ${i + 1}`}
                >
                  <Download className="size-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {index !== null && photos[index] && (
        <PhotoLightbox
          photo={photos[index]}
          enhance={enhance}
          prevSrc={index > 0 ? photos[index - 1].src : undefined}
          nextSrc={index < photos.length - 1 ? photos[index + 1].src : undefined}
          hasPrev={index > 0}
          hasNext={index < photos.length - 1}
          onPrev={() => setIndex((current) => (current !== null ? current - 1 : current))}
          onNext={() => setIndex((current) => (current !== null ? current + 1 : current))}
          onClose={() => setIndex(null)}
        />
      )}
    </section>
  );
}
