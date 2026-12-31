import { PX, WRAP } from "@/components/site-getesp/estilo";
import { TURMAS } from "@/components/site-getesp/dados";
import { classificar } from "@/components/site-getesp/cronograma";
import { Mapa } from "@/components/site-getesp/mapa";
import { meta } from "@/components/site-getesp/seo";

export const revalidate = 3600;

export const metadata = meta({
  titulo: "Cidades | GETESP",
  descricao: "Cursos e treinamentos em saúde da GETESP em Porto Alegre, Passo Fundo, Tapejara, Erechim e Santa Maria (RS).",
  caminho: "/cidades",
});

export default function CidadesPage() {
  const { proximas } = classificar(TURMAS);
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <h1 className="ge-t ge-h1">Cidades</h1>
      <p className="ge-corpo mt-5 max-w-[50ch] ge-suave">A GETESP leva as turmas até você. A linha liga as cidades na ordem das próximas datas.</p>
      <div className="mt-12">
        <Mapa proximas={proximas} />
      </div>
    </div>
  );
}
