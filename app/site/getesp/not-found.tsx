import { Botao } from "@/components/site-getesp/base";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { LinhaTurma } from "@/components/site-getesp/agenda";
import { ROTA, TURMAS } from "@/components/site-getesp/dados";
import { classificar } from "@/components/site-getesp/cronograma";

/** 404 da GETESP, em português e dentro do site (auditoria, p. 19). */
export default function NaoEncontrada() {
  const { proximas } = classificar(TURMAS);
  return (
    <div className={`${WRAP} ${PX} py-16 lg:py-24`}>
      <title>Página não encontrada | GETESP</title>
      <meta name="robots" content="noindex" />
      <h1 className="ge-t ge-h1 max-w-[14ch]">Esta página não existe mais.</h1>
      <p className="ge-corpo mt-5 ge-suave">As próximas turmas estão aqui.</p>
      <ol className="mt-10 max-w-[900px]">
        {proximas.slice(0, 3).map((t) => (
          <LinhaTurma key={t.id} turma={t} transicao={false} />
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap gap-4">
        <Botao href={`${ROTA}/agenda`} v="ir">
          Ver a agenda
        </Botao>
        <Botao href={ROTA} v="ver">
          Página inicial
        </Botao>
      </div>
    </div>
  );
}
