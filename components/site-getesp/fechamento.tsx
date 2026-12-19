import { INSTITUICAO, MIDIAS } from "./dados";
import { linkWhatsapp } from "./cronograma";
import { Acao, Capitulo, Linhas, Marca, Midia, PX, Revela, WRAP } from "./primitivos";
import type { ItemNav } from "./topo";

const C = INSTITUICAO.contatos;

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

// ───────────────────────────── Para instituições ─────────────────────────────

export function Instituicoes({ numero }: { numero: string }) {
  const destino = canal("Olá! Gostaria de informações sobre capacitação para equipes e instituições.");
  return (
    <section id="instituicoes" aria-labelledby="inst-t" className={`relative bg-[var(--azul)] text-white ${PX} pb-24 pt-8 lg:pb-32`}>
      <Revela className={`${WRAP} grid overflow-hidden rounded-[4px] bg-[var(--vermelho)] lg:grid-cols-12`}>
        <div className="p-7 sm:p-12 lg:col-span-7 lg:p-16">
          <p className="ge-rotulo flex items-center gap-3 text-white">
            <span>{numero}</span>
            <span aria-hidden="true" className="h-px w-8 bg-white/60" />
            <span>Para instituições</span>
          </p>
          <Linhas id="inst-t" className="ge-titulo mt-7 text-[clamp(2.2rem,4.8vw,4.4rem)]" linhas={["Capacitação", <span key="s" className="ge-serif">para equipes.</span>]} />
          <p className="mt-6 max-w-[40ch] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-white/90">Treinamentos em saúde para equipes e instituições, conforme as modalidades oferecidas pela GETESP.</p>
          {destino && (
            <Acao href={destino} tipo="branco" className="mt-9">
              Solicitar informações
            </Acao>
          )}
        </div>
        <div className="relative min-h-[240px] lg:col-span-5 lg:min-h-0">
          {MIDIAS.instituicoes ? (
            <Midia midia={MIDIAS.instituicoes} sizes="(min-width:1024px) 40vw, 100vw" />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 bg-[var(--vermelho-2)]">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="absolute border border-white/25" style={{ inset: `${14 + i * 9}% ${12 + i * 8}%` }} />
              ))}
            </div>
          )}
        </div>
      </Revela>
    </section>
  );
}

// ───────────────────────────── Contato (só com canal oficial) ─────────────────────────────

export function Contato({ numero }: { numero: string }) {
  const principal = canal("Olá! Gostaria de saber mais sobre os cursos da GETESP.");
  if (!principal) return null;
  return (
    <section id="contato" aria-labelledby="contato-t" className={`ge-claro bg-white text-[var(--azul)] ${PX} py-24 lg:py-32`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-6">
          <Capitulo n={numero} claro>
            Contato
          </Capitulo>
          <Linhas id="contato-t" className="ge-titulo ge-h2 mt-7" linhas={["Fale com", <span key="s" className="ge-serif">a GETESP.</span>]} />
          <Acao href={principal} className="mt-10">
            Falar com a GETESP
          </Acao>
        </div>
        <Revela className="lg:col-span-5 lg:col-start-8 lg:self-end" atraso={0.1}>
          <dl className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
            {C.whatsapp && <Linha rotulo="WhatsApp" valor={telefoneLegivel(C.whatsapp)} href={linkWhatsapp("Olá!") ?? undefined} />}
            {C.telefone && <Linha rotulo="Telefone" valor={telefoneLegivel(C.telefone)} href={`tel:+${C.telefone}`} />}
            {C.email && <Linha rotulo="E-mail" valor={C.email} href={`mailto:${C.email}`} />}
            {C.endereco && <Linha rotulo="Endereço" valor={C.endereco} />}
            {INSTITUICAO.redes.map((r) => (
              <Linha key={r.url} rotulo={r.nome} valor={r.url.replace(/^https?:\/\/(www\.)?/, "")} href={r.url} />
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
  const contatos = [C.whatsapp && `WhatsApp ${telefoneLegivel(C.whatsapp)}`, C.telefone && telefoneLegivel(C.telefone), C.email].filter(Boolean) as string[];
  return (
    <footer className={`border-t border-[var(--ouro)]/25 bg-[var(--azul)] text-white ${PX} pb-10 pt-16 lg:pt-20`}>
      <div className={WRAP}>
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Marca />
            <p className="mt-6 max-w-[34ch] text-[16px] leading-relaxed text-white/65">{INSTITUICAO.nome}</p>
          </div>
          <nav aria-label="Rodapé" className="lg:col-span-3">
            <p className="ge-rotulo text-[var(--ouro)]">Navegação</p>
            <ul className="mt-5 space-y-2.5 text-[16px]">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="ge-link text-white/80 hover:text-white">
                    {n.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {(contatos.length > 0 || INSTITUICAO.redes.length > 0) && (
            <div className="lg:col-span-3">
              <p className="ge-rotulo text-[var(--ouro)]">Contato</p>
              <ul className="mt-5 space-y-2.5 text-[16px] text-white/80">
                {contatos.map((c) => (
                  <li key={c}>{c}</li>
                ))}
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
          <p>{INSTITUICAO.sigla}</p>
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
