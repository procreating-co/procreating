import Image from "next/image";
import { Botao, LinkTexto, Marca } from "./base";
import { PX, WRAP } from "./estilo";
import { Busca } from "./busca";
import { CIDADES, ETAPAS, INSTITUICAO, MIDIAS, ROTA } from "./dados";
import { linkWhatsapp } from "./cronograma";
import type { Turma } from "./dados";
import { VideoFundo } from "./video";

const juntar = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);

/**
 * Página inicial (V13 · redução editorial). Cinco blocos, nenhum menu:
 *  1. hero cinematográfico (vídeo, título, um CTA);
 *  2. busca única de turmas;
 *  3. o conhecimento na prática;
 *  4. a GETESP e Marcelo Gomes;
 *  5. instituições e contato.
 * Detalhes de turma, valores, certificação e perguntas ficam nas páginas internas.
 */
export function Inicio({ proximas }: { proximas: Turma[] }) {
  const wa = linkWhatsapp("Olá! Tenho uma dúvida sobre os cursos da GETESP.");
  const foto = MIDIAS.galeria[0] ?? null;
  return (
    <>
      {/* ── 1. Hero ── */}
      <section aria-labelledby="ge-h1" className="ge-hero">
        <div className="ge-hero-palco ge-escuro">
          {MIDIAS.heroVideo && <VideoFundo {...MIDIAS.heroVideo} />}
          <div className={`ge-hero-conteudo ${WRAP} ${PX} pb-12 pt-7 lg:pb-20 lg:pt-9`}>
            <Marca escuro />
            <div>
              <h1 id="ge-h1" className="ge-t ge-h1">
                <span className="ge-mascara">Cursos e Treinamentos</span>
                <span className="ge-mascara">em Saúde.</span>
              </h1>
              <p className="ge-entra mt-6 max-w-[40ch] text-[clamp(1.15rem,1rem+0.7vw,1.5rem)] leading-snug text-white/80">
                Conhecimento que se desenvolve na prática.
              </p>
              <div className="ge-entra mt-10">
                <Botao href={`${ROTA}/cursos`} v="acao" evento={["getesp_cta_click", { origem: "hero" }]}>
                  Explorar cursos <span className="ge-seta" aria-hidden="true">→</span>
                </Botao>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Busca ── */}
      <section id="turmas" aria-labelledby="ge-turmas-t" className="scroll-mt-6 py-24 lg:py-32">
        <div className={`${WRAP} ${PX} grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
          <div>
            <p className="ge-rotulo ge-suave">Agenda 2027</p>
            <h2 id="ge-turmas-t" className="ge-t ge-h2 mt-4 max-w-[12ch]">
              Encontre sua próxima turma.
            </h2>
          </div>
          <Busca proximas={proximas} titulo="Encontre sua próxima turma por curso ou cidade" />
        </div>
      </section>

      {/* ── 3. O conhecimento na prática ── */}
      <section aria-labelledby="ge-pratica-t" className="border-t border-[var(--linha)] py-24 lg:py-32">
        <div className={`${WRAP} ${PX}`}>
          <p className="ge-rotulo ge-suave">O conhecimento na prática</p>
          <h2 id="ge-pratica-t" className="ge-t ge-h2 mt-4 max-w-[18ch]">
            Aprender exige prática. E a prática exige orientação.
          </h2>
          <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
            {foto && (
              <figure>
                <div className="ge-foto ge-foto-abre aspect-[1072/751]">
                  <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 92vw" className="object-cover" />
                </div>
                {foto.legenda && <figcaption className="ge-legenda mt-3">{foto.legenda}</figcaption>}
              </figure>
            )}
            <div>
              <p className="ge-corpo max-w-[44ch]">
                A teoria vem junto da prática: simulações realísticas, materiais e equipamentos, e professores com experiência assistencial acompanhando cada etapa.
              </p>
              <ol className="mt-10 border-t border-[var(--linha)]">
                {ETAPAS.map((e) => (
                  <li key={e.id} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[var(--linha)] py-5">
                    <span className="ge-estreito text-[15px] font-semibold ge-suave">{e.n}</span>
                    <span>
                      <span className="block text-[17px] font-bold">{e.nome}</span>
                      <span className="mt-1 block text-[15px] ge-suave">{e.texto}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. A GETESP e Marcelo Gomes ── */}
      <section aria-labelledby="ge-sobre-t" className="ge-painel py-24 lg:py-32">
        <div className={`${WRAP} ${PX} grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-16`}>
          {MIDIAS.marcelo ? (
            <div className="ge-foto aspect-[4/5] max-w-[460px]">
              <Image src={MIDIAS.marcelo.src} alt={MIDIAS.marcelo.alt} fill sizes="(min-width: 1024px) 460px, 90vw" className="object-cover" />
            </div>
          ) : (
            <p aria-hidden="true" className="ge-t text-[clamp(3rem,1.4rem+5.4vw,6.4rem)] leading-[0.92] tracking-[-0.045em]">
              Marcelo
              <br />
              Dell&apos;Aglio
              <br />
              Gomes<span className="text-[var(--sinal)]">.</span>
            </p>
          )}
          <div>
            <p className="ge-rotulo ge-suave">A {INSTITUICAO.sigla} e Marcelo Gomes</p>
            <h2 id="ge-sobre-t" className="ge-t ge-h2 mt-4 max-w-[16ch]">
              Experiência que se transforma em conhecimento.
            </h2>
            <p className="ge-corpo mt-6 max-w-[48ch]">
              Enfermeiro, instrutor e gestor na área da saúde, Marcelo Dell&apos;Aglio Gomes fundou a {INSTITUICAO.sigla} para formar estudantes e profissionais com conteúdo técnico e prática orientada.
            </p>
            <p className="ge-corpo mt-4 max-w-[48ch] ge-suave">Turmas presenciais em {juntar(CIDADES.map((c) => c.nome))}.</p>
          </div>
        </div>
      </section>

      {/* ── 5. Instituições e contato ── */}
      <section aria-label="Instituições e contato" className="py-24 lg:py-32">
        <div className={`${WRAP} ${PX} grid gap-16 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <p className="ge-rotulo ge-suave">Para instituições</p>
            <h2 className="ge-t ge-h2 mt-4 max-w-[15ch]">Treinamentos para a sua equipe.</h2>
            <p className="ge-corpo mt-6 max-w-[44ch] ge-suave">
              Capacitações personalizadas para hospitais, clínicas, empresas e escolas, de forma pontual ou como educação continuada.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Botao href={`${ROTA}/equipes`} v="ir" evento={["getesp_corporate_inquiry_click", { origem: "inicio" }]}>
                Solicitar proposta
              </Botao>
              <LinkTexto href={`${ROTA}/escolas`}>Primeiros socorros para escolas</LinkTexto>
            </div>
          </div>
          {wa && (
            <div className="border-t border-[var(--tinta)] pt-10 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
              <p className="ge-rotulo ge-suave">Contato</p>
              <h2 className="ge-t ge-h2 mt-4 max-w-[14ch]">Fale com quem dá o curso.</h2>
              <p className="ge-corpo mt-6 max-w-[40ch] ge-suave">Dúvidas sobre cursos, turmas, valores e inscrições.</p>
              <Botao href={wa} v="acao" className="mt-9" evento={["getesp_whatsapp_click", { origem: "contato" }]}>
                Conversar no WhatsApp
              </Botao>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
