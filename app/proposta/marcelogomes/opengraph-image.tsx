import { ImageResponse } from "next/og";

export const alt = "Procreating Co. — Proposta comercial: Projeto de Posicionamento";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento (WhatsApp): tipográfica, só com a identidade da Procreating. */
export default function Image() {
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
            Proposta comercial · Projeto de posicionamento
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1, letterSpacing: -3, maxWidth: 980 }}>
          O próximo passo de uma empresa que já é referência.
        </div>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
          Procreating Co. · Grandes negócios merecem grandeza.
        </div>
      </div>
    ),
    size,
  );
}
