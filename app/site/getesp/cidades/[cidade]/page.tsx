import { notFound } from "next/navigation";
import { PaginaCidade } from "@/components/site-getesp/pagina-cidade";
import { CIDADES, cidadePorId } from "@/components/site-getesp/dados";
import { meta } from "@/components/site-getesp/seo";

export const revalidate = 3600;

export function generateStaticParams() {
  return CIDADES.map((c) => ({ cidade: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ cidade: string }> }) {
  const c = cidadePorId((await params).cidade);
  if (!c) return {};
  return meta({
    titulo: `Cursos de saúde em ${c.nome} | GETESP`,
    descricao: `Próximas turmas da GETESP em ${c.nome} (${c.uf}): cursos e treinamentos presenciais em saúde, com datas e inscrição pelo WhatsApp.`,
    caminho: `/cidades/${c.id}`,
  });
}

export default async function CidadePage({ params }: { params: Promise<{ cidade: string }> }) {
  const c = cidadePorId((await params).cidade);
  if (!c) notFound();
  return <PaginaCidade cidade={c} />;
}
