import type { Metadata } from "next";
import { SiteTaxi } from "@/components/site-taxi/taxi";
import { AREA, EMPRESA, ROTA, SITE_URL } from "@/components/site-taxi/config";

/**
 * `/site/taxi`: site da Exclusivo Táxi Cadeirante (Porto Alegre). Dados em
 * `components/site-taxi/config.ts`, extraídos do site oficial da empresa e das fotos do cliente.
 * Favicon (`icon.png`, `apple-icon.png`) a partir do avatar oficial da marca.
 */

const titulo = "Táxi Cadeirante em Porto Alegre | Exclusivo Táxi Cadeirante";
const descricao = "Transporte adaptado para cadeirantes em Porto Alegre e região. Agende viagens, consultas e deslocamentos com conforto e segurança.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { absolute: titulo },
  description: descricao,
  alternates: { canonical: ROTA },
  robots: { index: true, follow: true },
  openGraph: { type: "website", locale: "pt_BR", url: ROTA, siteName: EMPRESA.nome, title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

/** Dados estruturados só com informação publicada pela própria empresa. */
const ld = {
  "@context": "https://schema.org",
  "@type": "TaxiService",
  name: "Táxi adaptado para cadeirantes",
  description: descricao,
  url: `${SITE_URL}${ROTA}`,
  areaServed: [...AREA.principal, "Serra Gaúcha", "Litoral Norte", "Rio Grande do Sul"].map((name) => ({ "@type": "Place", name })),
  provider: {
    "@type": "LocalBusiness",
    name: EMPRESA.nome,
    image: `${SITE_URL}/images/site-taxi/frota.jpg`,
    logo: `${SITE_URL}/images/site-taxi/logo.png`,
    telephone: `+${EMPRESA.whatsapp}`,
    email: EMPRESA.email,
    foundingDate: String(EMPRESA.desde),
    address: {
      "@type": "PostalAddress",
      streetAddress: EMPRESA.endereco.rua,
      addressLocality: EMPRESA.endereco.cidade,
      addressRegion: EMPRESA.endereco.uf,
      postalCode: EMPRESA.endereco.cep,
      addressCountry: "BR",
    },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "00:00", closes: "23:59" }],
    paymentAccepted: EMPRESA.pagamento.join(", "),
    sameAs: [EMPRESA.siteOficial, EMPRESA.instagram, EMPRESA.facebook],
  },
};

export default function TaxiPage() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <SiteTaxi />
    </div>
  );
}
