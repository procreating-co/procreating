import Image from "next/image";
import { Fragment } from "react";
import {
  AGENDAMENTO,
  ARTISTA,
  CONTATO,
  CTA_PRINCIPAL,
  DEPOIMENTOS,
  DEPOIMENTOS_COPY,
  FAQ,
  HERO,
  MARCA,
  PORTFOLIO,
  PORTFOLIO_COPY,
  RETRATO,
  SERVICOS,
} from "./content";
import { HeroMedia, MotionToggle } from "./hero-media";
import { Gallery } from "./gallery";
import { Booking } from "./booking";
import { NkMotion } from "./motion";
import { Arrow } from "./ui";

/** Linhas com máscara: cada linha sobe de dentro do próprio recorte. */
function Lines({
  linhas,
  italica,
}: {
  linhas: readonly string[];
  italica?: number;
}) {
  return (
    <>
      {linhas.map((l, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          <span className="nk-line">
            <span
              style={{ ["--i" as string]: i }}
              className={i === italica ? "nk-it" : undefined}
            >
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
    <a
      className={`nk-cta${grande ? " nk-cta--xl" : ""}`}
      href="#agendamento"
      data-booking={origem}
    >
      <span>{CTA_PRINCIPAL}</span>
      <Arrow />
    </a>
  );
}

/**
 * Site de Nicole Kaspary — Maquiadora de Noivas.
 * Seis movimentos: filme · portfólio · Nicole · sob medida · (relatos reais) · conversa.
 * Sem menu: a página é uma sequência única, com dois convites para a reunião.
 */
export function NicoleSite() {
  const wa = CONTATO.whatsapp
    ? `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}`
    : null;

  return (
    <div className="nk">
      <a className="nk-skip" href="#conteudo">
        Ir para o conteúdo
      </a>

      {/* 01 — Filme */}
      <header id="topo" className="nk-hero">
        <HeroMedia />
        <div className="nk-hero__veil" aria-hidden="true" />
        <p className="nk-hero__name">{MARCA.nome}</p>
        <div className="nk-hero__body">
          <h1 className="nk-hero__h1">
            <Lines linhas={HERO.h1} italica={2} />
          </h1>
          <div className="nk-hero__aside">
            <p className="nk-hero__sub">{HERO.sub}</p>
            <Cta origem="hero" />
          </div>
        </div>
        <MotionToggle />
      </header>

      <main id="conteudo">
        {/* 02 — Portfólio */}
        <section
          id="portfolio"
          className="nk-sec nk-port"
          aria-labelledby="portfolio-t"
          data-track-view="portfolio_view"
        >
          <h2 id="portfolio-t" className="nk-port__t" data-reveal="lines">
            <Lines linhas={["Selected", "Brides."]} italica={1} />
          </h2>
          <Gallery
            fotos={PORTFOLIO}
            entre={
              <p className="nk-port__note" data-reveal="fade">
                {PORTFOLIO_COPY.complemento}
              </p>
            }
          />
        </section>

        {/* 03 — Nicole */}
        <section
          id="nicole"
          className="nk-sec nk-artist"
          aria-labelledby="nicole-t"
        >
          <div className="nk-artist__img" data-reveal="clip">
            <Image
              src={RETRATO.src}
              alt={RETRATO.alt}
              width={RETRATO.largura}
              height={RETRATO.altura}
              sizes="(min-width: 900px) 46vw, 100vw"
              style={{ objectPosition: RETRATO.foco }}
            />
          </div>
          <div className="nk-artist__text">
            <h2 id="nicole-t" className="nk-artist__t" data-reveal="lines">
              <Lines linhas={["Nicole", "Kaspary."]} italica={1} />
            </h2>
            <p className="nk-artist__p" data-reveal="fade">
              {ARTISTA.texto}
            </p>
          </div>
        </section>

        {/* 04 — Sob medida */}
        <section
          id="servicos"
          className="nk-sec nk-serv"
          aria-labelledby="servicos-t"
          data-track-view="services_view"
        >
          <div className="nk-serv__top">
            <h2 id="servicos-t" className="nk-serv__t" data-reveal="lines">
              <Lines linhas={SERVICOS.h2} italica={1} />
            </h2>
            <div className="nk-serv__list">
              {SERVICOS.itens.map((s) => (
                <details
                  key={s.titulo}
                  className="nk-serv__item"
                  name="nk-servicos"
                >
                  <summary>
                    <span>{s.titulo}</span>
                    <i aria-hidden="true" />
                  </summary>
                  <p>{s.texto}</p>
                </details>
              ))}
            </div>
          </div>
          <ol className="nk-steps" aria-label="Como funciona">
            {SERVICOS.etapas.map((e, i) => (
              <li
                key={e.titulo}
                data-reveal="fade"
                style={{ ["--d" as string]: i * 90 }}
              >
                <strong>{e.titulo}</strong>
                <span>{e.texto}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 05 — Relatos reais (somente com autorização; vazio = seção oculta) */}
        {DEPOIMENTOS.length > 0 && (
          <section
            id="relatos"
            className="nk-sec nk-stories"
            aria-labelledby="relatos-t"
          >
            <h2 id="relatos-t" className="nk-stories__t">
              {DEPOIMENTOS_COPY.h2}
            </h2>
            {DEPOIMENTOS.map((d) => (
              <figure key={d.nome} className="nk-stories__item">
                <blockquote>{d.texto}</blockquote>
                <figcaption>{d.nome}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* 06 — Conversa */}
        <section
          id="agendamento"
          className="nk-sec nk-end"
          aria-labelledby="agendamento-t"
        >
          <h2 id="agendamento-t" className="nk-end__t" data-reveal="lines">
            <Lines linhas={AGENDAMENTO.h2} italica={1} />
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
            <a
              href={CONTATO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              data-track-click="instagram_click"
              data-location="footer"
            >
              Instagram
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              data-track-click="whatsapp_click"
              data-location="footer"
            >
              WhatsApp
            </a>
          )}
          <a href={`${MARCA.rota}/privacidade`}>Política de privacidade</a>
        </nav>
      </footer>

      <Booking />
      <NkMotion />
    </div>
  );
}
