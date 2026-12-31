import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LinkTexto } from "./base";
import { PX, WRAP } from "./estilo";
import { AcoesTurma, BarraReserva, Faltam, Reservar } from "./acoes";
import { LinhaTurma } from "./agenda";
import { CERTIFICACAO, CURSOS, ROTA, equipePublicada, type Turma } from "./dados";
import { classificar, dataLinha, local, periodo, proximaEdicao, situacao, urlCidade, urlCurso, urlTurma } from "./cronograma";
import { cidadePorNome, TURMAS } from "./dados";
import { Gesto } from "./gesto";
import { DataTurma } from "./transicao";

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-[var(--linha)] py-10 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="text-[17px] font-bold leading-tight">{titulo}</h2>
      <div className="ge-corpo max-w-[60ch]">{children}</div>
    </section>
  );
}

/**
 * PÁGINA DA TURMA (auditoria, p. 13): a turma é o produto. Ordem das perguntas de quem vai se inscrever:
 * quando e onde → o que vai praticar → valor → quem ensina → certificação → requisitos e o que levar →
 * registros. Só dados confirmados; bloco sem dado não aparece. Depois da data, a página continua no ar
 * como registro e aponta para a próxima edição: nada termina em 404.
 */
export function PaginaTurma({ turma: t, hoje }: { turma: Turma; hoje: string }) {
  const curso = CURSOS.find((c) => c.id === t.courseId)!;
  const d = curso.detalhes;
  const { proximas } = classificar(TURMAS, hoje);
  const fase = situacao(t, hoje);
  const proxima = fase === "realizada" ? proximaEdicao(t, proximas) : null;
  const outras = proximas.filter((x) => x.courseId === t.courseId && x.id !== t.id);
  const cidade = cidadePorNome(t.city);
  const professores = equipePublicada().filter((p) => t.instrutores.includes(p.id) || (d?.professores ?? []).includes(p.id));
  const cert = d?.certificacao ?? CERTIFICACAO.entregas.find((e) => e.cursoId === curso.id)?.texto ?? null;
  const aberta = fase !== "realizada";

  return (
    <>
      <div className="ge-gelo">
        <div className={`${WRAP} ${PX} py-12 lg:py-16`}>
          <nav aria-label="Trilha" className="text-[14px] ge-suave">
            <Link href={`${ROTA}/agenda`} className="hover:underline">
              Agenda
            </Link>{" "}
            /{" "}
            <Link href={urlCurso(curso)} className="hover:underline">
              {curso.curto}
            </Link>{" "}
            / <span aria-current="page">{t.city}</span>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="ge-t">
                <DataTurma id={t.id}>
                  <span className="ge-estreito block text-[clamp(3rem,1.6rem+5.6vw,6.6rem)] leading-[0.9] tracking-[-0.03em]">{dataLinha(t)}</span>
                </DataTurma>
                <span className="mt-4 block text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-[1.02]">
                  {curso.titulo} <span className="font-semibold ge-suave">em {t.city}</span>
                </span>
              </h1>
              <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[15.5px]">
                {fase === "realizada" ? <strong>Turma realizada</strong> : <Faltam turma={t} hojeServidor={hoje} className="font-semibold" />}
                {t.pendencia && aberta && <span className="ge-suave">Datas em confirmação com a GETESP</span>}
              </p>
            </div>
            {aberta && (
              <div className="flex flex-col items-start gap-4">
                <Reservar turma={t} className="min-w-[14rem]" />
                <p className="ge-legenda max-w-[28ch]">Abre o WhatsApp com curso, cidade e data já escritos.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`${WRAP} ${PX} pb-24 pt-6`}>
        {fase === "realizada" && (
          <div className="my-8 rounded-lg border border-[var(--linha)] p-6 text-[16px]">
            Esta turma já aconteceu.{" "}
            {proxima ? (
              <>
                A próxima de {curso.curto} é em {proxima.city}, em <Link href={urlTurma(proxima)} className="ge-link">{dataLinha(proxima)}</Link>.
              </>
            ) : (
              <LinkTexto href={urlCurso(curso)}>Veja o curso e peça aviso da próxima turma.</LinkTexto>
            )}
          </div>
        )}

        <Bloco titulo="Quando e onde">
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[9rem_1fr]">
            <dt className="ge-suave">Datas</dt>
            <dd className="font-semibold">{periodo(t)}</dd>
            <dt className="ge-suave">Cidade</dt>
            <dd>
              {cidade ? (
                <Link href={urlCidade(cidade)} className="ge-link">
                  {local(t)}
                </Link>
              ) : (
                local(t)
              )}
            </dd>
            <dt className="ge-suave">Local</dt>
            <dd>{t.local ?? "Endereço confirmado pela equipe na inscrição."}</dd>
            {t.horario && (
              <>
                <dt className="ge-suave">Horário</dt>
                <dd>{t.horario}</dd>
              </>
            )}
            {d?.cargaHoraria && (
              <>
                <dt className="ge-suave">Carga horária</dt>
                <dd>{d.cargaHoraria}</dd>
              </>
            )}
            {d?.formato && (
              <>
                <dt className="ge-suave">Formato</dt>
                <dd>{d.formato}</dd>
              </>
            )}
          </dl>
          {aberta && (
            <div className="mt-6">
              <AcoesTurma turma={t} />
            </div>
          )}
        </Bloco>

        <Bloco titulo="O que você vai praticar">
          <div className="flex items-start gap-6">
            <Gesto curso={curso} vivo className="w-[96px] shrink-0" />
            <div>
              <p className="ge-t ge-largo text-[1.8rem]">{curso.verbo}</p>
              {d?.apresentacao && <p className="mt-2">{d.apresentacao}</p>}
            </div>
          </div>
          {d && d.conteudo.length > 0 && (
            <ul className="mt-6 list-disc space-y-1.5 pl-5">
              {d.conteudo.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          )}
          {d?.metodologia && <p className="mt-6 ge-suave">{d.metodologia}</p>}
        </Bloco>

        <Bloco titulo="Valor e pagamento">
          {d?.investimento ? (
            <p>
              <strong className="ge-estreito text-[1.4rem]">{d.investimento.valor}</strong>
              {d.investimento.parcelamento && <span className="ge-suave"> · {d.investimento.parcelamento}</span>}
            </p>
          ) : (
            <p>O valor e as formas de pagamento desta turma são informados pela equipe na conversa de reserva. Marque “Valor e formas de pagamento” ao reservar e a pergunta já vai na mensagem.</p>
          )}
        </Bloco>

        {professores.length > 0 && (
          <Bloco titulo="Quem ensina">
            <ul className="space-y-2">
              {professores.map((p) => (
                <li key={p.id}>
                  <strong>{p.nome}</strong>
                  {p.cargo ? `, ${p.cargo}` : ""}
                </li>
              ))}
            </ul>
          </Bloco>
        )}

        {cert && (
          <Bloco titulo="Ao concluir">
            <p>Você recebe {cert.replace(/\.$/, "")}.</p>
          </Bloco>
        )}

        {(d?.publico || d?.requisitos) && (
          <Bloco titulo="Para quem é">
            {d.publico && <p>{d.publico}</p>}
            {d.requisitos && <p className="mt-3">Requisitos: {d.requisitos}</p>}
          </Bloco>
        )}

        {t.registros.length > 0 && (
          <Bloco titulo="Registros da turma">
            <ul className="grid gap-4 sm:grid-cols-2">
              {t.registros.map((m) => (
                <li key={m.src} className="relative aspect-[4/3] overflow-hidden rounded-md bg-[var(--gelo)]">
                  <Image src={m.src} alt={m.alt} fill sizes="(min-width: 768px) 30vw, 90vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </Bloco>
        )}

        {outras.length > 0 && (
          <section className="mt-6 border-t border-[var(--linha)] pt-10">
            <h2 className="ge-t ge-h3">Outras turmas de {curso.curto}</h2>
            <ol className="mt-4">
              {outras.map((x) => (
                <LinhaTurma key={x.id} turma={x} transicao={false} />
              ))}
            </ol>
          </section>
        )}
      </div>
      {aberta && <BarraReserva turma={t} />}
    </>
  );
}
