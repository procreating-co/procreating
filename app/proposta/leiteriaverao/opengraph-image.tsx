import { ImageResponse } from "next/og";

export const alt = "Procreating Co. × Grupo Leiteria: O verão começa antes da estreia. Atlântida, verão 2026–2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Prévia de compartilhamento: o sol da campanha no horizonte e a frase de abertura. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0a0a0a", color: "#fff" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 330, display: "flex", overflow: "hidden", borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
          <div style={{ position: "absolute", left: 700, top: 90, width: 360, height: 360, borderRadius: 360, background: "#fbc02d", display: "flex" }} />
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ position: "absolute", left: 715 + i * 22, top: 340 + i * (14 + i * 3), width: 330 - i * 44, height: 3 + i, background: `rgba(251,192,45,${0.6 - i * 0.1})`, display: "flex" }} />
        ))}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 72px" }}>
          <div style={{ display: "flex", fontSize: 21, letterSpacing: 6, textTransform: "uppercase" }}>Procreating Co. × Grupo Leiteria</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 104, lineHeight: 0.98, letterSpacing: -4 }}>O verão começa</div>
            <div style={{ display: "flex", fontSize: 104, lineHeight: 0.98, letterSpacing: -4 }}>antes da estreia.</div>
            <div style={{ display: "flex", marginTop: 30, fontSize: 21, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.75)" }}>Atlântida / Verão 2026–2027</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
