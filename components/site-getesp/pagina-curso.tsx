import type { ReactNode } from "react";
import Link from "next/link";
import { LinkTexto } from "./base";
import { PX, WRAP } from "./estilo";
import { BarraInscricao, PedirAviso } from "./acoes";
import { LinhaTurma } from "./busca";
import { Compasso } from "./compasso";
import { CATEGORIAS, CERTIFICACAO, CURSOS_PUBLICADOS, ROTA, TURMAS, type Curso } from "./dados";
import { classificar, urlCurso } from "./cronograma";

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-[var(--linha)] py-10 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="text-[17px] font-bold leading-tight">{titulo}</h2>
      <div className="ge-corpo max-w-[60ch]">{children}</div>
    </section>
  );
}

/**
 * Página de um curso (V13). Ordem: o que é → próximas turmas (ou pedido de aviso) → no APH, o
 * compasso → como é a aula → para quem → certificação → valor → outros cursos. Só o que está
 * documentado; o que faltar não aparece.
 */
export function PaginaCurso({ curso, hoje }: { curso: Curso; hoje: string }) {
  const d = curso.detalhes;
  const { proximas } = classificar(TURMAS, hoje);
  const turmas = proximas.filter((t) => t.courseId === curso.id);
  const cert = d?.certificacao ?? CERTIFICACAO.entregas.find((e) => e.cursoId === curso.id)?.texto ?? null;
  const outros = CURSOS_PUBLICADOS.filter((c) => c.id !== curso.id);
  const categoria = CATEGORIAS.find((c) => c.id === curso.categoria)?.nome ?? null;
  return (
    <>
      <header className={`${WRAP} ${PX} pb-14 pt-10 lg:pb-20`}>
        <nav aria-label="Trilha" className="text-[14px] ge-suave">
          <Link href={`${ROTA}/cursos`} className="hover:underline">
            Cursos
          </Link>{" "}
          / <span aria-current="page">{curso.curto}</span>
        </nav>
        <div className="mt-12 max-w-[60rem]">
          {categoria && <p className="ge-rotulo ge-suave">{categoria}</p>}
          <h1 className="ge-t ge-h1 mt-4">{curso.titulo}</h1>
          <p className="mt-6 text-[clamp(1.15rem,1rem+0.6vw,1.5rem)] font-semibold leading-snug">{curso.chamada}</p>
          {d?.apresentacao && <p className="ge-corpo mt-4 max-w-[56ch] ge-suave">{d.apresentacao}</p>}
        </div>
      </header>

      <div className={`${WRAP} ${PX} pb-24`}>
        <section aria-labelledby="ge-curso-turmas" className="mb-6">
          <h2 id="ge-curso-turmas" className="border-b border-[var(--tinta)] pb-3 text-[15px] font-semibold">
            {turmas.length ? `Próximas turmas (${turmas.length})` : "Próximas turmas"}
          </h2>
          {turmas.length ? (
            <ol>
              {turmas.map((t) => (
                <LinhaTurma key={t.id} turma={t} origem="curso" />
              ))}
            </ol>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 py-6">
              <p className="text-[16.5px]">Nenhuma turma programada agora.</p>
              <PedirAviso curso={curso} cidade={null}>
                Avise-me da próxima turma
              </PedirAviso>
            </div>
          )}
        </section>

        {curso.id === "aph-sbv" && (
          <section aria-labelledby="ge-ritmo" className="ge-painel my-10 grid gap-10 px-6 py-12 md:grid-cols-[1fr_auto] md:items-center md:px-12">
            <div>
              <p className="ge-rotulo ge-suave">Experimente</p>
              <h2 id="ge-ritmo" className="ge-t ge-h3 mt-3 max-w-[18ch]">
                Qual é o ritmo de uma compressão?
              </h2>
              <p className="ge-corpo mt-4 max-w-[40ch] ge-suave">Pressione dez vezes no ritmo que você acha certo. O site responde em compressões por minuto.</p>
            </div>
            <Compasso />
          </section>
        )}

        {d?.conteudo && d.conteudo.length > 0 && (
          <Bloco titulo="Conteúdo">
            <ul className="list-disc space-y-1.5 pl-5">
              {d.conteudo.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Bloco>
        )}
        {d?.metodologia && (
          <Bloco titulo="Como é a aula">
            <p>{d.metodologia}</p>
            {d.formato && <p className="mt-3 ge-suave">{d.formato}</p>}
          </Bloco>
        )}
        {d?.cargaHoraria && (
          <Bloco titulo="Carga horária">
            <p>{d.cargaHoraria}</p>
          </Bloco>
        )}
        {(d?.publico || d?.requisitos) && (
          <Bloco titulo="Para quem é">
            {d.publico && <p>{d.publico}</p>}
            {d.requisitos && <p className="mt-3">Requisitos: {d.requisitos}</p>}
          </Bloco>
        )}
        {cert && (
          <Bloco titulo="Ao concluir">
            <p>Você recebe {cert.replace(/\.$/, "")}.</p>
          </Bloco>
        )}
        <Bloco titulo="Valor e pagamento">
          {d?.investimento ? (
            <p>
              <strong>{d.investimento.valor}</strong>
              {d.investimento.parcelamento ? ` · ${d.investimento.parcelamento}` : ""}
            </p>
          ) : (
            <p>Informados pela equipe na conversa de inscrição de cada turma. <LinkTexto href={`${ROTA}/cursos#perguntas`}>Perguntas frequentes</LinkTexto></p>
          )}
        </Bloco>

        <section aria-labelledby="ge-outros" className="border-t border-[var(--linha)] pt-10">
          <h2 id="ge-outros" className="text-[17px] font-bold">
            Outros cursos
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {outros.map((c) => (
              <li key={c.id}>
                <Link href={urlCurso(c)} className="ge-chip">
                  {c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {turmas[0] && <BarraInscricao turma={turmas[0]} />}
    </>
  );
}
