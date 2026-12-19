import Image from "next/image";
import { Fragment } from "react";
import { AgendaInline, AgendaPopup, BotaoAgendar } from "./agenda";
import { Ampliar } from "./ampliar";
import { Assinatura } from "./assinatura";
import { Cabecalho } from "./cabecalho";
import { AGENDA, ARTISTA, CALENDLY_URL, CREDITO, CTA, F, FAQ, GALERIA, HERO, HISTORIAS, MARCA, NAV, PORTFOLIO, RETRATO, indiceGaleria, numeracao, type Foto } from "./conteudo";
import { Filme, PausarFilme } from "./filme";
import { Jornada } from "./jornada";
import { Magnetico } from "./magnetico";

/** Texto com revelação palavra a palavra (máscara): cada palavra sobe de dentro da própria linha. */
function Palavras({ texto, atraso = 0 }: { texto: string; atraso?: number }) {
  const ps = texto.split(" ");
  return (
    <>
      {ps.map((p, i) => (
        <Fragment key={i}>
          <span className="sn-p" style={{ ["--i" as string]: i + atraso }}>
            <span>{p}</span>
          </span>
          {i < ps.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Fotografia do portfólio: abre a visualização ampliada (mesma interação da LP). */
function Quadro({ f, sizes, className, legenda, n }: { f: Foto; sizes: string; className: string; legenda?: string; n?: number }) {
  return (
    <figure className={`sn-q ${className}`}>
      <button type="button" className="sn-q__btn" data-ampliar={indiceGaleria(f)} aria-label={`Ampliar fotografia: ${f.alt}`}>
        <Image src={f.src} alt="" width={f.largura} height={f.altura} sizes={sizes} style={{ objectPosition: f.foco }} />
      </button>
      {legenda && (
        <figcaption className="sn-q__leg">
          <span>{String(n).padStart(2, "0")}</span> {legenda}
        </figcaption>
      )}
    </figure>
  );
}

export function SiteNicole() {
  const temHistorias = HISTORIAS.itens.length > 0;
  const num = numeracao(temHistorias);
  const L = PORTFOLIO.legendas;

  return (
    <div className="sn" id="topo">
      <a className="sn-pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho />

      <main id="conteudo">
        {/* 01 · HERO → abertura do portfólio (transição de campanha da LP) */}
        <div className="sn-palco" data-tema="video">
          <div className="sn-palco__pin">
            <section className="sn-hero" aria-labelledby="sn-h1">
              <div className="sn-hero__janela">
                <Filme />
                <div className="sn-hero__veu" aria-hidden="true" />
              </div>
              <div className="sn-hero__ui">
                <p className="sn-hero__eyebrow">{HERO.eyebrow}</p>
                <h1 id="sn-h1" className="sn-hero__h1">
                  {HERO.h1.map((l, i) => (
                    <span key={l} className={`sn-hero__l sn-hero__l--${i + 1}`}>
                      <Palavras texto={l} atraso={i * 2} />{" "}
                    </span>
                  ))}
                </h1>
                <div className="sn-hero__lado">
                  <p className="sn-hero__sub">{HERO.sub}</p>
                  <div className="sn-hero__ctas">
                    <Magnetico>
                      <BotaoAgendar origem="hero" className="sn-btn sn-btn--claro">
                        {CTA.principal}
                      </BotaoAgendar>
                    </Magnetico>
                    <a className="sn-link sn-link--claro" href="#portfolio">
                      {CTA.trabalhos}
                    </a>
                  </div>
                </div>
              </div>
              <span className="sn-hero__rolar" aria-hidden="true" />
              <PausarFilme />
            </section>

            <div className="sn-camp">
              <p className="sn-camp__eyebrow">
                {num("portfolio")} Portfólio
              </p>
              <h2 id="sn-port-t" className="sn-camp__t">
                {PORTFOLIO.h2.map((l, i) => (
                  <span key={l} className={`sn-camp__l sn-camp__l--${i + 1}`}>
                    <span>{l}</span>{" "}
                  </span>
                ))}
              </h2>
              <button type="button" className="sn-camp__foto" data-ampliar={indiceGaleria(F.noiva)} aria-label={`Ampliar fotografia: ${F.noiva.alt}`}>
                <Image src={F.noiva.src} alt="" width={F.noiva.largura} height={F.noiva.altura} sizes="(min-width: 900px) 32vw, 80vw" style={{ objectPosition: F.noiva.foco }} />
              </button>
            </div>
          </div>
        </div>

        {/* 02 · PORTFÓLIO — G2 galeria editorial, planos em profundidade (3D-2) */}
        <section id="portfolio" className="sn-port" data-tema="claro" aria-labelledby="sn-port-t">
          <div className="sn-port__a">
            <Quadro f={F.preparo} className="sn-port__preparo" sizes="(min-width: 900px) 52vw, 88vw" legenda={L.preparo} n={1} />
            <Quadro f={F.labios} className="sn-port__labios" sizes="(min-width: 900px) 30vw, 58vw" legenda={L.labios} n={2} />
          </div>

          <Quadro f={F.veu} className="sn-port__veu" sizes="100vw" legenda={L.veu} n={3} />

          <div className="sn-port__c">
            <Quadro f={F.perfume} className="sn-port__perfume" sizes="(min-width: 900px) 34vw, 72vw" legenda={L.perfume} n={4} />
            <p className="sn-port__texto">
              <Palavras texto={PORTFOLIO.texto} />
            </p>
          </div>
        </section>

        {/* 03 · JORNADA — J2 scroll cinematográfico */}
        <Jornada eyebrow={`${num("experiencia")} A experiência`} />

        {/* 04 · ASSINATURA — fundo vinho, 3D-3 imersivo */}
        <Assinatura eyebrow={`${num("beleza")} A beleza`} />

        {/* 05 · CONHEÇA NICOLE */}
        <section id="artista" className="sn-art" data-tema="claro" aria-labelledby="sn-art-t">
          <figure className="sn-art__foto">
            <Image src={RETRATO.src} alt={RETRATO.alt} width={RETRATO.largura} height={RETRATO.altura} sizes="(min-width: 900px) 40vw, 86vw" style={{ objectPosition: RETRATO.foco }} />
          </figure>
          <div className="sn-art__texto">
            <p className="sn-eyebrow">{num("artista")} A artista</p>
            <h2 id="sn-art-t" className="sn-h2">
              <Palavras texto={ARTISTA.h2} />
            </h2>
            <p className="sn-art__id">
              <strong>{ARTISTA.nome}</strong>
              <span>{ARTISTA.oficio}</span>
            </p>
            <div className="sn-art__bio">
              {ARTISTA.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="sn-art__final">{ARTISTA.final}</p>
          </div>
        </section>

        {/* 06 · HISTÓRIAS REAIS — só com depoimentos reais autorizados */}
        {temHistorias && (
          <section id="historias" className="sn-hist" data-tema="claro" aria-labelledby="sn-hist-t">
            <p className="sn-eyebrow">{num("historias")} Histórias</p>
            <h2 id="sn-hist-t" className="sn-h2">
              {HISTORIAS.h2}
            </h2>
            <p className="sn-hist__texto">{HISTORIAS.texto}</p>
            {HISTORIAS.itens.map((h) => (
              <figure key={h.nome} className="sn-hist__item">
                <Image src={h.foto.src} alt={h.foto.alt} width={h.foto.largura} height={h.foto.altura} sizes="(min-width: 900px) 30vw, 80vw" />
                <blockquote>{h.texto}</blockquote>
                <figcaption>{h.nome}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* 07 · AGENDAMENTO — Calendly (C3) */}
        <section id="agendamento" className="sn-agenda" data-tema="escuro" aria-labelledby="sn-agenda-t">
          <div className="sn-agenda__texto">
            <p className="sn-eyebrow">
              {num("agenda")} {AGENDA.eyebrow}
            </p>
            <h2 id="sn-agenda-t" className="sn-h2">
              <Palavras texto={AGENDA.h2} />
            </h2>
            {AGENDA.texto.map((p) => (
              <p key={p} className="sn-agenda__p">
                {p}
              </p>
            ))}
            {CALENDLY_URL && (
              <Magnetico>
                <BotaoAgendar origem="agenda" className="sn-btn sn-btn--claro">
                  {CTA.principal}
                </BotaoAgendar>
              </Magnetico>
            )}
            <p className="sn-agenda__micro">{AGENDA.micro}</p>
          </div>
          <AgendaInline />
        </section>

        {/* 08 · FAQ */}
        <section id="faq" className="sn-faq" data-tema="claro" aria-labelledby="sn-faq-t">
          <div className="sn-faq__topo">
            <p className="sn-eyebrow">
              {num("faq")} {FAQ.eyebrow}
            </p>
            <h2 id="sn-faq-t" className="sn-h2">
              {FAQ.h2}
            </h2>
          </div>
          <div className="sn-faq__lista">
            {FAQ.itens.map((q) => (
              <details key={q.p} className="sn-faq__item" name="sn-faq">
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

      <footer className="sn-rod" data-tema="escuro">
        <div className="sn-rod__marca">
          <p className="sn-rod__nome">{MARCA.nome}</p>
          <p className="sn-rod__oficio">{MARCA.oficio}</p>
        </div>
        <nav className="sn-rod__nav" aria-label="Rodapé">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.rotulo}</a>
              </li>
            ))}
            <li>
              <BotaoAgendar origem="rodape" className="sn-rod__agendar">
                {CTA.curto}
              </BotaoAgendar>
            </li>
            <li>
              <a href={MARCA.privacidade}>Política de privacidade</a>
            </li>
          </ul>
        </nav>
        <p className="sn-rod__cred">{CREDITO}</p>
      </footer>

      <Ampliar fotos={GALERIA} />
      <AgendaPopup />
    </div>
  );
}
