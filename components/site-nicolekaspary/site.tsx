import {
  AGENDAMENTO,
  CALENDLY_URL,
  ARTISTA,
  CONTATO,
  CTA_PRINCIPAL,
  DEPOIMENTOS,
  DEPOIMENTOS_COPY,
  EXPERIENCIA,
  FAQ,
  FILOSOFIA,
  FOTOS,
  HERO,
  MARCA,
  NAV,
  PLANEJAMENTO,
  PORTFOLIO,
  PORTFOLIO_COPY,
  SERVICOS,
} from "./content";
import { Arrow, Lines, Plate, Words } from "./plate";
import { Header } from "./header";
import { HeroMedia, MotionToggle } from "./hero-media";
import { Gallery } from "./gallery";
import { Faq, Planning, ServiceList, Stories } from "./interactive";
import { Booking, MobileCta } from "./booking";
import { NkMotion } from "./motion";

/**
 * Site oficial Nicole Kaspary — noivas. Server component: só as ilhas interativas
 * (cabeçalho, mídia do hero, galeria, serviços, planejamento, FAQ, agendamento) hidratam.
 */
export function NicoleSite() {
  return (
    <div className="nk">
      <a className="nk-skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <Filosofia />
        <Portfolio />
        <Artista />
        <Experiencia />
        <Servicos />
        <Planejamento />
        <Depoimentos />
        <Informacoes />
        <Agendamento />
      </main>
      <Rodape />
      <MobileCta />
      <Booking />
      <NkMotion />
    </div>
  );
}

/* ─────────────────────────── HERO ─────────────────────────── */
function Hero() {
  return (
    <section id="topo" className="nk-hero nk-dark" aria-labelledby="nk-h1">
      <div className="nk-hero__media">
        <HeroMedia />
      </div>
      <div className="nk-hero__inner nk-wrap">
        <div className="nk-hero__kicker nk-label">
          <span className="nk-hero__fade nk-hide-lg" style={{ ["--i" as string]: 0 }}>
            {MARCA.nome} — {MARCA.descritor}
          </span>
          <span className="nk-hero__fade nk-muted" style={{ ["--i" as string]: 1 }}>
            {MARCA.assinatura}
          </span>
        </div>
        <h1 id="nk-h1" className="nk-h1 nk-display">
          <Lines lines={HERO.h1} />
        </h1>
        <div className="nk-hero__foot">
          <p className="nk-hero__sub nk-hero__fade" style={{ ["--i" as string]: 1 }}>
            {HERO.sub.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </p>
          <div className="nk-hero__ctas nk-hero__fade" style={{ ["--i" as string]: 2 }}>
            <a className="nk-btn" href="#agendamento" data-booking="hero">
              {CTA_PRINCIPAL} <Arrow />
            </a>
            <a className="nk-link" href="#portfolio">
              <span className="nk-u">{HERO.ctaSecundario}</span>
            </a>
          </div>
          <div className="nk-hero__aux nk-hero__fade" style={{ ["--i" as string]: 3 }}>
            <MotionToggle />
            <span className="nk-scroll-cue nk-label" aria-hidden="true">
              <i /> Role
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 01 · FILOSOFIA ─────────────────────────── */
function Filosofia() {
  const [a, b] = FILOSOFIA.h2;
  const bWords = b.replace(/revelar\.$/, "").trim();
  return (
    <section className="nk-philo nk-light" aria-labelledby="nk-philo-h">
      <div className="nk-wrap nk-grid">
        <div className="nk-philo__label nk-label">
          <span>{FILOSOFIA.rotulo}</span>
          <span className="nk-muted">Manifesto</span>
        </div>
        <h2 id="nk-philo-h" className="nk-philo__h2" data-reveal="words">
          <span className="nk-philo__a">
            <Words text={a} />
          </span>
          <span className="nk-philo__b">
            <Words text={bWords} start={a.split(" ").length} />{" "}
            <span className="nk-w">
              <span style={{ ["--i" as string]: a.split(" ").length + bWords.split(" ").length }}>
                <em>revelar.</em>
              </span>
            </span>
          </span>
        </h2>
        <div className="nk-philo__mark nk-label nk-muted" aria-hidden="true">
          NK — {new Date().getFullYear()}
        </div>
        <div className="nk-philo__body nk-body" data-reveal="fade">
          {FILOSOFIA.paragrafos.map((p, i) => (
            <p key={i} className={i ? "nk-muted" : undefined}>
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 02 · PORTFÓLIO ─────────────────────────── */
function Portfolio() {
  return (
    <section id="portfolio" className="nk-port nk-light" aria-labelledby="nk-port-h" data-track-view="portfolio_view">
      <div className="nk-wrap">
        <div className="nk-grid nk-port__head">
          <span className="nk-label">{PORTFOLIO_COPY.rotulo}</span>
          <h2 id="nk-port-h" className="nk-port__title nk-display" data-reveal="lines">
            <Lines lines={["Selected", "Brides."]} />
          </h2>
          <p className="nk-port__comp nk-lead" data-reveal="fade">
            {PORTFOLIO_COPY.complemento}
          </p>
        </div>
        <Gallery
          fotos={PORTFOLIO}
          texto={
            <div className="nk-body">
              <p className="nk-lead">{PORTFOLIO_COPY.paragrafos[0]}</p>
              {PORTFOLIO_COPY.paragrafos.slice(1).map((p) => (
                <p key={p} className="nk-muted">
                  {p}
                </p>
              ))}
              {CONTATO.instagram && (
                <p style={{ marginTop: 24 }}>
                  <a className="nk-link" href={CONTATO.instagram} target="_blank" rel="noopener noreferrer" data-track-click="instagram_click" data-location="portfolio">
                    <span className="nk-u">{PORTFOLIO_COPY.cta}</span> <Arrow />
                  </a>
                </p>
              )}
            </div>
          }
        />
      </div>
    </section>
  );
}

/* ─────────────────────────── 03 · THE ARTIST ─────────────────────────── */
function Artista() {
  return (
    <section id="nicole" className="nk-artist nk-white nk-cv" aria-labelledby="nk-artist-h">
      <div className="nk-wrap nk-grid">
        <p className="nk-artist__word nk-display" aria-hidden="true" data-reveal="lines">
          <Lines lines={["Kaspary"]} />
        </p>
        <div className="nk-artist__portrait" data-reveal="clip">
          <Plate foto={FOTOS.retrato} indice="03" sizes="(min-width: 900px) 40vw, 80vw" />
        </div>
        <div className="nk-artist__text">
          <p className="nk-label">{ARTISTA.rotulo}</p>
          <h2 id="nk-artist-h" className="nk-artist__name nk-display" data-reveal="lines">
            <Lines lines={["Nicole", "Kaspary."]} />
          </h2>
          <p className="nk-artist__comp nk-lead" data-reveal="fade">
            {ARTISTA.complemento}
          </p>
          <div className="nk-body nk-measure" data-reveal="fade">
            {ARTISTA.paragrafos.map((p, i) => (
              <p key={i} className={i ? "nk-muted" : undefined}>
                {p}
              </p>
            ))}
          </div>
          {ARTISTA.bio.length > 0 && (
            <ul className="nk-bio nk-caption">
              {ARTISTA.bio.map((b) => (
                <li key={b.rotulo}>
                  <span className="nk-label nk-muted">{b.rotulo}</span>
                  <span>{b.valor}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="nk-sign">
            <div>
              <p className="nk-sign__name">{ARTISTA.assinatura.nome}</p>
              <p className="nk-label nk-muted" style={{ marginTop: 6 }}>
                {ARTISTA.assinatura.funcao}
              </p>
            </div>
            <span className="nk-label nk-muted" aria-hidden="true">
              NK
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 04 · THE EXPERIENCE ─────────────────────────── */
function Experiencia() {
  return (
    <section id="experiencia" className="nk-exp nk-dark nk-cv" aria-labelledby="nk-exp-h">
      <div className="nk-wrap">
        <div className="nk-grid nk-exp__head">
          <p className="nk-label">{EXPERIENCIA.rotulo}</p>
          <h2 id="nk-exp-h" className="nk-exp__h2 nk-display" data-reveal="lines">
            <Lines lines={["O extraordinário", "não acontece", "por acaso."]} />
          </h2>
          <div className="nk-exp__body nk-body" data-reveal="fade">
            <p className="nk-lead">{EXPERIENCIA.paragrafos[0]}</p>
            {EXPERIENCIA.paragrafos.slice(1).map((p) => (
              <p key={p} className="nk-muted">
                {p}
              </p>
            ))}
          </div>
        </div>
        <div className="nk-exp__image nk-bleed" data-reveal="clip">
          <Plate foto={FOTOS.experiencia} indice="04" tom="dark" sizes="100vw" />
        </div>
        <ol className="nk-pillars">
          {EXPERIENCIA.pilares.map((p, i) => (
            <li key={p.titulo} className="nk-pillar">
              <span className="nk-pillar__n nk-label nk-muted nk-num">Pilar 0{i + 1}</span>
              <h3 className="nk-pillar__t nk-display">{p.titulo}</h3>
              <p className="nk-pillar__d nk-muted">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─────────────────────────── 05 · SERVIÇOS ─────────────────────────── */
function Servicos() {
  return (
    <section id="servicos" className="nk-svc nk-light nk-cv" aria-labelledby="nk-svc-h" data-track-view="services_view">
      <div className="nk-wrap">
        <div className="nk-grid nk-svc__head">
          <p className="nk-label">{SERVICOS.rotulo}</p>
          <h2 id="nk-svc-h" className="nk-svc__h2 nk-h2-wide" data-reveal="words">
            <Words text={SERVICOS.h2} />
          </h2>
          <div className="nk-svc__intro nk-body" data-reveal="fade">
            {SERVICOS.paragrafos.map((p, i) => (
              <p key={i} className={i ? "nk-muted" : undefined}>
                {p}
              </p>
            ))}
          </div>
        </div>
        <div className="nk-grid">
          <ServiceList />
          <div className="nk-svc__cta">
            <a className="nk-btn nk-btn--ink" href="#agendamento" data-booking="services">
              {SERVICOS.cta} <Arrow />
            </a>
            <p className="nk-caption nk-muted nk-measure">{SERVICOS.microcopy}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 06 · PLANEJAMENTO ─────────────────────────── */
function Planejamento() {
  return (
    <section id="planejamento" className="nk-plan nk-dark-2" aria-labelledby="nk-plan-h">
      <div className="nk-wrap">
        <div className="nk-grid nk-plan__head">
          <p className="nk-label">{PLANEJAMENTO.rotulo}</p>
          <h2 id="nk-plan-h" className="nk-plan__h2 nk-display" data-reveal="lines">
            <Lines lines={["Antes do", "grande dia."]} />
          </h2>
          <div className="nk-plan__intro nk-body" data-reveal="fade">
            <p className="nk-lead">{PLANEJAMENTO.paragrafos[0]}</p>
            <p className="nk-muted">{PLANEJAMENTO.paragrafos[1]}</p>
          </div>
        </div>
        <div className="nk-grid">
          <Planning />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 07 · REAL STORIES ─────────────────────────── */
function Depoimentos() {
  // Sem relatos reais: na fase de aprovação mostra a moldura reservada; publicado, a seção some.
  if (!DEPOIMENTOS.length && !MARCA.emAprovacao) return null;
  return (
    <section className="nk-stories nk-light nk-cv" aria-labelledby="nk-stories-h">
      <div className="nk-wrap">
        <div className="nk-grid nk-stories__head">
          <p className="nk-label">{DEPOIMENTOS_COPY.rotulo}</p>
          <h2 id="nk-stories-h" className="nk-stories__h2 nk-display nk-h2" data-reveal="lines">
            <Lines lines={["Por quem", "viveu."]} />
          </h2>
          <div className="nk-stories__intro nk-body" data-reveal="fade">
            <p className="nk-lead">{DEPOIMENTOS_COPY.paragrafos[0]}</p>
            <p className="nk-muted">{DEPOIMENTOS_COPY.paragrafos[1]}</p>
          </div>
        </div>
        {DEPOIMENTOS.length ? (
          <Stories />
        ) : (
          <div className="nk-grid nk-reserved-story" data-reveal="fade">
            <p className="nk-label nk-muted" style={{ gridColumn: "1 / 5" }}>
              Relatos em curadoria
            </p>
            <p className="nk-reserved-story__q">
              <span>Os relatos das noivas</span> entram aqui — com as palavras, a fotografia e a autorização de cada uma.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────────────────────── 08 · INFORMATION ─────────────────────────── */
function Informacoes() {
  return (
    <section id="informacoes" className="nk-faq nk-white nk-cv" aria-labelledby="nk-faq-h">
      <div className="nk-wrap nk-grid">
        <div className="nk-faq__side">
          <div className="nk-faq__stick">
            <p className="nk-label">{FAQ.rotulo}</p>
            <h2 id="nk-faq-h" className="nk-faq__h2 nk-display" data-reveal="lines">
              <Lines lines={["Antes de", "começarmos."]} />
            </h2>
          </div>
        </div>
        <Faq />
      </div>
    </section>
  );
}

/* ─────────────────────────── 09 · PRIVATE APPOINTMENT ─────────────────────────── */
function Agendamento() {
  return (
    <section id="agendamento" className="nk-appt nk-dark nk-cv" aria-labelledby="nk-appt-h">
      <div className="nk-wrap nk-grid">
        <p className="nk-label">{AGENDAMENTO.rotulo}</p>
        <h2 id="nk-appt-h" className="nk-appt__h2 nk-display" data-reveal="lines">
          <Lines lines={AGENDAMENTO.h2} />
        </h2>
        <div className="nk-appt__body nk-body" data-reveal="fade">
          <p className="nk-lead">{AGENDAMENTO.paragrafos[0]}</p>
          <p className="nk-muted">{AGENDAMENTO.paragrafos[1]}</p>
        </div>
        <div className="nk-appt__cta" data-reveal="fade" style={{ ["--d" as string]: 120 }}>
          <a className="nk-btn nk-btn--xl nk-btn--block" href={CALENDLY_URL ?? "#agendamento"} data-booking="appointment">
            {CTA_PRINCIPAL} <Arrow />
          </a>
          <p className="nk-appt__micro nk-caption nk-muted">
            {AGENDAMENTO.microcopy.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── FOOTER ─────────────────────────── */
function Rodape() {
  const wa = CONTATO.whatsapp ? `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMensagem)}` : null;
  const temContato = Boolean(CONTATO.instagram || wa || CONTATO.email);
  return (
    <footer className="nk-foot nk-dark nk-cv">
      <div className="nk-wrap">
        <div className="nk-grid nk-foot__cols">
          <div className="nk-foot__brand">
            <p className="nk-brand__name" style={{ fontSize: "1.6rem" }}>
              {MARCA.nome}
            </p>
            <p className="nk-label nk-muted" style={{ marginTop: 8 }}>
              {MARCA.descritor}
            </p>
            <p className="nk-caption" style={{ marginTop: 22 }}>
              {MARCA.assinatura}
            </p>
          </div>
          <nav className={`nk-foot__col${temContato ? "" : " nk-foot__col--wide"}`} aria-label="Rodapé">
            <p className="nk-label nk-muted">Navegação</p>
            <ul className="nk-caption">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`}>{n.rotulo}</a>
                </li>
              ))}
            </ul>
          </nav>
          {temContato && (
            <div className="nk-foot__col">
              <p className="nk-label nk-muted">Contato</p>
              <ul className="nk-caption">
                {CONTATO.instagram && (
                  <li>
                    <a href={CONTATO.instagram} target="_blank" rel="noopener noreferrer" data-track-click="instagram_click" data-location="footer">
                      Instagram
                    </a>
                  </li>
                )}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener noreferrer" data-track-click="whatsapp_click" data-location="footer">
                      WhatsApp
                    </a>
                  </li>
                )}
                {CONTATO.email && (
                  <li>
                    <a href={`mailto:${CONTATO.email}`}>E-mail</a>
                  </li>
                )}
              </ul>
            </div>
          )}
          <div className="nk-foot__col nk-foot__col--wide">
            <p className="nk-label nk-muted">Reunião</p>
            <ul className="nk-caption">
              <li>
                <a href="#agendamento" data-booking="footer">
                  {CTA_PRINCIPAL} →
                </a>
              </li>
              <li className="nk-muted">Online · Atendimento personalizado</li>
            </ul>
          </div>
        </div>
      </div>
      <p className="nk-foot__word nk-display nk-wrap" aria-hidden="true">
        <span>Nicole</span> <span>Kaspary</span>
      </p>
      <div className="nk-wrap">
        <div className="nk-foot__legal nk-caption nk-muted">
          <span>© {new Date().getFullYear()} {MARCA.nome}. Todos os direitos reservados.</span>
          <a href={`${MARCA.rota}/privacidade`}>Política de privacidade</a>
        </div>
      </div>
    </footer>
  );
}
