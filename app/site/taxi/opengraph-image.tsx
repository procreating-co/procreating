import { ImageResponse } from "next/og";

export const alt = "Cada destino importa. Cada pessoa também. Táxi para pessoas com deficiência e mobilidade reduzida.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento: a estrada à noite, a faixa amarela e a frase de abertura. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#111413", color: "#F4F1E9" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 860 - i * 6, top: 300 + i * i * 14 + i * 20, width: 6 + i * 4, height: 16 + i * 10, background: "#F4CE35", display: "flex", opacity: 0.5 + i * 0.12 }} />
        ))}
        <div style={{ position: "absolute", left: 0, top: 290, width: 1200, height: 2, background: "rgba(244,241,233,0.18)", display: "flex" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#F4CE35" }}>Táxi · Atendimento PCD</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 700, lineHeight: 0.92, letterSpacing: -3, textTransform: "uppercase" }}>
            <div style={{ display: "flex" }}>Cada destino importa.</div>
            <div style={{ display: "flex", color: "#F4CE35" }}>Cada pessoa também.</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
