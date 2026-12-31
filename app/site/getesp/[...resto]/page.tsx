import { notFound } from "next/navigation";

/** Qualquer endereço desconhecido em /site/getesp cai no 404 da GETESP (not-found.tsx), não no da plataforma. */
export default function Resto() {
  notFound();
}
