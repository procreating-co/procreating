import { PROPOSTA_BASE } from "@/components/proposal-restaurantes/config";
import { OG_SIZE, ogImagem } from "@/components/proposal-restaurantes/og";

export const alt = "Procreating Co. — Projeto Criativo 2027 para restaurantes";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImagem(PROPOSTA_BASE);
}
