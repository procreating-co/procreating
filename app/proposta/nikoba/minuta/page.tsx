import type { Metadata } from "next";
import { MinutaReader } from "@/components/proposal-nikoba/minuta-reader";

/**
 * `/proposta/nikoba/minuta` — leitor da minuta de contrato do Nikō Bā (páginas passáveis).
 * Página one-off, não indexável — material comercial.
 */
export const metadata: Metadata = {
  title: "Minuta de Contrato · Nikō Bā | Procreating Co.",
  description: "Minuta de contrato do projeto audiovisual da Procreating Co. para o Nikō Bā.",
  robots: { index: false, follow: false },
};

export default function NikobaMinutaPage() {
  return <MinutaReader />;
}
