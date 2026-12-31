import Link from "next/link";
import { LinkTexto } from "./base";
import { PX, WRAP } from "./estilo";
import { PedirAviso } from "./acoes";
import { LinhaTurma } from "./busca";
import { CIDADES, CURSOS_PUBLICADOS, ROTA, TURMAS, type Cidade } from "./dados";
import { classificar, dataLista, distanciaKm, urlCidade, urlTurma } from "./cronograma";

/**
 * Página de uma cidade (auditoria, p. 12): cursos programados, próximas datas, pedido de aviso para os
 * cursos sem turma ali e a turma mais próxima em outra cidade. Local exato só quando informado.
 */
export function PaginaCidade({ cidade }: { cidade: Cidade }) {
  const { proximas } = classificar(TURMAS);
  const aqui = proximas.filter((t) => t.city === cidade.nome);
  const semTurma = CURSOS_PUBLICADOS.filter((c) => !aqui.some((t) => t.courseId === c.id));
  const vizinhas = CIDADES.filter((c) => c.id !== cidade.id)
    .map((c) => ({ c, km: distanciaKm(cidade, c), t: proximas.find((t) => t.city === c.nome) }))
    .filter((x) => x.t)
    .sort((a, b) => a.km - b.km);
  return (
    <div className={`${WRAP} ${PX} py-14 lg:py-20`}>
      <nav aria-label="Trilha" className="text-[14px] ge-suave">
        <Link href={`${ROTA}/cidades`} className="hover:underline">
          Cidades
        </Link>{" "}
        / <span aria-current="page">{cidade.nome}</span>
      </nav>
      <h1 className="ge-t ge-h1 mt-4">{cidade.nome}</h1>
      <p className="ge-corpo mt-5 max-w-[52ch] ge-suave">
        {aqui.length
          ? `${aqui.length} ${aqui.length === 1 ? "turma programada" : "turmas programadas"} da GETESP em ${cidade.nome}. O endereço de cada turma é confirmado pela equipe na inscrição.`
          : `Ainda não há turma programada em ${cidade.nome}. Peça aviso do curso que você procura.`}
      </p>

      {aqui.length > 0 && (
        <section aria-labelledby="ge-cid-turmas" className="mt-12">
          <h2 id="ge-cid-turmas" className="border-b border-[var(--tinta)] pb-3 text-[15px] font-semibold">
            Próximas turmas em {cidade.nome}
          </h2>
          <ol>
            {aqui.map((t) => (
              <LinhaTurma key={t.id} turma={t} origem="cidade" />
            ))}
          </ol>
        </section>
      )}

      {semTurma.length > 0 && (
        <section aria-labelledby="ge-cid-aviso" className="mt-16">
          <h2 id="ge-cid-aviso" className="ge-t ge-h3">
            Sem turma em {cidade.nome} por enquanto
          </h2>
          <ul className="mt-6 divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
            {semTurma.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <LinkTexto href={`${ROTA}/cursos/${c.id}`} className="text-[16.5px]">
                  {c.titulo}
                </LinkTexto>
                <PedirAviso curso={c} cidade={cidade.nome} estilo="link">
                  Avise-me quando abrir aqui
                </PedirAviso>
              </li>
            ))}
          </ul>
        </section>
      )}

      {vizinhas.length > 0 && (
        <section aria-labelledby="ge-cid-perto" className="mt-16">
          <h2 id="ge-cid-perto" className="ge-t ge-h3">
            Perto de {cidade.nome}
          </h2>
          <ul className="mt-6 space-y-3 text-[16px]">
            {vizinhas.slice(0, 3).map(({ c, km, t }) => (
              <li key={c.id}>
                <Link href={urlCidade(c)} className="ge-link">
                  {c.nome}
                </Link>{" "}
                <span className="ge-suave">· cerca de {km} km ·</span>{" "}
                <Link href={urlTurma(t!)} className="hover:underline">
                  {CURSOS_PUBLICADOS.find((x) => x.id === t!.courseId)?.curto}, <span className="ge-estreito font-semibold">{dataLista(t!)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
