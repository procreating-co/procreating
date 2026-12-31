import { LinkTexto } from "@/components/site-getesp/base";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { ROTA } from "@/components/site-getesp/dados";
import { Proposta } from "@/components/site-getesp/proposta";
import { meta } from "@/components/site-getesp/seo";

export const metadata = meta({
  titulo: "Treinamento para equipes de saúde | GETESP",
  descricao: "Capacitações personalizadas da GETESP para hospitais, clínicas e empresas, na própria instituição ou em local definido, de forma pontual ou como educação continuada.",
  caminho: "/equipes",
});

export default function EquipesPage() {
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <h1 className="ge-t ge-h1 max-w-[14ch]">Treinamos sua equipe onde ela trabalha.</h1>
      <p className="ge-corpo mt-6 max-w-[54ch] ge-suave">
        Capacitações personalizadas para hospitais, clínicas e empresas, na própria instituição ou em local definido, de forma pontual ou como educação continuada.
      </p>
      <ol className="mt-12 grid gap-px overflow-hidden rounded-lg bg-[var(--linha)] md:grid-cols-3">
        {[
          ["Você conta o que precisa", "O tema, a cidade, quantas pessoas e o período que funciona para a equipe."],
          ["A GETESP monta a proposta", "Conteúdo, formato e local definidos a partir do que a equipe precisa melhorar."],
          ["A equipe treina na prática", "Teoria junto da prática, com simulações, materiais e equipamentos."],
        ].map(([t, x]) => (
          <li key={t} className="bg-white p-7">
            <p className="text-[18px] font-bold">{t}</p>
            <p className="mt-2 text-[15.5px] leading-relaxed ge-suave">{x}</p>
          </li>
        ))}
      </ol>
      <section aria-labelledby="ge-proposta" className="mt-20">
        <h2 id="ge-proposta" className="ge-t ge-h2">
          Pedir proposta para minha equipe
        </h2>
        <div className="mt-8">
          <Proposta />
        </div>
      </section>
      <p className="mt-16 text-[15.5px]">
        É de uma escola? <LinkTexto href={`${ROTA}/escolas`}>Veja a capacitação para escolas</LinkTexto>
      </p>
    </div>
  );
}
