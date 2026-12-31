"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { INSTITUICAO, MIDIAS } from "./dados";
import { useReduzido } from "./movimento";
import { MENSAGEM_CORPORATIVA, linkWhatsapp } from "./cronograma";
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

/** Processo dos treinamentos sob medida, conforme o diagnóstico (4.4). */
const ETAPAS_B2B = [
  {
    nome: "Diagnóstico",
    texto: "Entendimento das necessidades institucionais.",
    detalhe: "Conversa com os gestores para identificar objetivos, perfil da equipe e rotina de trabalho.",
  },
  {
    nome: "Planejamento",
    texto: "Definição do formato, conteúdo e recursos do treinamento.",
    detalhe: "Conteúdo personalizado e carga horária flexível, conforme a realidade da instituição.",
  },
  {
    nome: "Capacitação",
    texto: "Realização de atividades teóricas e práticas adaptadas à realidade da instituição.",
    detalhe: "Aulas presenciais na própria instituição ou em local definido, com avaliação e certificados. Pode ser pontual ou fazer parte de um programa de educação continuada.",
  },
];

/**
 * Fluxo corporativo: as etapas se conectam por uma linha que se desenha com a rolagem; cada nó acende
 * quando a linha chega nele e pode ser aberto para ver o detalhe (diagnóstico 4.4). Diagrama de processo,
 * não gráfico de dados.
 */
function Fluxo() {
  const ref = useRef<HTMLOListElement>(null);
  const reduzir = useReduzido();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const linha = useTransform(p, [0, 1], [0, 1]);
  const [aberta, setAberta] = useState<number | null>(null);
  const [alcance, setAlcance] = useState(reduzir ? 1 : 0);
  useMotionValueEvent(p, "change", (v) => setAlcance(v));
  const n = ETAPAS_B2B.length;
  return (
    <ol ref={ref} className="relative">
      <span aria-hidden="true" className="absolute bottom-10 left-[23px] top-10 w-px bg-white/20" />
      <motion.span aria-hidden="true" style={reduzir ? undefined : { scaleY: linha }} className="absolute bottom-10 left-[23px] top-10 w-px origin-top bg-white" />
      {ETAPAS_B2B.map((e, i) => {
        const aceso = reduzir || alcance >= i / Math.max(1, n - 1) - 0.02;
        const on = aberta === i;
        return (
          <li key={e.nome} className="relative grid grid-cols-[48px_1fr] gap-x-6 py-7">
            <span aria-hidden="true" className="ge-fluxo-no ge-num relative z-[1] grid size-12 place-items-center rounded-full text-[13px] font-semibold" data-aceso={aceso}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`fluxo-${i}`}
                onClick={() => setAberta(on ? null : i)}
                className="ge-fluxo-gatilho flex w-full items-start justify-between gap-4 text-left"
              >
                <span>
                  <span className="ge-t block text-[clamp(1.4rem,1.1rem+0.9vw,2rem)]">{e.nome}</span>
                  <span className="mt-2 block max-w-[40ch] text-[15.5px] leading-relaxed text-white/80">{e.texto}</span>
                </span>
                <span aria-hidden="true" className="ge-faq-icone mt-1 grid size-9 shrink-0 place-items-center rounded-full text-white" data-aberto={on}>
                  <svg width="13" height="13" viewBox="0 0 14 14">
                    <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
              </button>
              <div id={`fluxo-${i}`} role="region" inert={!on} className="ge-mac-corpo" data-aberto={on}>
                <div>
                  <p className="max-w-[44ch] pt-4 text-[15px] leading-relaxed text-white/70">{e.detalhe}</p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** 09 · Treinamentos para empresas e instituições: cortina vermelha (CSS, scroll-driven) e o processo em três etapas. */
export function Instituicoes() {
  const destino = canal(MENSAGEM_CORPORATIVA);
  const foto = MIDIAS.instituicoes;
  return (
    <section id="instituicoes" aria-labelledby="inst-t" className="ge-inst relative overflow-hidden text-white">
      <div className="grid lg:min-h-[92svh] lg:grid-cols-12">
        <div className={`${PX} flex flex-col justify-center py-24 sm:py-28 lg:col-span-6 lg:py-32 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pr-12`}>
          <Revela className="w-full max-w-[620px]">
            <Marcador branco />
            <p className="ge-rotulo mb-5 text-white/80">Para hospitais, clínicas, empresas e instituições</p>
            <h2 id="inst-t" className="ge-t text-[clamp(2.3rem,1.3rem+3.3vw,4.6rem)] !leading-[0.95]">
              Prepare sua equipe para os desafios reais da assistência.
            </h2>
            <p className="ge-corpo mt-7 max-w-[46ch] text-white/90">
              A GETESP desenvolve capacitações personalizadas para hospitais, clínicas, empresas e instituições, considerando as necessidades e a rotina de cada equipe.
            </p>
            <dl className="mt-9 grid max-w-[520px] gap-4 border-t border-white/25 pt-6 text-[15px]">
              <div className="grid gap-1 sm:grid-cols-[120px_1fr] sm:gap-4">
                <dt className="ge-rotulo !text-[11px] text-white/65">Onde</dt>
                <dd className="text-white/90">Na própria instituição ou em local previamente definido.</dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[120px_1fr] sm:gap-4">
                <dt className="ge-rotulo !text-[11px] text-white/65">Contratação</dt>
                <dd className="text-white/90">Pontual ou em programa de educação continuada.</dd>
              </div>
            </dl>
            {destino && (
              <Acao href={destino} tipo="branco" className="mt-10" evento={["getesp_corporate_inquiry_click", { local: "instituicoes" }]}>
                Solicitar uma proposta para minha equipe
              </Acao>
            )}
          </Revela>
        </div>
        <div className="relative overflow-hidden lg:col-span-6">
          {foto ? (
            <div className="ge-foto absolute inset-0">
              <div className="ge-foto-interno absolute inset-0">
                <Midia midia={foto} sizes="(min-width: 1024px) 50vw, 100vw" />
              </div>
            </div>
          ) : (
            <div aria-hidden="true" className="ge-grade absolute inset-0 bg-[var(--vermelho-2)]" />
          )}
          <div className={`relative ${PX} flex h-full flex-col justify-center py-16 lg:py-24 lg:pl-16 lg:pr-[max(3rem,calc((100vw-1360px)/2))] ${foto ? "bg-[var(--vermelho-2)]/85" : ""}`}>
            <p className="ge-rotulo mb-4 text-white/60">Como funciona</p>
            <Fluxo />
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
          <Linhas id="contato-t" className="ge-t text-[clamp(2.6rem,1.3rem+4.6vw,6rem)] !leading-[0.93]" linhas={["Fale com a GETESP."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-8 max-w-[46ch] text-white/75">Tire suas dúvidas sobre cursos, próximas turmas e treinamentos.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Acao href={principal} evento={["getesp_whatsapp_click", { local: "contato" }]}>
                Entrar em contato
              </Acao>
              <Acao href="#agenda" tipo="contorno">
                Ver a agenda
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
