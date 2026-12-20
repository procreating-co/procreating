import Image from "next/image";
import { Fragment } from "react";
import { AgendaInline, AgendaPopup, BotaoAgendar } from "./agenda";
import { Ampliar } from "./ampliar";
import {
  AGENDA,
  ARTISTA,
  ASSINATURA,
  AVISO_EDITORIAL,
  CALENDLY_URL,
  CREDITO,
  CREDITOS_FOTOS,
  CTA,
  EXPOSICAO,
  FAQ,
  GALERIA,
  HERO,
  HISTORIAS,
  MARCA,
  NAV,
  RETRATO,
  TRABALHOS,
  indiceGaleria,
  numeracao,
} from "./conteudo";
import { Detalhes } from "./detalhes";
import { Filme, PausarFilme } from "./filme";
import { Jornada } from "./jornada";
import { Cena, Progresso, Pronto } from "./movimento";

/**
 * /site/nicole — reconstrução visual: editorial de moda, majoritariamente branco e preto, vinho e
 * rosa só em detalhes. Sem menu no topo: a página abre no filme e a navegação é a rolagem, com
 * CTAs nos pontos certos (e um atalho acessível para o agendamento).
 * Movimento: a gramática da Leiteria Verão (palco sticky publicando a rolagem em `--p`, títulos
 * por linha em máscara, revelação ao entrar) — ver `movimento.tsx`.
 */

/** Título por linhas: cada linha sobe de dentro da própria máscara (lv-l / lv-sobe da Leiteria). */
function Linhas({ linhas }: { linhas: string[] }) {
  return (
    <>
      {linhas.map((l, i) => (
        <Fragment key={l}>
          <span className="sn-l">
            <span style={{ ["--i" as string]: i }}>{l}</span>
          </span>
          {i < linhas.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

export function SiteNicole() {
  const temHistorias = HISTORIAS.itens.length > 0;
  const num = numeracao(temHistorias);

  return (
    <div className="sn" id="topo">
      <a className="sn-pular" href="#agendamento">
        Ir para o agendamento
      </a>
      <Progresso />

      <main id="conteudo">
        {/* 01 · Hero — o filme é o protagonista; o título é pequeno e fica abaixo do rosto */}
        <section className="sn-hero" data-tema="video" aria-labelledby="sn-h1">
          <Filme />
          <div className="sn-hero__veu" aria-hidden="true" />
          <div className="sn-hero__marca">
            <p className="sn-hero__nome">{MARCA.nome}</p>
            <p className="sn-hero__oficio">{MARCA.oficio}</p>
          </div>
          <div className="sn-hero__base">
            <h1 id="sn-h1" className="sn-hero__h1">
              <span className="sn-l">
                <span style={{ ["--i" as string]: 0 }}>{HERO.h1[0]}</span>
              </span>{" "}
              <span className="sn-l">
                <span style={{ ["--i" as string]: 1 }}>
                  para seu <em>grande dia.</em>
                </span>
              </span>
            </h1>
            <div className="sn-hero__texto">
              <p className="sn-hero__sub">{HERO.sub}</p>
              <div className="sn-hero__ctas">
                <BotaoAgendar origem="hero" className="sn-btn">
                  {CTA.curto}
                </BotaoAgendar>
                <a className="sn-link" href="#exposicao">
                  {CTA.trabalhos}
                </a>
              </div>
            </div>
            <div className="sn-hero__rodape">
              <span className="sn-hero__rolar" aria-hidden="true">
                Role
              </span>
              <PausarFilme />
            </div>
          </div>
        </section>

        {/* 02 · A arte da noiva — exposição: tela inteira → janela → galeria assimétrica */}
        <Cena modo="fixo" as="section" id="exposicao" className="sn-ex" tema="claro" rotulo="sn-ex-t">
          <div className="sn-ex__pin">
            <p className="sn-rot sn-ex__rot">
              <span>{num("exposicao")}</span> {EXPOSICAO.rotulo}
            </p>
            <h2 id="sn-ex-t" className="sn-ex__titulo">
              {EXPOSICAO.titulo.map((l, i) => (
                <Fragment key={l}>
                  <span className={`sn-ex__l sn-ex__l--${i + 1}`}>
                    <span>{l}</span>
                  </span>
                  {i === 0 ? " " : null}
                </Fragment>
              ))}
            </h2>
            <figure className="sn-ex__principal">
              <Image src={EXPOSICAO.principal.src} alt={EXPOSICAO.principal.alt} width={EXPOSICAO.principal.largura} height={EXPOSICAO.principal.altura} sizes="100vw" style={{ objectPosition: EXPOSICAO.principal.foco }} />
              <figcaption>
                <b>01</b> Pérola
              </figcaption>
            </figure>
            {EXPOSICAO.molduras.map((m, i) => (
              <figure key={m.foto.id} className="sn-ex__m" data-de={m.de}>
                <div className="sn-ex__mi">
                  <Image src={m.foto.src} alt={m.foto.alt} width={m.foto.largura} height={m.foto.altura} sizes="(min-width: 900px) 26vw, 54vw" style={{ objectPosition: m.foto.foco }} />
                </div>
                <figcaption>
                  <b>{String(i + 2).padStart(2, "0")}</b> {m.legenda}
                </figcaption>
              </figure>
            ))}
            <p className="sn-ex__texto">{EXPOSICAO.texto}</p>
            <p className="sn-ex__aviso">{AVISO_EDITORIAL}</p>
          </div>
        </Cena>

        {/* 02b · O espaço próprio dos trabalhos reais da Nicole */}
        <section className="sn-tr" aria-labelledby="sn-tr-t">
          <header className="sn-tr__topo" data-revela="">
            <p className="sn-rot">
              <span>{num("exposicao")}</span> {TRABALHOS.rotulo}
            </p>
            <h2 id="sn-tr-t" className="sn-tr__h">
              {TRABALHOS.h3}
            </h2>
            <p className="sn-tr__nota">Fotografias reais de clientes. Toque para ampliar.</p>
          </header>
          <ul className="sn-tr__lista">
            {TRABALHOS.itens.map((t, i) => (
              <li key={t.foto.id} className="sn-tr__item">
                <figure className="sn-q" data-revela="">
                  <button type="button" className="sn-q__img" data-ampliar={indiceGaleria(t.foto)} aria-label={`Ampliar fotografia: ${t.foto.alt}`}>
                    <Image src={t.foto.src} alt="" width={t.foto.largura} height={t.foto.altura} sizes="(min-width: 900px) 34vw, 80vw" style={{ objectPosition: t.foto.foco }} />
                  </button>
                  <figcaption className="sn-q__leg">
                    <span>{t.legenda}</span>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className="sn-tr__trilho" aria-hidden="true">
            <span />
          </div>
        </section>

        {/* 03 · A assinatura — a imagem entra grande e fecha o enquadramento no olhar */}
        <Cena modo="fixo" as="section" className="sn-as" tema="claro" rotulo="sn-as-t">
          <div className="sn-as__pin">
            <figure className="sn-as__foto">
              <Image src={ASSINATURA.foto.src} alt={ASSINATURA.foto.alt} width={ASSINATURA.foto.largura} height={ASSINATURA.foto.altura} sizes="(min-width: 900px) 50vw, 100vw" style={{ objectPosition: ASSINATURA.foto.foco }} />
              <figcaption>Imagem editorial</figcaption>
            </figure>
            <div className="sn-as__texto">
              <p className="sn-rot">
                <span>{num("assinatura")}</span> A assinatura
              </p>
              <h2 id="sn-as-t" className="sn-as__h2" data-revela="">
                <Linhas linhas={ASSINATURA.h2} />
              </h2>
              <p className="sn-as__destaque">{ASSINATURA.destaque}</p>
            </div>
          </div>
        </Cena>

        {/* 04 · Os detalhes */}
        <Detalhes numero={num("detalhes")} />

        {/* 05 · A experiência */}
        <Jornada numero={num("experiencia")} />

        {/* 06 · A artista — página de revista */}
        <section id="artista" className="sn-art" data-tema="claro" aria-labelledby="sn-art-t">
          <div className="sn-art__grade">
            <p className="sn-art__nome" aria-hidden="true" data-revela="">
              <Linhas linhas={ARTISTA.nome.split(" ")} />
            </p>
            <figure className="sn-art__foto" data-revela="">
              <div>
                <Image src={RETRATO.src} alt={RETRATO.alt} width={RETRATO.largura} height={RETRATO.altura} sizes="(min-width: 900px) 40vw, 92vw" style={{ objectPosition: RETRATO.foco }} />
              </div>
              <figcaption className="sn-art__folio">
                <span>{ARTISTA.nome}</span>
                <span>{num("artista")}</span>
              </figcaption>
            </figure>
            <div className="sn-art__texto" data-revela="">
              <p className="sn-rot">
                <span>{num("artista")}</span> A artista
              </p>
              <h2 id="sn-art-t" className="sn-art__h2">
                {ARTISTA.h2}
              </h2>
              <div className="sn-art__bio">
                {ARTISTA.bio.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="sn-art__ass">{ARTISTA.oficio}</p>
            </div>
          </div>
        </section>

        {/* 07 · Agendamento — encerramento em preto, vinho como assinatura */}
        <section id="agendamento" className="sn-ag" data-tema="escuro" aria-labelledby="sn-ag-t">
          <div className="sn-ag__grade">
            <div className="sn-ag__cab">
              <p className="sn-rot" data-revela="">
                <span>{num("agenda")}</span> {AGENDA.eyebrow}
              </p>
              <h2 id="sn-ag-t" className="sn-ag__titulo" data-revela="">
                <Linhas linhas={AGENDA.linhas} />
              </h2>
            </div>
            <figure className="sn-ag__foto" data-revela="">
              <div>
                <Image src={AGENDA.foto.src} alt={AGENDA.foto.alt} width={AGENDA.foto.largura} height={AGENDA.foto.altura} sizes="(min-width: 900px) 22vw, 46vw" style={{ objectPosition: AGENDA.foto.foco }} />
              </div>
              <figcaption>Imagem editorial</figcaption>
            </figure>
            <div className="sn-ag__linha" data-revela="" aria-hidden="true" />
            <div className="sn-ag__corpo" data-revela="">
              <p className="sn-ag__texto">{AGENDA.texto}</p>
              {CALENDLY_URL && (
                <BotaoAgendar origem="agenda" className="sn-btn">
                  {CTA.principal}
                </BotaoAgendar>
              )}
              <p className="sn-ag__micro">{AGENDA.micro}</p>
            </div>
            <div className="sn-ag__agenda">
              <AgendaInline />
            </div>
          </div>
        </section>

        {/* FAQ — camadas que assentam (Leiteria) e uma pergunta por vez */}
        <section id="faq" className="sn-faq" data-tema="claro" aria-labelledby="sn-faq-t">
          <div className="sn-faq__topo">
            <p className="sn-rot">
              <span>{num("faq")}</span> Informações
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
        <details className="sn-rod__creditos">
          <summary>Créditos das imagens editoriais</summary>
          <p>{AVISO_EDITORIAL} Fotografias sob a Licença Unsplash:</p>
          <ul>
            {CREDITOS_FOTOS.map((f) => (
              <li key={f.id}>
                <a href={f.pagina} target="_blank" rel="noopener noreferrer">
                  {f.autor}
                </a>
              </li>
            ))}
          </ul>
        </details>
        <p className="sn-rod__cred">{CREDITO}</p>
      </footer>

      <Ampliar fotos={GALERIA} />
      <AgendaPopup />
      <Pronto />
    </div>
  );
}
