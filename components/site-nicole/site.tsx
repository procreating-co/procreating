import Image from "next/image";
import { AgendaInline, AgendaPopup } from "./agenda";
import { Ampliar } from "./ampliar";
import { Assinatura } from "./assinatura";
import { Cabecalho } from "./cabecalho";
import { AGENDA, ARTISTA, BLOCO_02, CASES, CREDITO, CTA, FAQ, FOTOS_REAIS, GALERIA, HERO, HISTORIAS, MARCA, RETRATO, indiceGaleria, type Foto } from "./conteudo";
import { Filme, PausarFilme } from "./filme";
import { Jornada } from "./jornada";

const Linhas = ({ linhas }: { linhas: string[] }) => (
  <>
    {linhas.map((l, i) => (
      <span key={l} className={`sn-linha sn-linha--${i + 1}`}>
        <span>{l}</span>
      </span>
    ))}
  </>
);

/** Botão-foto que abre a visualização ampliada (mesma interação da LP). */
function Foto({ f, sizes, className, prioridade }: { f: Foto; sizes: string; className?: string; prioridade?: boolean }) {
  return (
    <button type="button" className={`sn-foto ${className ?? ""}`} data-ampliar={indiceGaleria(f)} aria-label={`Ampliar: ${f.alt}`}>
      <Image src={f.src} alt="" width={f.largura} height={f.altura} sizes={sizes} priority={prioridade} style={{ objectPosition: f.foco }} />
      {f.ia && <span className="sn-selo">Ilustração gerada por IA · provisória</span>}
    </button>
  );
}

export function SiteNicole() {
  return (
    <div className="sn" id="topo">
      <a className="sn-pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho />

      <main id="conteudo">
        {/* 01 HERO + 02 abertura: o filme se fecha numa janela vertical e a primeira foto sobe nela */}
        <div className="sn-palco">
          <div className="sn-palco__pin">
            <section className="sn-hero" aria-labelledby="sn-h1">
              <div className="sn-hero__janela">
                <Filme />
                <div className="sn-hero__veu" aria-hidden="true" />
              </div>
              <div className="sn-hero__ui">
                <h1 id="sn-h1" className="sn-hero__h1">
                  <Linhas linhas={HERO.h1} />
                </h1>
                <div className="sn-hero__lado">
                  <p className="sn-hero__sub">{HERO.sub}</p>
                  <a className="sn-cta sn-cta--claro" href="#agendamento" data-agendar="hero">
                    {CTA} <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
              <PausarFilme />
            </section>

            <section className="sn-camp" aria-labelledby="sn-camp-t">
              <h2 id="sn-camp-t" className="sn-camp__t">
                <Linhas linhas={BLOCO_02.h2} />
              </h2>
              <Foto f={FOTOS_REAIS.noiva} className="sn-camp__foto" sizes="(min-width: 900px) 32vw, 78vw" />
            </section>
          </div>
        </div>

        {/* 02 · G2 — cases com camadas em profundidade (3D-2) */}
        <section className="sn-casos" aria-label="Cases das noivas">
          <header className="sn-casos__topo">
            <p className="sn-rotulo">02 · Cases, fotos e vídeos</p>
            <p className="sn-casos__intro">{BLOCO_02.intro}</p>
          </header>

          <div className="sn-casos__real">
            <Foto f={FOTOS_REAIS.batom} className="sn-casos__realfoto" sizes="(min-width: 900px) 40vw, 100vw" />
            <p className="sn-legenda">Fotografias reais · trabalho da Nicole</p>
          </div>

          <div className="sn-aviso-ia" role="note">
            <span className="sn-pendente">Provisório</span>
            <p>Os cases abaixo usam ilustrações geradas por IA apenas para a composição do layout. Não são trabalhos da Nicole e serão substituídos por fotos e vídeos reais autorizados.</p>
          </div>

          <ol className="sn-casos__lista">
            {CASES.map((c, i) => (
              <li key={c.id} className="sn-caso" data-lado={i % 2 ? "d" : "e"}>
                <div className="sn-caso__camadas">
                  <Foto f={c.capa} className="sn-caso__capa" sizes="(min-width: 900px) 38vw, 82vw" />
                  <Foto f={c.detalhe} className="sn-caso__detalhe" sizes="(min-width: 900px) 18vw, 42vw" />
                </div>
                <div className="sn-caso__info">
                  <p className="sn-caso__num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="sn-caso__t">{c.titulo}</h3>
                  <p className="sn-caso__p">{c.texto}</p>
                  {c.video ? (
                    <video className="sn-caso__video" src={c.video.src} poster={c.video.poster} controls playsInline preload="none" />
                  ) : (
                    <div className="sn-caso__video sn-caso__video--vazio" role="img" aria-label="Vídeo a inserir">
                      <span aria-hidden="true">▶</span>
                      <p>Vídeo a inserir</p>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Jornada />
        <Assinatura />

        {/* 05 · Artista — retrato real */}
        <section id="artista" className="sn-art" aria-labelledby="sn-art-t">
          <figure className="sn-art__retrato">
            <Image src={RETRATO.src} alt={RETRATO.alt} width={RETRATO.largura} height={RETRATO.altura} sizes="(min-width: 900px) 42vw, 100vw" style={{ objectPosition: RETRATO.foco }} />
          </figure>
          <div className="sn-art__texto">
            <p className="sn-rotulo">05 · {ARTISTA.rotulo}</p>
            <h2 id="sn-art-t" className="sn-art__nome">
              <span>Nicole</span> <span>Kaspary</span>
            </h2>
            <p className="sn-art__oficio">Maquiadora de noivas</p>
            <p className="sn-art__p">{ARTISTA.texto}</p>
            <p className="sn-art__frase">{ARTISTA.detalhe}</p>
          </div>
        </section>

        {/* 06 · Histórias reais — apenas estado pendente até haver relatos autorizados */}
        <section id="historias" className="sn-hist" aria-labelledby="sn-hist-t">
          <p className="sn-rotulo">06 · Histórias reais</p>
          <h2 id="sn-hist-t" className="sn-h2">
            <Linhas linhas={HISTORIAS.h2} />
          </h2>
          {HISTORIAS.itens.length === 0 && (
            <div className="sn-hist__vazio">
              <span className="sn-pendente">Conteúdo pendente</span>
              <p>{HISTORIAS.pendente}</p>
            </div>
          )}
        </section>

        {/* 07 · Agendamento — Calendly inline (ou aviso de configuração pendente) */}
        <section id="agendamento" className="sn-agenda" aria-labelledby="sn-agenda-t">
          <div className="sn-agenda__topo">
            <p className="sn-rotulo">07 · Agendamento</p>
            <h2 id="sn-agenda-t" className="sn-h2 sn-h2--claro">
              <Linhas linhas={AGENDA.h2} />
            </h2>
            <p className="sn-agenda__p">{AGENDA.texto}</p>
          </div>
          <AgendaInline />
        </section>

        {/* 08 · FAQ */}
        <section id="faq" className="sn-faq" aria-labelledby="sn-faq-t">
          <p className="sn-rotulo">08 · Perguntas frequentes</p>
          <h2 id="sn-faq-t" className="sn-h2">
            Perguntas frequentes.
          </h2>
          <div className="sn-faq__lista">
            {FAQ.map((q) => (
              <details key={q.p} className="sn-faq__item">
                <summary>
                  <span>{q.p}</span>
                  <span className="sn-faq__mais" aria-hidden="true" />
                </summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="sn-rod">
        <p className="sn-rod__nome">{MARCA.nome}</p>
        <div className="sn-rod__linha">
          <p>Maquiadora de noivas</p>
          <a href={MARCA.privacidade}>Política de privacidade</a>
          <p className="sn-rod__cred">{CREDITO}</p>
        </div>
      </footer>

      <Ampliar fotos={GALERIA} />
      <AgendaPopup />
    </div>
  );
}
