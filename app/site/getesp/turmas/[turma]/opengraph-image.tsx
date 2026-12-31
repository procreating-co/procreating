import { ImageResponse } from "next/og";
import { CURSOS, TURMAS } from "@/components/site-getesp/dados";
import { dataLinha, turmaPorId, turmasComPagina } from "@/components/site-getesp/cronograma";

/** Imagem de compartilhamento da turma (grupos de WhatsApp): curso, cidade e data, nas cores da GETESP. */
export const alt = "Turma da GETESP: curso, cidade e data";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return turmasComPagina(TURMAS).map((t) => ({ turma: t.id }));
}

export default async function Imagem({ params }: { params: Promise<{ turma: string }> }) {
  const t = turmaPorId((await params).turma);
  const curso = t ? CURSOS.find((c) => c.id === t.courseId) : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#EEF2F8", color: "#071A40" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>GETESP</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 116, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{t ? dataLinha(t) : ""}</div>
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700, marginTop: 24, letterSpacing: -1.5 }}>{curso?.titulo ?? "Curso GETESP"}</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 10, color: "#475270" }}>{t ? `${t.city} / ${t.state}` : ""}</div>
        </div>
        <div style={{ display: "flex", height: 10, width: 180, background: "#6C8CF0", borderRadius: 5 }} />
      </div>
    ),
    size,
  );
}
