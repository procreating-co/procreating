import { ImageResponse } from "next/og";
import { OFERTA, pad2 } from "@/components/proposal-restaurantes/data";

/**
 * Prévia de compartilhamento (WhatsApp/redes) — tipográfica, só com a identidade da Procreating.
 * Não usa as imagens ilustrativas de terceiros da página, para não apresentá-las como portfólio.
 */
export const alt = "Procreating Co. · Gastronomia — Um mês de conteúdo. Uma produção planejada.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "#ffffff",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* Símbolo da Procreating (mesmas formas de ProcreatingMark; o furo é desenhado na cor do fundo). */}
          <svg width="46" height="40" viewBox="0 0 460 400">
            <ellipse cx="50" cy="200" rx="20" ry="130" fill="#ffffff" />
            <ellipse cx="108" cy="200" rx="20" ry="130" fill="#ffffff" />
            <rect x="180" y="70" width="260" height="260" rx="65" fill="#ffffff" />
            <circle cx="310" cy="200" r="90" fill="#0a0a0a" />
          </svg>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 7, textTransform: "uppercase", color: "rgba(255,255,255,0.8)" }}>
            Procreating Co. / Gastronomia
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.02, letterSpacing: -2, maxWidth: 980 }}>
            Um mês de conteúdo. Uma produção planejada.
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, color: "rgba(255,255,255,0.6)", maxWidth: 900 }}>
            Produção audiovisual, fotografia e planejamento de conteúdo para restaurantes.
          </div>
        </div>
        <div style={{ display: "flex", gap: 40, fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.45)" }}>
          <span>{pad2(OFERTA.reels)} Reels</span>
          <span>{pad2(OFERTA.fotografias)} Fotografias</span>
          <span>{pad2(OFERTA.publicacoesFotograficas)} Publicações</span>
          <span>{pad2(OFERTA.calendarios)} Calendário</span>
        </div>
      </div>
    ),
    size,
  );
}
