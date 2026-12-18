import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { SiteTaxi } from "@/components/site-taxi/taxi";
import { ROTA, SITE_URL, TAXI, pronto } from "@/components/site-taxi/config";

/**
 * `/site/taxi`: site do táxi especializado em pessoas com deficiência e mobilidade reduzida.
 * Fontes restritas a esta subárvore. Fica fora do Google até nome, contato e cidade serem
 * confirmados em `components/site-taxi/config.ts`; os dados estruturados seguem a mesma regra.
 */
const display = Inter_Tight({ subsets: ["latin"], weight: ["700", "800"], variable: "--tx-display", display: "swap" });
const texto = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--tx-sans", display: "swap" });

const nome = TAXI.nome ? `${TAXI.nome} | Táxi para pessoas com deficiência` : "Táxi para pessoas com deficiência e mobilidade reduzida";
const titulo = TAXI.cidadeBase ? `${nome} em ${TAXI.cidadeBase}` : nome;
const descricao = `Transporte especializado para pessoas com deficiência e mobilidade reduzida${TAXI.cidadeBase ? ` em ${TAXI.cidadeBase}` : ""}. Corridas agendadas, atendimento personalizado e comunicação direta pelo WhatsApp.`;
const indexar = pronto();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  alternates: { canonical: ROTA },
  robots: indexar ? { index: true, follow: true } : { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", url: ROTA, siteName: TAXI.nome ?? "Táxi PCD", title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

/** Dados estruturados só com informação confirmada. */
function dadosEstruturados() {
  if (!indexar) return null;
  return {
    "@context": "https://schema.org",
    "@type": "TaxiService",
    name: titulo,
    description: descricao,
    url: `${SITE_URL}${ROTA}`,
    provider: { "@type": "Person", name: TAXI.nome, ...(TAXI.telefone || TAXI.whatsapp ? { telephone: `+${TAXI.telefone ?? TAXI.whatsapp}` } : {}) },
    areaServed: [TAXI.cidadeBase, ...TAXI.regioes].filter(Boolean).map((n) => ({ "@type": "City", name: n })),
  };
}

export default function TaxiPage() {
  const ld = dadosEstruturados();
  return (
    <div className={`${display.variable} ${texto.variable}`}>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />}
      <SiteTaxi />
    </div>
  );
}
