import { Busca } from "@/components/site-getesp/busca";
import { LinkTexto } from "@/components/site-getesp/base";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { ROTA, TURMAS } from "@/components/site-getesp/dados";
import { classificar } from "@/components/site-getesp/cronograma";
import { meta } from "@/components/site-getesp/seo";

export const revalidate = 3600;

export const metadata = meta({
  titulo: "Turmas | GETESP",
  descricao: "Todas as próximas turmas da GETESP no Rio Grande do Sul. Busque por curso ou cidade e compartilhe o link da busca.",
  caminho: "/agenda",
});

/** Todas as turmas (V13): a mesma busca da página inicial, sem limite, com a busca no endereço (?q=). */
export default function TurmasPage() {
  const { proximas } = classificar(TURMAS);
  return (
    <div className={`${WRAP} ${PX} py-16 lg:py-24`}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h1 className="ge-t ge-h1 max-w-[10ch]">Encontre sua próxima turma.</h1>
          <p className="ge-corpo mt-6 max-w-[36ch] ge-suave">
            {proximas.length} turmas programadas no Rio Grande do Sul. Dúvidas sobre valores, certificado ou local?{" "}
            <LinkTexto href={`${ROTA}/cursos#perguntas`}>Perguntas frequentes</LinkTexto>
          </p>
        </div>
        <Busca proximas={proximas} completa titulo="Buscar turma por curso ou cidade" />
      </div>
    </div>
  );
}
