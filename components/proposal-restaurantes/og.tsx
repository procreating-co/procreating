import { ImageResponse } from "next/og";
import type { Metadata } from "next";
import { rotaDe, type PropostaRestaurante } from "./config";
import { SITE_URL } from "./data";

/** Metadados de página (base e personalizadas). `metadataBase` absoluto para a prévia do WhatsApp. */
export function metadataDe(p: PropostaRestaurante): Metadata {
  const rota = rotaDe(p);
  return {
    metadataBase: new URL(SITE_URL),
    title: p.meta.titulo,
    description: p.meta.descricao,
    alternates: { canonical: rota },
    robots: p.meta.indexavel ? undefined : { index: false, follow: false },
    openGraph: { type: "website", locale: "pt_BR", siteName: "Procreating Co.", url: rota, title: p.meta.titulo, description: p.meta.descricao },
    twitter: { card: "summary_large_image", title: p.meta.titulo, description: p.meta.descricao },
  };
}

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Prévia de compartilhamento — tipográfica, só com a identidade da Procreating e o nome do
 * restaurante (sem imagens de terceiros).
 */
export function ogImagem(p: PropostaRestaurante) {
  const grande = p.nome.length > 18;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#fff", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="46" height="40" viewBox="0 0 460 400">
            <ellipse cx="50" cy="200" rx="20" ry="130" fill="#ffffff" />
            <ellipse cx="108" cy="200" rx="20" ry="130" fill="#ffffff" />
            <rect x="180" y="70" width="260" height="260" rx="65" fill="#ffffff" />
            <circle cx="310" cy="200" r="90" fill="#0a0a0a" />
          </svg>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 7, textTransform: "uppercase", color: "rgba(255,255,255,0.8)" }}>
            Projeto Criativo — {p.ano}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: grande ? 88 : 132, lineHeight: 0.95, letterSpacing: -3 }}>{p.nome}</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "rgba(255,255,255,0.7)" }}>Uma nova perspectiva para a sua marca.</div>
        </div>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
          Procreating Co. × {p.nome}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
