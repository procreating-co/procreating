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
 * Layout MASONRY (colunas CSS): fotos horizontais e verticais se encaixam sem deixar espaços
 * vazios, mantendo o aspecto natural (sem corte). Clicar abre o mesmo lightbox da galeria
 * (centralizado, alta qualidade até 4K + original, com botão "Baixar"). Opcionalmente, um botão
 * "Baixar todas as fotos" no topo baixa um .zip com todas (`downloadAllUrl`).
 */
export function LaunchGallery({
  photos,
  allowDownload,
  enhance,
  downloadAllUrl,
}: {
  photos: GalleryPhoto[];
  allowDownload?: boolean;
  enhance?: boolean;
  downloadAllUrl?: string;
}) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <section id="galeria" className="relative bg-background py-12 text-foreground lg:py-16">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
        {downloadAllUrl && (
          <div className="mb-8 flex justify-center lg:mb-10">
            <a
              href={downloadAllUrl}
              download
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-8 text-sm font-semibold uppercase tracking-wide text-black shadow-lg transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base"
              style={{ backgroundColor: "var(--client-accent)" }}
            >
              <Download className="size-4 sm:size-5" />
              Baixar todas as fotos
            </a>
          </div>
        )}

        <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {photos.map((photo, i) => (
            <div
              key={photo.src}
              className="group relative mb-3 break-inside-avoid overflow-hidden border border-white/10 bg-background transition-colors hover:border-[var(--client-accent)]/70 sm:mb-4"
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
                  className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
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
