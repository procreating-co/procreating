import Image from "next/image";
import { Fragment } from "react";
import {
  AGENDAMENTO,
  ARTISTA,
  CONTATO,
  CREDITO,
  CTA_PRINCIPAL,
  DEPOIMENTOS,
  DEPOIMENTOS_COPY,
  FAQ,
  HERO,
  MARCA,
  PLANEJAMENTO,
  PORTFOLIO,
  PORTFOLIO_COPY,
  PORTFOLIO_SEQUENCIA,
  RETRATO,
  SERVICOS,
} from "./content";
import { HeroMedia, MotionToggle } from "./hero-media";
import { Services } from "./services";
import { Journey } from "./journey";
import { Stories } from "./stories";
import { LazyBooking, LazyLightbox } from "./lazy";
import { NkMotion } from "./motion";
import { Arrow } from "./ui";

/** Linhas com máscara: cada linha sobe de dentro do próprio recorte. */
function Lines({ linhas, acento }: { linhas: readonly string[]; acento?: number }) {
  return (
    <>
      {linhas.map((l, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          <span className={`nk-line nk-line--${i + 1}`}>
            <span style={{ ["--i" as string]: i }} className={i === acento ? "nk-it" : undefined}>
              {l}
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

function Cta({ origem, grande }: { origem: string; grande?: boolean }) {
  return (
    <a className={`nk-cta${grande ? " nk-cta--xl" : ""}`} href="#agendamento" data-booking={origem}>
      <span>{CTA_PRINCIPAL}</span>
      <Arrow />
    </a>
  );
}

/**
 * Site de Nicole Kaspary — Maquiadora de Noivas.
 * Filme → (transição de campanha) → portfólio → Nicole → serviços → antes do grande dia →
 * (relatos reais) → conversa. Sem menu; o movimento nasce da rolagem natural.
 */
export function NicoleSite() {
  const wa = CONTATO.whatsapp ? `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}` : null;
  const abertura = PORTFOLIO[0];

  return (
    <div className="nk">
      <a className="nk-skip" href="#portfolio">
        Ir para o conteúdo
      </a>

      <main id="conteudo">
        {/*
          ATIVAÇÃO 01 — Campaign transition.
          O filme ocupa a tela; ao rolar, ele se fecha numa janela vertical, a primeira fotografia
          do portfólio sobe dentro dela e "Selected Brides." se compõe ao redor. Sticky + timeline
          de rolagem (CSS), sem sequestro. Sem suporte / movimento reduzido: blocos em sequência.
        */}
        <div className="nk-stage">
          <div className="nk-stage__pin">
            <header id="topo" className="nk-hero">
              <div className="nk-hero__win">
                <HeroMedia />
                <div className="nk-hero__veil" aria-hidden="true" />
              </div>
              <div className="nk-hero__ui">
                <p className="nk-hero__name">{MARCA.nome}</p>
                <h1 className="nk-hero__h1">
                  <Lines linhas={HERO.h1} acento={2} />
                </h1>
                <div className="nk-hero__aside">
                  <p className="nk-hero__sub">{HERO.sub}</p>
                  <Cta origem="hero" />
                </div>
              </div>
              <MotionToggle />
              <span className="nk-hero__cue" aria-hidden="true" />
            </header>

            <div className="nk-camp">
              <h2 id="portfolio-t" className="nk-camp__t">
                <Lines linhas={PORTFOLIO_COPY.h2} acento={1} />
              </h2>
              <button type="button" className="nk-camp__photo" data-lb={0} aria-label={`Ampliar fotografia: ${abertura.alt}`}>
                <Image
                  src={abertura.src}
                  alt=""
                  data-foto={abertura.id}
                  width={abertura.largura}
                  height={abertura.altura}
                  sizes="(min-width: 900px) 34vw, 100vw"
                  quality={78}
                  loading="lazy"
                  fetchPriority="low"
                  style={{ objectPosition: abertura.foco }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* 02 — Portfólio: composição editorial em escalas diferentes */}
        <section id="portfolio" className="nk-sec nk-port" aria-labelledby="portfolio-t" data-track-view="portfolio_view">
          <div className="nk-pf">
            <p className="nk-pf__note">{PORTFOLIO_COPY.complemento}</p>
            {PORTFOLIO_SEQUENCIA.map(({ foto, abre, pos }) => (
              <figure key={foto.id} className={`nk-pf__item nk-pf--${pos}`}>
                <button type="button" className="nk-pf__btn" data-lb={abre} aria-label={`Ampliar fotografia: ${PORTFOLIO[abre].alt}`}>
                  <span className="nk-pf__img">
                    <Image
                      src={foto.src}
                      alt=""
                      data-foto={foto.id}
                      width={foto.largura}
                      height={foto.altura}
                      sizes={
                        pos === "pano"
                          ? "(min-width: 900px) 84vw, 100vw"
                          : pos === "close"
                            ? "(min-width: 900px) 26vw, 56vw"
                            : "(min-width: 900px) 42vw, 84vw"
                      }
                      quality={75}
                      style={{ objectPosition: foto.foco }}
                    />
                  </span>
                </button>
              </figure>
            ))}
          </div>
        </section>

        {/* 03 — Nicole: página de revista — retrato protagonista, nome atravessando a imagem */}
        <section id="nicole" className="nk-sec nk-artist" aria-labelledby="nicole-t">
          <div className="nk-artist__img">
            <Image
              src={RETRATO.src}
              alt={RETRATO.alt}
              width={RETRATO.largura}
              height={RETRATO.altura}
              sizes="(min-width: 900px) 50vw, 100vw"
              className="nk-pb"
              style={{ objectPosition: RETRATO.foco }}
            />
          </div>
          <h2 id="nicole-t" className="nk-artist__t">
            <span className="nk-artist__l1">Nicole</span> <span className="nk-artist__l2">Kaspary.</span>
          </h2>
          <p className="nk-artist__p">{ARTISTA.texto}</p>
        </section>

        {/* 04 — ATIVAÇÃO 02 — Serviços interativos */}
        <section id="servicos" className="nk-sec nk-serv" aria-labelledby="servicos-t" data-track-view="services_view">
          <Services
            titulo={
              <h2 id="servicos-t" className="nk-serv__t" data-reveal="lines">
                <Lines linhas={SERVICOS.h2} acento={1} />
              </h2>
            }
          />
        </section>

        {/* 05 — ATIVAÇÃO 03 — Beauty journey */}
        <section id="planejamento" className="nk-sec nk-plan" aria-labelledby="planejamento-t">
          <h2 id="planejamento-t" className="nk-plan__t" data-reveal="lines">
            <Lines linhas={PLANEJAMENTO.h2} acento={1} />
          </h2>
          <Journey />
        </section>

        {/* 06 — Relatos reais (somente com autorização; vazio = seção oculta) */}
        {DEPOIMENTOS.length > 0 && (
          <section id="relatos" className="nk-sec nk-stories" aria-labelledby="relatos-t">
            <h2 id="relatos-t" className="nk-stories__t" data-reveal="lines">
              <Lines linhas={[DEPOIMENTOS_COPY.h2]} />
            </h2>
            <Stories />
          </section>
        )}

        {/* 07 — Conversa */}
        <section id="agendamento" className="nk-sec nk-end" aria-labelledby="agendamento-t">
          <h2 id="agendamento-t" className="nk-end__t" data-reveal="lines">
            <Lines linhas={AGENDAMENTO.h2} acento={1} />
          </h2>
          <div className="nk-end__row">
            <div className="nk-end__cta" data-reveal="fade">
              <p>{AGENDAMENTO.texto}</p>
              <Cta origem="appointment" grande />
            </div>
            <div className="nk-faq">
              {FAQ.map((f) => (
                <details key={f.p} name="nk-faq" data-faq>
                  <summary>
                    <span>{f.p}</span>
                    <i aria-hidden="true" />
                  </summary>
                  <p>{f.r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="nk-foot">
        <span>{MARCA.nome}</span>
        <nav aria-label="Links">
          {CONTATO.instagram && (
            <a href={CONTATO.instagram} target="_blank" rel="noopener noreferrer" data-track-click="instagram_click" data-location="footer">
              Instagram
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" data-track-click="whatsapp_click" data-location="footer">
              WhatsApp
            </a>
          )}
          <a href={`${MARCA.rota}/privacidade`}>Política de privacidade</a>
        </nav>
        <span className="nk-foot__credit">{CREDITO}</span>
      </footer>

      <LazyLightbox fotos={PORTFOLIO} />
      <LazyBooking />
      <NkMotion />
    </div>
  );
}
