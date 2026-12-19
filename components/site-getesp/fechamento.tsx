"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { INSTITUICAO, MIDIAS } from "./dados";
import { linkWhatsapp } from "./cronograma";
import { Acao, Capitulo, EASE, Foto, Linhas, Marca, PX, Reveal, WRAP, useConsulta } from "./primitivos";
import type { ItemNav } from "./topo";

const C = INSTITUICAO.contatos;

/** Canal principal real (WhatsApp → telefone → e-mail), ou nenhum. */
function canal(mensagem: string): { href: string; externo: boolean } | null {
  const wa = linkWhatsapp(mensagem);
  if (wa) return { href: wa, externo: true };
  if (C.telefone) return { href: `tel:+${C.telefone}`, externo: false };
  if (C.email) return { href: `mailto:${C.email}?subject=${encodeURIComponent("Informações GETESP")}&body=${encodeURIComponent(mensagem)}`, externo: false };
  return null;
}

/** "5551999999999" → "(51) 99999-9999". */
const telefoneLegivel = (n: string) => {
  const m = /^(\d{2})(\d{4,5})(\d{4})$/.exec(n.replace(/^55/, ""));
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : n;
};

// ───────────────────────────── 08 · Para instituições ─────────────────────────────

export function Instituicoes({ numero }: { numero: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 20%"] });
  // M08 · o painel vermelho se abre da esquerda conforme a seção chega.
  const corte = useTransform(scrollYProgress, [0, 1], ["inset(0% 72% 0% 0% round 28px)", "inset(0% 0% 0% 0% round 28px)"]);
  const { scrollYProgress: passagem } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const deriva = useTransform(passagem, [0, 1], ["-5%", "5%"]);
  const destino = canal("Olá! Gostaria de informações sobre capacitação para equipes e instituições.") ?? { href: "#contato", externo: false };

  return (
    <section ref={ref} id="instituicoes" aria-labelledby="inst-t" className={`relative bg-[var(--azul)] text-white ${PX} pb-24 pt-10 lg:pb-36`}>
      <div className={WRAP}>
        <motion.div className="relative overflow-hidden bg-[var(--vermelho)]" style={{ clipPath: corte }}>
          <div className="grid lg:grid-cols-12">
            <div className="p-7 sm:p-12 lg:col-span-7 lg:p-16">
              <Capitulo n={numero} sobreCor>
                Para instituições
              </Capitulo>
              <Linhas id="inst-t" className="ge-display mt-8 text-[clamp(2.3rem,5.4vw,5.2rem)]" linhas={["O desenvolvimento", "da sua equipe", "também começa", "pelo conhecimento."]} />
              <Reveal delay={0.1}>
                <p className="ge-lead mt-8 max-w-[46ch] text-white/90">
                  Conheça as possibilidades de capacitação para equipes e instituições na área da saúde, conforme as modalidades de atendimento oferecidas pela GETESP.
                </p>
              </Reveal>
              <Reveal delay={0.16}>
                <Acao href={destino.href} externo={destino.externo} tipo="branco" className="mt-10">
                  Solicitar informações
                </Acao>
              </Reveal>
            </div>
            <div className="relative min-h-[260px] lg:col-span-5 lg:min-h-0">
              <motion.div className="absolute inset-[-6%]" style={{ y: deriva }}>
                {MIDIAS.instituicoes ? (
                  <Foto midia={MIDIAS.instituicoes} sizes="(min-width:1024px) 40vw, 100vw" />
                ) : (
                  <div aria-hidden="true" className="absolute inset-0">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.span
                        key={i}
                        className="absolute rounded-[20px] border border-white/30"
                        style={{ inset: `${12 + i * 7}% ${10 + i * 6}%` }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.15 * i, ease: EASE }}
                      />
                    ))}
                    <span className="ge-display absolute inset-0 grid place-items-center text-[clamp(3rem,7vw,6rem)] text-white">Equipes</span>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ───────────────────────────── 09 · Contato ─────────────────────────────

export function Contato({ numero }: { numero: string }) {
  const curso = useConsulta();
  const mensagem = curso ? `Olá! Gostaria de saber sobre a próxima turma de ${curso.titulo}.` : "Olá! Gostaria de saber mais sobre os cursos da GETESP.";
  const destino = canal(mensagem);

  return (
    <section id="contato" aria-labelledby="contato-t" className={`ge-claro ge-folha relative bg-white text-[var(--azul)] ${PX} pb-20 pt-24 lg:pb-28 lg:pt-36`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n={numero} claro>
            Contato
          </Capitulo>
        </Reveal>
        <Linhas id="contato-t" className="ge-display mt-8 max-w-[14ch] text-[clamp(2.8rem,9vw,9.2rem)]" linhas={["Seu próximo passo", "começa aqui."]} />

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="ge-lead max-w-[42ch] text-[var(--tinta-suave)]">Conheça nossos cursos, saiba mais sobre as próximas turmas e entre em contato com a GETESP.</p>
            </Reveal>
            {curso && (
              <motion.p key={curso.id} className="mt-6 inline-flex items-center gap-3 rounded-full bg-[var(--gelo)] px-4 py-2 text-[15px]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} role="status">
                <span className="ge-rotulo text-[var(--tinta-suave)]">Curso de interesse</span>
                <strong className="font-semibold">{curso.titulo}</strong>
              </motion.p>
            )}
            <Reveal delay={0.1}>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Acao href="#cronograma" tipo="contorno">
                  Ver cronograma
                </Acao>
                {destino && (
                  <Acao href={destino.href} externo={destino.externo}>
                    Falar com a GETESP
                  </Acao>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="lg:col-span-5 lg:col-start-8">
            <dl className="divide-y divide-[var(--azul)]/12 border-y border-[var(--azul)]/12">
              {C.whatsapp && <Linha rotulo="WhatsApp" valor={telefoneLegivel(C.whatsapp)} href={linkWhatsapp(mensagem) ?? undefined} externo />}
              {C.telefone && <Linha rotulo="Telefone" valor={telefoneLegivel(C.telefone)} href={`tel:+${C.telefone}`} />}
              {C.email && <Linha rotulo="E-mail" valor={C.email} href={`mailto:${C.email}`} />}
              {C.endereco && <Linha rotulo="Endereço" valor={C.endereco} />}
              {INSTITUICAO.redes.map((r) => (
                <Linha key={r.url} rotulo={r.nome} valor={r.url.replace(/^https?:\/\/(www\.)?/, "")} href={r.url} externo />
              ))}
              {!destino && (
                <div className="py-5">
                  <dt className="ge-rotulo text-[var(--tinta-suave)]">Atendimento</dt>
                  <dd className="mt-2 text-[17px] leading-relaxed">Os canais oficiais de atendimento da GETESP estão sendo atualizados nesta página.</dd>
                </div>
              )}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Linha({ rotulo, valor, href, externo = false }: { rotulo: string; valor: string; href?: string; externo?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-5">
      <dt className="ge-rotulo shrink-0 text-[var(--tinta-suave)]">{rotulo}</dt>
      <dd className="text-right text-[17px]">
        {href ? (
          <a href={href} className="ge-link" {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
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

export function Rodape({ nav }: { nav: ItemNav[] }) {
  return (
    <footer className={`bg-[var(--azul)] text-white ${PX} pb-10 pt-16 lg:pt-24`}>
      <div className={WRAP}>
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Marca />
            <p className="mt-6 max-w-[34ch] text-[17px] leading-relaxed text-white/70">{INSTITUICAO.nome}</p>
          </div>
          <nav aria-label="Rodapé" className="lg:col-span-3">
            <p className="ge-rotulo text-[var(--ouro)]">Navegação</p>
            <ul className="mt-5 space-y-2.5 text-[16px]">
              {[{ href: "#cronograma", rotulo: "Próximos cursos" }, ...nav].map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="ge-link text-white/80 hover:text-white">
                    {n.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {(C.whatsapp || C.telefone || C.email || INSTITUICAO.redes.length > 0) && (
            <div className="lg:col-span-3">
              <p className="ge-rotulo text-[var(--ouro)]">Contato</p>
              <ul className="mt-5 space-y-2.5 text-[16px] text-white/80">
                {C.whatsapp && <li>WhatsApp {telefoneLegivel(C.whatsapp)}</li>}
                {C.telefone && <li>{telefoneLegivel(C.telefone)}</li>}
                {C.email && <li>{C.email}</li>}
                {INSTITUICAO.redes.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="ge-link">
                      {r.nome}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3 pt-8 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {INSTITUICAO.sigla}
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
