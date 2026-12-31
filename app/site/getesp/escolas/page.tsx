import { LinkTexto } from "@/components/site-getesp/base";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { ROTA, VALIDACOES } from "@/components/site-getesp/dados";
import { Proposta } from "@/components/site-getesp/proposta";
import { meta } from "@/components/site-getesp/seo";

/**
 * Para escolas (auditoria, p. 19). Só o texto da lei e a oferta da GETESP. Nenhuma afirmação de que a
 * capacitação cumpre a Lei 13.722/2018: fica pendente de validação jurídica (VALIDACOES.escolasJuridico),
 * e a página fica fora do Google até lá.
 */
export const metadata = meta({
  titulo: "Primeiros socorros para escolas | GETESP",
  descricao: "Capacitação em primeiros socorros pediátricos para professores e funcionários, na própria escola.",
  caminho: "/escolas",
  indexar: VALIDACOES.escolasJuridico,
});

export default function EscolasPage() {
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <h1 className="ge-t ge-h1 max-w-[15ch]">Primeiros socorros para quem cuida das crianças.</h1>
      <p className="ge-corpo mt-6 max-w-[54ch] ge-suave">
        A GETESP capacita professores e funcionários na própria escola com o curso de{" "}
        <LinkTexto href={`${ROTA}/cursos/primeiros-socorros-pediatricos`}>Primeiros Socorros Pediátricos</LinkTexto>: atendimento inicial a emergências com bebês e crianças, com treinamento prático orientado.
      </p>
      <section aria-labelledby="ge-lei" className="mt-14 max-w-[64ch] rounded-lg bg-[var(--gelo)] p-7 lg:p-9">
        <h2 id="ge-lei" className="text-[19px] font-bold">
          A Lei Lucas
        </h2>
        <p className="ge-corpo mt-3">
          A{" "}
          <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13722.htm" target="_blank" rel="noopener noreferrer" className="ge-link">
            Lei nº 13.722/2018
          </a>
          , conhecida como Lei Lucas, torna obrigatória a capacitação em noções básicas de primeiros socorros de professores e funcionários de estabelecimentos de ensino públicos e privados de educação básica e de recreação infantil.
        </p>
        <p className="ge-corpo mt-3 ge-suave">Antes de contratar, confirme com a assessoria jurídica da escola os requisitos que se aplicam a ela.</p>
      </section>
      <section aria-labelledby="ge-proposta" className="mt-20">
        <h2 id="ge-proposta" className="ge-t ge-h2">
          Pedir proposta para a escola
        </h2>
        <div className="mt-8">
          <Proposta tipoInicial="Escola" />
        </div>
      </section>
    </div>
  );
}
