import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Ícone de tela inicial (iOS): monograma NK, preto e branco. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#080808", color: "#f4f4f2", fontSize: 92, fontWeight: 700, letterSpacing: -6 }}>
        NK
      </div>
    ),
    size,
  );
}
