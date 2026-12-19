import Image from "next/image";
import { Fragment } from "react";
import { AgendaInline, AgendaPopup, BotaoAgendar } from "./agenda";
import { Ampliar } from "./ampliar";
import { Cabecalho } from "./cabecalho";
import { AGENDA, ARTISTA, ASSINATURA, CALENDLY_URL, CREDITO, CTA, F, FAQ, GALERIA, HERO, HISTORIAS, MARCA, NAV, PORTFOLIO, RETRATO, indiceGaleria, numeracao, type Foto } from "./conteudo";
import { Detalhes } from "./detalhes";
import { Filme, PausarFilme } from "./filme";
import { Jornada } from "./jornada";
import { Magnetico } from "./magnetico";
import { Cena, Progresso, Pronto } from "./movimento";

/**
 * /site/nicole — V3 editorial. Direção: preto profundo, branco e papel; fotografia como protagonista.
 * Movimento: a gramática da Leiteria Verão (palco sticky com `--p`, títulos por linha em máscara,
 * revelação ao entrar, texto que se preenche com a rolagem, tela 9:16 temporizada, revelação
 * circular, camadas que assentam). Ver `movimento.tsx`.
 */

/** Título por linhas: cada linha sobe de dentro da própria máscara (lv-l / lv-sobe da Leiteria). */
function Linhas({ linhas, recuo = false }: { linhas: string[]; recuo?: boolean }) {
  return (
    <>
      {linhas.map((l, i) => (
        <Fragment key={l}>
          <span className={`sn-l${recuo ? ` sn-l--r${i}` : ""}`}>
            <span style={{ ["--i" as string]: i }}>{l}</span>
          </span>
          {i < linhas.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Fotografia do portfólio: cortina de baixo para cima ao entrar, parallax interno e ampliação. */
function Quadro({ f, sizes, className, legenda, n, prioridade }: { f: Foto; sizes: string; className: string; legenda?: string; n?: number; prioridade?: boolean }) {
  return (
    <figure className={`sn-q ${className}`} data-revela="">
      <button type="button" className="sn-q__btn" data-ampliar={indiceGaleria(f)} aria-label={`Ampliar fotografia: ${f.alt}`}>
        <Image src={f.src} alt="" width={f.largura} height={f.altura} sizes={sizes} priority={prioridade} style={{ objectPosition: f.foco }} />
      </button>
      {legenda && (
        <figcaption className="sn-q__leg">
          <span>{String(n).padStart(2, "0")}</span>
          {legenda}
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
      <Progresso />
      <Cabecalho />

      <main id="conteudo">
        {/* 01 · HERO — palco sticky: o filme se fecha numa janela e vira o primeiro retrato do portfólio */}
        <Cena modo="fixo" className="sn-palco" tema="video">
          <div className="sn-palco__pin">
            <div className="sn-palco__janela">
              <Filme />
              <div className="sn-hero__veu" aria-hidden="true" />
            </div>

            <section className="sn-hero" aria-labelledby="sn-h1">
              <p className="sn-hero__eyebrow">
                <span aria-hidden="true" />
                {HERO.eyebrow}
              </p>
              <h1 id="sn-h1" className="sn-hero__h1">
                <Linhas linhas={HERO.h1} recuo />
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
              <p className="sn-hero__rolar" aria-hidden="true">
                <span>Role</span>
                <i />
              </p>
              <PausarFilme />
            </section>

            {/* abertura do portfólio: título de campanha ao redor da janela */}
            <div className="sn-camp">
              <p className="sn-camp__eyebrow">
                {num("portfolio")} Portfólio
              </p>
              <h2 id="sn-port-t" className="sn-camp__t">
                {PORTFOLIO.h2.map((l, i) => (
                  <span key={l} className={`sn-camp__l sn-camp__l--${i + 1}`}>
                    {l}{" "}
                  </span>
                ))}
              </h2>
              <button type="button" className="sn-camp__foto" data-ampliar={indiceGaleria(F.noiva)} aria-label={`Ampliar fotografia: ${F.noiva.alt}`}>
                <Image src={F.noiva.src} alt="" width={F.noiva.largura} height={F.noiva.altura} sizes="(min-width: 900px) 34vw, 72vw" style={{ objectPosition: F.noiva.foco }} />
              </button>
            </div>
          </div>
        </Cena>

        {/* 02 · PORTFÓLIO — grid editorial, imagem que expande para a tela inteira e a tela de detalhes */}
        <section id="portfolio" className="sn-port" data-tema="escuro" aria-labelledby="sn-port-t">
          <div className="sn-port__a">
            <Quadro f={F.preparo} className="sn-port__preparo" sizes="(min-width: 900px) 50vw, 92vw" legenda={L.preparo} n={1} />
            <div className="sn-port__manifesto">
              <p className="sn-preenche">{PORTFOLIO.texto}</p>
            </div>
          </div>

          <Cena modo="passagem" className="sn-expande">
            <button type="button" className="sn-expande__btn" data-ampliar={indiceGaleria(F.veu)} aria-label={`Ampliar fotografia: ${F.veu.alt}`}>
              <Image src={F.veu.src} alt="" width={F.veu.largura} height={F.veu.altura} sizes="100vw" style={{ objectPosition: F.veu.foco }} />
            </button>
            <p className="sn-expande__leg">
              <span>02</span>
              {L.veu}
            </p>
          </Cena>

          <Detalhes />
        </section>

        {/* 03 · A ASSINATURA — manifesto: a fotografia se abre num círculo e poucas palavras */}
        <Cena modo="fixo" as="section" className="sn-ass" tema="escuro" rotulo="sn-ass-t">
          <div className="sn-ass__pin">
            <figure className="sn-ass__foto">
              <Image src={ASSINATURA.principal.src} alt={ASSINATURA.principal.alt} width={ASSINATURA.principal.largura} height={ASSINATURA.principal.altura} sizes="100vw" style={{ objectPosition: ASSINATURA.principal.foco }} />
            </figure>
            <div className="sn-ass__texto">
              <p className="sn-eyebrow">{num("beleza")} A assinatura</p>
              <h2 id="sn-ass-t" className="sn-ass__t">
                {ASSINATURA.h2}
              </h2>
              <p className="sn-ass__destaque">{ASSINATURA.destaque}</p>
            </div>
          </div>
        </Cena>

        {/* 04 · A EXPERIÊNCIA — narrativa sticky em quatro capítulos */}
        <Jornada eyebrow={`${num("experiencia")} A experiência`} />

        {/* 05 · A ARTISTA */}
        <section id="artista" className="sn-art" data-tema="escuro" aria-labelledby="sn-art-t">
          <figure className="sn-art__foto" data-revela="">
            <Image src={RETRATO.src} alt={RETRATO.alt} width={RETRATO.largura} height={RETRATO.altura} sizes="(min-width: 900px) 46vw, 92vw" style={{ objectPosition: RETRATO.foco }} />
          </figure>
          <div className="sn-art__texto">
            <p className="sn-eyebrow" data-revela="">
              {num("artista")} A artista
            </p>
            <h2 id="sn-art-t" className="sn-h2" data-revela="">
              {ARTISTA.h2}
            </h2>
            <p className="sn-art__id" data-revela="">
              <strong>{ARTISTA.nome}</strong>
              <span>{ARTISTA.oficio}</span>
            </p>
            <div className="sn-art__bio" data-revela="">
              {ARTISTA.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="sn-art__final sn-preenche">{ARTISTA.final}</p>
          </div>
        </section>

        {/* 06 · HISTÓRIAS REAIS — só com depoimentos reais autorizados (hoje: nenhum, bloco oculto) */}
        {temHistorias && (
          <section id="historias" className="sn-hist" data-tema="claro" aria-labelledby="sn-hist-t">
            <p className="sn-eyebrow">{num("historias")} Histórias</p>
            <h2 id="sn-hist-t" className="sn-h2">
              {HISTORIAS.h2}
            </h2>
            <p className="sn-hist__texto">{HISTORIAS.texto}</p>
            {HISTORIAS.itens.map((h) => (
              <figure key={h.nome} className="sn-hist__item" data-revela="">
                <Image src={h.foto.src} alt={h.foto.alt} width={h.foto.largura} height={h.foto.altura} sizes="(min-width: 900px) 30vw, 80vw" />
                <blockquote>{h.texto}</blockquote>
                <figcaption>{h.nome}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* 07 · AGENDAMENTO — encerramento: fotografia grande que assenta, título e a agenda */}
        <section id="agendamento" className="sn-agenda" data-tema="escuro" aria-labelledby="sn-agenda-t">
          <Cena modo="passagem" className="sn-fim">
            <div className="sn-fim__foto" aria-hidden="true">
              <Image src={F.preparo.src} alt="" width={F.preparo.largura} height={F.preparo.altura} sizes="100vw" style={{ objectPosition: "50% 30%" }} />
            </div>
            <div className="sn-fim__texto" data-revela="">
              <p className="sn-eyebrow">
                {num("agenda")} {AGENDA.eyebrow}
              </p>
              <h2 id="sn-agenda-t" className="sn-fim__t">
                <Linhas linhas={AGENDA.linhas} />
              </h2>
            </div>
          </Cena>
          <div className="sn-agenda__corpo">
            <div className="sn-agenda__texto" data-revela="">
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
          </div>
        </section>

        {/* 08 · FAQ — camadas que assentam (Leiteria) e acordeão de uma pergunta por vez */}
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
            {FAQ.itens.map((q, i) => (
              <details key={q.p} className="sn-faq__item" name="sn-faq" data-revela="" style={{ ["--i" as string]: i }}>
                <summary>
                  <span className="sn-faq__n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="sn-faq__q">{q.p}</span>
                  <span className="sn-faq__mais" aria-hidden="true" />
                </summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="sn-rod" data-tema="escuro">
        <div className="sn-rod__topo">
          <p className="sn-rod__oficio">{MARCA.oficio}</p>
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
        </div>
        <p className="sn-rod__nome" data-revela="">
          {MARCA.nome.split(" ").map((p, i) => (
            <Fragment key={p}>
              <span className="sn-l">
                <span style={{ ["--i" as string]: i }}>{p}</span>
              </span>{" "}
            </Fragment>
          ))}
        </p>
        <p className="sn-rod__cred">{CREDITO}</p>
      </footer>

      <Ampliar fotos={GALERIA} />
      <AgendaPopup />
      <Pronto />
    </div>
  );
}
