import Image from "next/image";
import Link from "next/link";
import { Botao, LinkTexto } from "./base";
import { PX, WRAP } from "./estilo";
import { Agenda } from "./agenda";
import { Compasso } from "./compasso";
import { CIDADES, CURSOS_PUBLICADOS, INSTITUICAO, MIDIAS, MURAL, ROTA } from "./dados";
import { dataLinha, linkWhatsapp, proximaDoCurso, urlCurso } from "./cronograma";
import type { Turma } from "./dados";
import { ProximaTurma } from "./destaque";
import { Gesto } from "./gesto";
import { VideoFundo } from "./video";

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/**
 * Página inicial (V12 · "O gesto"). Ordem: informar, orientar e só depois encantar.
 * primeira tela (título + compasso + próxima turma) → agenda → um gesto por curso → método →
 * Marcelo → mural → equipes e escolas → contato.
 */
export function Inicio({ proximas }: { proximas: Turma[] }) {
  const cidades = CIDADES.map((c) => c.nome);
  const wa = linkWhatsapp("Olá! Tenho uma dúvida sobre os cursos da GETESP.");
  return (
    <>
      {/* ── Primeira tela ── */}
      <section aria-labelledby="ge-h1" className="border-b border-[var(--linha)]">
        <div className="grid lg:min-h-[calc(100dvh-4rem-58px)] lg:grid-cols-[1.08fr_1fr]">
          <div className={`${PX} flex flex-col justify-center py-14 lg:py-20 lg:pl-[max(3rem,calc((100vw-1280px)/2+3rem))] lg:pr-12`}>
            <h1 id="ge-h1" className="ge-t ge-h1 max-w-[11ch]">
              Saúde se aprende com as mãos.
            </h1>
            <p className="ge-corpo mt-6 max-w-[44ch] ge-suave">
              Cursos e treinamentos presenciais de emergência e procedimentos em {juntar(cidades)}.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Botao href="#agenda" v="ir" evento={["getesp_cta_click", { origem: "hero" }]}>
                Encontrar minha turma
              </Botao>
              <LinkTexto href={`${ROTA}/equipes`}>Treinamento para equipes</LinkTexto>
            </div>
          </div>
          <div className="ge-compasso relative min-h-[520px] lg:min-h-0">
            {MIDIAS.heroVideo && <VideoFundo {...MIDIAS.heroVideo} />}
            <div className="relative z-[2] h-full">
              <Compasso proximas={proximas} cidade={null} />
            </div>
          </div>
        </div>
        <div className={`${WRAP} ${PX} border-t border-[var(--linha)]`}>
          <ProximaTurma proximas={proximas} />
        </div>
      </section>

      {/* ── Agenda ── */}
      <section id="agenda" aria-labelledby="ge-agenda-t" className="scroll-mt-20 py-20 lg:py-28">
        <div className={`${WRAP} ${PX}`}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="ge-agenda-t" className="ge-t ge-h2">
              Onde você quer treinar?
            </h2>
            <LinkTexto href={`${ROTA}/agenda`}>Abrir a agenda completa</LinkTexto>
          </div>
          <Agenda proximas={proximas} />
        </div>
      </section>

      {/* ── Um gesto por curso ── */}
      <section aria-labelledby="ge-cursos-t" className="ge-gelo py-20 lg:py-28">
        <div className={`${WRAP} ${PX}`}>
          <h2 id="ge-cursos-t" className="ge-t ge-h2 max-w-[16ch]">
            Cada curso começa por um gesto.
          </h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-lg bg-[var(--linha)] sm:grid-cols-2 lg:grid-cols-3">
            {CURSOS_PUBLICADOS.map((c) => {
              const t = proximaDoCurso(c.id, proximas);
              return (
                <li key={c.id} className="bg-white">
                  <Link href={urlCurso(c)} className="group flex h-full flex-col p-7">
                    <Gesto curso={c} className="w-[112px]" />
                    <span className="ge-t ge-largo mt-6 text-[clamp(1.7rem,1.3rem+1.2vw,2.3rem)]">{c.verbo}</span>
                    <span className="mt-2 text-[17px] font-semibold leading-snug group-hover:underline">{c.titulo}</span>
                    <span className="mt-auto pt-6 text-[14.5px] ge-suave">
                      {t ? (
                        <>
                          Próxima: {t.city}, <span className="ge-estreito font-bold text-[var(--noite)]">{dataLinha(t)}</span>
                        </>
                      ) : (
                        "Sem turma programada"
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Método ── */}
      <section aria-labelledby="ge-metodo-t" className="py-20 lg:py-28">
        <div className={`${WRAP} ${PX} grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end`}>
          <h2 id="ge-metodo-t" className="ge-t ge-h2 max-w-[14ch]">
            Você vai errar aqui, na simulação.
          </h2>
          <p className="ge-corpo max-w-[46ch]">
            É para isso que a aula existe. A teoria vem junto da prática, com simulações realísticas, materiais e equipamentos, e professores com experiência assistencial ao seu lado.
          </p>
        </div>
      </section>

      {/* ── Marcelo ── */}
      <section aria-labelledby="ge-marcelo-t" className="border-t border-[var(--linha)] py-20 lg:py-28">
        <div className={`${WRAP} ${PX} grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center`}>
          {MIDIAS.marcelo ? (
            <div className="relative aspect-[4/5] max-w-[440px] overflow-hidden rounded-lg bg-[var(--gelo)]">
              <Image src={MIDIAS.marcelo.src} alt={MIDIAS.marcelo.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
            </div>
          ) : (
            <p aria-hidden="true" className="ge-t ge-largo text-[clamp(2.4rem,1.4rem+3.6vw,4.6rem)] leading-[0.95] text-[var(--nitrila)]">
              Marcelo
              <br />
              Dell&apos;Aglio
              <br />
              Gomes
            </p>
          )}
          <div>
            <h2 id="ge-marcelo-t" className="ge-t ge-h2">
              Marcelo ensina o que faz.
            </h2>
            <p className="ge-corpo mt-6 max-w-[48ch]">
              Enfermeiro, instrutor e gestor na área da saúde, Marcelo Dell&apos;Aglio Gomes fundou a {INSTITUICAO.sigla} para formar estudantes e profissionais com conteúdo técnico e prática orientada.
            </p>
          </div>
        </div>
      </section>

      {/* ── Mural ── */}
      {MURAL.length > 0 && (
        <section aria-labelledby="ge-mural-t" className="ge-gelo py-20 lg:py-24">
          <div className={`${WRAP} ${PX}`}>
            <h2 id="ge-mural-t" className="ge-t ge-h3">
              Turmas que já passaram por aqui.
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {MURAL.map((r) => (
                <li key={r.id}>
                  <figure>
                    <div className="relative aspect-[1072/751] overflow-hidden rounded-md bg-white">
                      <Image src={r.foto.src} alt={r.foto.alt} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                    </div>
                    <figcaption className="ge-legenda mt-2">{[r.foto.legenda, r.cidade, r.data].filter(Boolean).join(" · ")}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Equipes e escolas ── */}
      <section aria-label="Treinamento para instituições" className="py-20 lg:py-28">
        <div className={`${WRAP} ${PX} grid gap-px overflow-hidden rounded-lg bg-[var(--linha)] md:grid-cols-2`}>
          <div className="bg-white p-8 lg:p-12">
            <h2 className="ge-t ge-h3">Treinamos sua equipe onde ela trabalha.</h2>
            <p className="ge-corpo mt-4 max-w-[40ch] ge-suave">Capacitações personalizadas para hospitais, clínicas e empresas, de forma pontual ou como educação continuada.</p>
            <Botao href={`${ROTA}/equipes`} v="ir" className="mt-8">
              Pedir proposta para minha equipe
            </Botao>
          </div>
          <div className="bg-white p-8 lg:p-12">
            <h2 className="ge-t ge-h3">Primeiros socorros para a escola.</h2>
            <p className="ge-corpo mt-4 max-w-[40ch] ge-suave">Capacitação de professores e funcionários, na própria escola, com foco em bebês e crianças.</p>
            <Botao href={`${ROTA}/escolas`} v="ver" className="mt-8">
              Ver a capacitação para escolas
            </Botao>
          </div>
        </div>
      </section>

      {/* ── Contato ── */}
      {wa && (
        <section aria-labelledby="ge-contato-t" className="ge-escuro bg-[var(--noite)] py-20 text-white lg:py-28">
          <div className={`${WRAP} ${PX} flex flex-wrap items-end justify-between gap-8`}>
            <h2 id="ge-contato-t" className="ge-t ge-h2 max-w-[16ch]">
              Ficou uma dúvida? Pergunte a quem dá o curso.
            </h2>
            <Botao href={wa} v="reservar" evento={["getesp_whatsapp_click", { origem: "contato" }]}>
              Conversar no WhatsApp
            </Botao>
          </div>
        </section>
      )}
    </>
  );
}
