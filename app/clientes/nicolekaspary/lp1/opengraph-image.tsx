import { ImageResponse } from "next/og";

export const alt = "Nicole Kaspary — Maquiadora de Noivas. A expressão máxima da tua beleza.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento: tipográfica, preto e branco, identidade da Nicole. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#050505", color: "#ffffff", padding: "64px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 0 }}>
          <span>Nicole Kaspary</span>
          <span style={{ color: "#b8b8b8" }}>Maquiadora de Noivas</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, lineHeight: 0.98, letterSpacing: -3, fontFamily: "sans-serif", fontWeight: 300 }}>
          <span>A expressão</span>
          <span style={{ paddingLeft: 120 }}>máxima da</span>
          <span style={{ fontWeight: 700, alignSelf: "flex-end" }}>tua beleza.</span>
        </div>
      </div>
    ),
    size,
  );
}
