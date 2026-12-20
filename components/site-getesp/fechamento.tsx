"use client";

import { INSTITUICAO, MIDIAS } from "./dados";
import { linkWhatsapp } from "./cronograma";
import { Acao, Linhas, Marca, Marcador, Midia, PX, Revela, WRAP, irPara, rastrear } from "./primitivos";

const C = INSTITUICAO.contatos;

export type ItemNav = { href: string; rotulo: string };

/** Canal principal REAL (WhatsApp → telefone → e-mail), ou `null`. Nenhum botão aponta para o vazio. */
export function canal(mensagem: string): string | null {
  const wa = linkWhatsapp(mensagem);
  if (wa) return wa;
  if (C.telefone) return `tel:+${C.telefone}`;
  if (C.email) return `mailto:${C.email}?subject=${encodeURIComponent("Informações GETESP")}&body=${encodeURIComponent(mensagem)}`;
  return null;
}
export const temCanal = () => canal("") !== null;

/** "5551999999999" → "(51) 99999-9999". */
const telefoneLegivel = (n: string) => {
  const m = /^(\d{2})(\d{4,5})(\d{4})$/.exec(n.replace(/^55/, ""));
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : n;
};

// ───────────────────────────── 08 · Empresas e instituições ─────────────────────────────

/** Fundo que passa do azul ao vermelho ao entrar na tela (CSS, scroll-driven). */
export function Instituicoes() {
  const destino = canal("Olá! Gostaria de informações sobre treinamentos para equipes e instituições.");
  const foto = MIDIAS.instituicoes;
  return (
    <section id="instituicoes" aria-labelledby="inst-t" className="ge-inst relative overflow-hidden text-white">
      <div className="grid lg:min-h-[86svh] lg:grid-cols-12">
        <div className={`${PX} flex flex-col justify-center py-24 sm:py-28 lg:col-span-6 lg:py-32 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pr-12`}>
          <Revela className="w-full max-w-[600px]">
            <Marcador branco />
            <p className="ge-rotulo mb-5 text-white/80">Empresas e instituições</p>
            <h2 id="inst-t" className="ge-t text-[clamp(2.4rem,1.3rem+3.6vw,5rem)] !leading-[0.95]">
              Capacitação para toda a sua equipe.
            </h2>
            <p className="ge-corpo mt-7 max-w-[44ch] text-white/90">
              A GETESP também desenvolve oportunidades de treinamento para equipes e instituições, conforme as modalidades e condições oferecidas.
            </p>
            {destino && (
              <Acao href={destino} tipo="branco" className="mt-10" evento={["getesp_whatsapp", { local: "instituicoes" }]}>
                Solicitar informações
              </Acao>
            )}
          </Revela>
        </div>
        <div className="ge-foto relative min-h-[300px] overflow-hidden sm:min-h-[420px] lg:col-span-6 lg:min-h-0">
          <div className="ge-foto-interno absolute inset-0">
            {foto ? (
              <Midia midia={foto} sizes="(min-width: 1024px) 50vw, 100vw" />
            ) : (
              <div aria-hidden="true" className="ge-grade absolute inset-0 bg-[var(--vermelho-2)]">
                <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 800">
                  {[0, 1, 2, 3].map((k) => (
                    <rect key={k} x={80 + k * 70} y={80 + k * 70} width={640 - k * 140} height={640 - k * 140} fill="none" stroke="#fff" strokeOpacity={0.14 + k * 0.1} />
                  ))}
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────────── 09 · Contato (só com canal oficial) ─────────────────────────────

export function Contato() {
  const principal = canal("Olá! Gostaria de informações sobre os cursos e as próximas turmas da GETESP.");
  if (!principal) return null;
  return (
    <section id="contato" aria-labelledby="contato-t" className={`relative overflow-hidden bg-[var(--azul)] text-white ${PX} py-28 sm:py-32 lg:py-44`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12`}>
        <div className="lg:col-span-8">
          <Marcador />
          <Linhas id="contato-t" className="ge-t text-[clamp(2.6rem,1.3rem+4.6vw,6rem)] !leading-[0.93]" linhas={["Encontre seu próximo", "curso na GETESP."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-8 max-w-[46ch] text-white/75">Confira nossas capacitações e entre em contato para receber informações sobre as próximas turmas.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Acao href={principal} evento={["getesp_whatsapp", { local: "contato" }]}>
                Falar com a GETESP
              </Acao>
              <Acao href="#cursos" tipo="contorno">
                Ver os cursos
              </Acao>
            </div>
          </Revela>
        </div>
        <Revela className="lg:col-span-4 lg:self-end" atraso={0.2}>
          <dl className="divide-y divide-white/12 border-y border-white/12">
            {C.whatsapp && <Linha rotulo="WhatsApp" valor={telefoneLegivel(C.whatsapp)} href={linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.") ?? undefined} />}
            {C.telefone && <Linha rotulo="Telefone" valor={telefoneLegivel(C.telefone)} href={`tel:+${C.telefone}`} />}
            {C.email && <Linha rotulo="E-mail" valor={C.email} href={`mailto:${C.email}`} />}
            {C.endereco && <Linha rotulo="Endereço" valor={C.endereco} />}
          </dl>
        </Revela>
      </div>
    </section>
  );
}

function Linha({ rotulo, valor, href }: { rotulo: string; valor: string; href?: string }) {
  const externo = href && /^https?:/.test(href);
  return (
    <div className="flex items-baseline justify-between gap-6 py-5">
      <dt className="ge-rotulo shrink-0 text-white/55">{rotulo}</dt>
      <dd className="text-right text-[17px]">
        {href ? (
          <a href={href} className="ge-link" onClick={() => rastrear("getesp_whatsapp", { local: "contato-lista" })} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {valor}
          </a>
        ) : (
          valor
        )}
      </dd>
    </div>
  );
}

// ───────────────────────────── Rodapé ─────────────────────────────

export function Rodape({ nav, ano }: { nav: ItemNav[]; ano: string }) {
  return (
    <footer className={`bg-[var(--azul-3)] text-white ${PX} pb-10 pt-16 lg:pt-20`}>
      <div className={WRAP}>
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Marca tamanho="pequena" />
          </div>
          <nav aria-label="Rodapé" className="lg:col-span-3 lg:col-start-7">
            <ul className="space-y-3 text-[15px]">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    onClick={(e) => {
                      e.preventDefault();
                      irPara(n.href.slice(1));
                    }}
                    className="ge-link text-white/75 hover:text-white"
                  >
                    {n.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {(C.whatsapp || C.telefone || C.email) && (
            <ul className="space-y-3 text-[15px] text-white/75 lg:col-span-3">
              {C.whatsapp && (
                <li>
                  <a href={linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.") ?? undefined} target="_blank" rel="noopener noreferrer" className="ge-link hover:text-white" onClick={() => rastrear("getesp_whatsapp", { local: "rodape" })}>
                    WhatsApp {telefoneLegivel(C.whatsapp)}
                  </a>
                </li>
              )}
              {C.telefone && <li>{telefoneLegivel(C.telefone)}</li>}
              {C.email && (
                <li>
                  <a href={`mailto:${C.email}`} className="ge-link hover:text-white">
                    {C.email}
                  </a>
                </li>
              )}
            </ul>
          )}
          {INSTITUICAO.redes.length > 0 && (
            <ul className="space-y-3 text-[15px] lg:col-span-3">
              {INSTITUICAO.redes.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="ge-link text-white/75 hover:text-white">
                    {r.nome}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-3 pt-8 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {ano} {INSTITUICAO.sigla}. Todos os direitos reservados.
          </p>
          <p>
            Developed by{" "}
            <a href="https://procreating.vercel.app" target="_blank" rel="noopener noreferrer" className="ge-link text-white/70">
              Procreating Co.
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
