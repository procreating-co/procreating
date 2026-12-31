import { Agenda } from "@/components/site-getesp/agenda";
import { LinkTexto } from "@/components/site-getesp/base";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { ROTA, TURMAS } from "@/components/site-getesp/dados";
import { classificar, contagemMatriz, matriz } from "@/components/site-getesp/cronograma";
import { meta } from "@/components/site-getesp/seo";

export const revalidate = 3600;

export const metadata = meta({
  titulo: "Agenda de turmas | GETESP",
  descricao: "Todas as próximas turmas da GETESP por curso e cidade no Rio Grande do Sul. Filtre por cidade e curso e compartilhe o link.",
  caminho: "/agenda",
});

export default function AgendaPage() {
  const { proximas } = classificar(TURMAS);
  const { com } = contagemMatriz(matriz(proximas));
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <h1 className="ge-t ge-h1">Agenda</h1>
      <p className="ge-corpo mt-5 max-w-[52ch] ge-suave">
        {proximas.length} turmas programadas, em {com} combinações de curso e cidade. Escolha onde e o que você quer treinar: o endereço da página guarda o filtro para você compartilhar.
      </p>
      <div className="mt-12">
        <Agenda proximas={proximas} completa />
      </div>
      <p className="mt-12 text-[15.5px]">
        Dúvidas sobre valores, certificado ou local? <LinkTexto href={`${ROTA}/cursos#perguntas`}>Perguntas frequentes</LinkTexto>
      </p>
    </div>
  );
}
