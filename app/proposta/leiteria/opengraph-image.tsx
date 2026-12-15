import { ImageResponse } from "next/og";

export const alt = "Procreating Co. × Grupo Leiteria — Retrospectiva e Projeto de Posicionamento";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento: tipográfica, com a identidade da Procreating e a frase de abertura. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#fff", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="46" height="40" viewBox="0 0 460 400">
              <ellipse cx="50" cy="200" rx="20" ry="130" fill="#ffffff" />
              <ellipse cx="108" cy="200" rx="20" ry="130" fill="#ffffff" />
              <rect x="180" y="70" width="260" height="260" rx="65" fill="#ffffff" />
              <circle cx="310" cy="200" r="90" fill="#0a0a0a" />
            </svg>
            <div style={{ display: "flex", fontSize: 22, letterSpacing: 7, textTransform: "uppercase", color: "rgba(255,255,255,0.8)" }}>
              Procreating Co. × Grupo Leiteria
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.6)" }}>
            <div style={{ display: "flex", width: 12, height: 12, borderRadius: 12, background: "#ff3b30" }} />
            Rec 01
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1.02, letterSpacing: -3 }}>A retrospectiva do Grupo Leiteria está aqui...</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "rgba(255,255,255,0.6)" }}>Uma história feita de pessoas, decisões e novos caminhos.</div>
        </div>
      </div>
    ),
    size,
  );
}
