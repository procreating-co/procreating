import { ImageResponse } from "next/og";

export const alt = "Nicole Kaspary — Maquiadora de Noivas. A expressão máxima da tua beleza.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento: tipográfica, preto e branco, identidade da Nicole. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#080808", color: "#f4f4f2", padding: "64px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 6, textTransform: "uppercase" }}>
          <span>Nicole Kaspary</span>
          <span style={{ color: "#8c8c8a" }}>Maquiadora de Noivas</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 118, lineHeight: 0.9, letterSpacing: -5, fontWeight: 700, textTransform: "uppercase" }}>
          <span>A expressão</span>
          <span>máxima da</span>
          <span>tua beleza.</span>
        </div>
      </div>
    ),
    size,
  );
}
