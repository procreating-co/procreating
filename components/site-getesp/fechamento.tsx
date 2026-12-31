"use client";

import { INSTITUICAO } from "./dados";
import { MENSAGEM_CORPORATIVA, linkWhatsapp } from "./cronograma";
import { Acao, Linhas, Marca, Marcador, PX, Revela, WRAP, irPara, rastrear } from "./primitivos";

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

/** 05 · Instituições: bloco curto, uma mensagem e um CTA. Processo detalhado fica no atendimento. */
export function Instituicoes() {
  const destino = canal(MENSAGEM_CORPORATIVA);
  return (
    <section id="instituicoes" aria-labelledby="inst-t" className={`bg-[var(--vermelho)] text-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={`${WRAP} grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-8`}>
        <div className="lg:col-span-7">
          <p className="ge-rotulo text-white/70">Para hospitais, clínicas, empresas e instituições</p>
          <Linhas id="inst-t" className="ge-t mt-5 text-[clamp(2.2rem,1.3rem+3.2vw,4.4rem)] !leading-[0.95]" linhas={["Prepare sua equipe para os desafios reais da assistência."]} />
        </div>
        <Revela atraso={0.15} className="lg:col-span-4 lg:col-start-9">
          <p className="ge-corpo text-white/85">Capacitações personalizadas, na própria instituição ou em local definido, de forma pontual ou como educação continuada.</p>
          {destino && (
            <Acao href={destino} tipo="branco" className="mt-8" evento={["getesp_corporate_inquiry_click", { local: "instituicoes" }]}>
              Solicitar proposta
            </Acao>
          )}
        </Revela>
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
          <Linhas id="contato-t" className="ge-t text-[clamp(2.6rem,1.3rem+4.6vw,6rem)] !leading-[0.93]" linhas={["Fale com a GETESP."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-8 max-w-[46ch] text-white/75">Cursos, turmas, valores e inscrições.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Acao href={principal} evento={["getesp_whatsapp_click", { local: "contato" }]}>
                Conversar no WhatsApp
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
            {INSTITUICAO.redes.map((r) => (
              <Linha key={r.url} rotulo={r.nome} valor={`@${r.url.replace(/\/$/, "").split("/").pop()}`} href={r.url} />
            ))}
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
          <a href={href} className="ge-link" onClick={() => rastrear(rotulo === "WhatsApp" ? "getesp_whatsapp_click" : "getesp_contato", { local: "contato-lista", canal: rotulo })} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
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
          <div className="lg:col-span-4">
            <Marca tamanho="pequena" />
          </div>
          <nav aria-label="Rodapé" className="lg:col-span-5 lg:col-start-5">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-[15px]">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    onClick={(e) => {
                      if (!n.href.startsWith("#")) return;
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
            <ul className="space-y-3 text-[15px] text-white/75 lg:col-span-3 lg:col-start-10">
              {C.whatsapp && (
                <li>
                  <a href={linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.") ?? undefined} target="_blank" rel="noopener noreferrer" className="ge-link hover:text-white" onClick={() => rastrear("getesp_whatsapp_click", { local: "rodape" })}>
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
              {INSTITUICAO.redes.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="ge-link hover:text-white" onClick={() => rastrear("getesp_rede", { rede: r.nome })}>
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
