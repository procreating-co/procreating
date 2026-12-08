import { Navigation } from "@/components/landing/navigation";
import { HeroSection } from "@/components/landing/hero-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { LaunchGallery } from "@/components/landing/launch-gallery";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { InfrastructureSection } from "@/components/landing/infrastructure-section";
import { FooterSection } from "@/components/landing/footer-section";
import type { ClientConfig, ClientVideos } from "@/lib/clients";

/**
 * Template "posicionamento-pro" — JSX idêntico ao que rodava direto em
 * `app/clients/[client]/public/page.tsx` antes desta migração, só extraído pra virar mais um
 * template reutilizável no mesmo padrão de `PresentationTemplate`. Único cliente hoje: Pascoal.
 * Nunca importa nada de `data/pascoal/**` ou `lib/clients/registry.ts` diretamente — só recebe
 * `config`/`videos` já resolvidos pelo caller (a mesma separação de sempre entre dado e UI).
 */
export function PosicionamentoProTemplate({
  slug,
  config,
  videos,
  homeHref: homeHrefOverride,
}: {
  slug: string;
  config: ClientConfig;
  videos: ClientVideos;
  /** Opcional — base da URL da página. Padrão `/clients/<slug>/public`. Páginas-vitrine como
   *  `/pros/02` passam o próprio caminho pra o logo/links não apontarem pra uma rota de cliente. */
  homeHref?: string;
}) {
  const homeHref = homeHrefOverride ?? `/clients/${slug}/public`;
  const showGallery = config.nav.showGallery ?? true;
  // Destino do botão de galeria do menu: override explícito (ex.: Lançamento → Drive) tem
  // prioridade; senão a rota `/galeria`; com a galeria escondida, fica na própria página.
  const galleryHref = config.nav.galleryHref ?? (showGallery ? `${homeHref}/galeria` : homeHref);
  // URL absoluta (http…) é externa → abre em nova aba.
  const galleryHrefExternal = /^https?:\/\//.test(galleryHref);
  const prospeccaoHref = `${homeHref}/prospeccao`;

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Navigation
        brandName={config.brandName}
        homeHref={homeHref}
        galleryHref={galleryHref}
        galleryLabel={config.nav.galleryLabel}
        prospeccaoCtaLabel={config.nav.prospeccaoCtaLabel}
        showProspeccaoCta={config.prospeccao !== null}
        extraLink={config.nav.extraLink}
        showGalleryCta={showGallery}
        galleryHrefExternal={galleryHrefExternal}
      />
      <HeroSection welcomeLines={config.hero.welcomeLines} backgroundVideo={config.hero.backgroundVideo} atmosphere={config.hero.atmosphere} atmosphereAccent={config.theme.accentColor} paragraph={config.hero.paragraph} stats={config.hero.stats} ctaButton={config.hero.ctaButton} slideshow={config.hero.slideshow} scrollCue={config.hero.scrollCue} />
      {config.homeGallery ? (
        // Entrega de fotos (Lançamento): a galeria completa fica embutida logo abaixo do Hero,
        // no lugar do bloco de features (carrossel-teaser + botão).
        <LaunchGallery
          photos={config.homeGallery.photos}
          allowDownload={config.homeGallery.allowDownload}
          enhance={config.homeGallery.enhance}
          downloadAllUrl={config.homeGallery.downloadAllUrl}
        />
      ) : (
        <FeaturesSection
          eyebrow={config.features.eyebrow}
          heading={config.features.heading}
          blockNumber={config.features.blockNumber}
          blockTitle={config.features.blockTitle}
          subtitle={config.features.subtitle}
          galleryButtonLabel={config.features.galleryButtonLabel}
          galleryHref={galleryHref}
          photos={config.features.photos}
          backgroundVideo={config.features.backgroundVideo}
          showGalleryButton={showGallery}
        />
      )}
      {config.videosSection && (
        <HowItWorksSection
          videos={videos}
          eyebrow={config.videosSection.eyebrow}
          headingPrefix={config.videosSection.headingPrefix}
          headingSuffix={config.videosSection.headingSuffix}
          blockNumber={config.videosSection.blockNumber}
          blockTitle={config.videosSection.blockTitle}
          subtitle={config.videosSection.subtitle}
          acquisitionEyebrow={config.videosSection.acquisitionEyebrow}
          acquisitionHeadingPrefix={config.videosSection.acquisitionHeadingPrefix}
          acquisitionHeadingSuffix={config.videosSection.acquisitionHeadingSuffix}
          production={config.videosSection.production}
          hideVideoMeta={config.videosSection.hideVideoMeta}
          ads={config.videosSection.ads}
        />
      )}
      {config.prospeccao && <InfrastructureSection prospeccao={config.prospeccao} prospeccaoHref={prospeccaoHref} />}
      <FooterSection brandName={config.brandName} legalLine={config.footer.legalLine} backgroundImage={config.footer.backgroundImage} />
    </main>
  );
}
