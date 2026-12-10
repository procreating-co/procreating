import { ImageResponse } from "next/og";

export const alt = "Procreating Co. — Projeto de Posicionamento e Estruturação Digital para Nicole Kaspary";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento (WhatsApp): tipográfica, identidade da Procreating. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f4f3f1", color: "#0a0a0a", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="46" height="40" viewBox="0 0 460 400">
            <ellipse cx="50" cy="200" rx="20" ry="130" fill="#0a0a0a" />
            <ellipse cx="108" cy="200" rx="20" ry="130" fill="#0a0a0a" />
            <rect x="180" y="70" width="260" height="260" rx="65" fill="#0a0a0a" />
            <circle cx="310" cy="200" r="90" fill="#f4f3f1" />
          </svg>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 7, textTransform: "uppercase" }}>Procreating Co.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1, letterSpacing: -3 }}>Projeto de Posicionamento</div>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1, letterSpacing: -3, color: "rgba(10,10,10,0.4)" }}>e Estruturação Digital</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 44, fontStyle: "italic" }}>para Nicole Kaspary</div>
        </div>
      </div>
    ),
    size,
  );
}
