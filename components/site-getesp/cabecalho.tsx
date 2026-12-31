"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marca } from "./base";
import { PX, WRAP } from "./estilo";
import { INSTITUICAO, ROTA } from "./dados";
import { linkWhatsapp } from "./cronograma";

/**
 * Navegação editorial (V13): a página inicial não tem menu (o hero tem só a identificação da
 * instituição). Nas páginas internas, uma linha discreta: a marca e dois destinos, sem botão "Menu".
 */
export const DESTINOS = [
  { href: `${ROTA}/agenda`, rotulo: "Turmas" },
  { href: `${ROTA}/cursos`, rotulo: "Cursos" },
];

const ativo = (caminho: string, href: string) => caminho === href || caminho.startsWith(`${href}/`);

export function Cabecalho() {
  const caminho = usePathname() ?? "";
  if (caminho === ROTA || caminho === `${ROTA}/`) return null;
  return (
    <header className="ge-cab">
      <div className={`${WRAP} ${PX} flex h-16 items-center justify-between gap-6`}>
        <Link href={ROTA} aria-label={`${INSTITUICAO.sigla}: página inicial`} className="shrink-0">
          <Marca />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-7">
          {DESTINOS.map((d) => (
            <Link key={d.href} href={d.href} aria-current={ativo(caminho, d.href) ? "page" : undefined} className="ge-cab-link">
              {d.rotulo}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Rodape() {
  const wa = linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.");
  const links = [
    ...DESTINOS,
    { href: `${ROTA}/cidades`, rotulo: "Cidades" },
    { href: `${ROTA}/equipes`, rotulo: "Para instituições" },
    { href: `${ROTA}/escolas`, rotulo: "Para escolas" },
    { href: `${ROTA}/cursos#perguntas`, rotulo: "Perguntas frequentes" },
  ];
  return (
    <footer className="ge-escuro bg-[var(--tinta)] text-white">
      <div className={`${WRAP} ${PX} grid gap-12 py-16 md:grid-cols-[1fr_auto]`}>
        <div>
          <Marca escuro />
          <p className="mt-4 max-w-[36ch] text-[14.5px] text-white/70">{INSTITUICAO.nome}. Cursos e treinamentos em saúde no Rio Grande do Sul.</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="ge-link">
                WhatsApp (51) 99336-5261
              </a>
            )}
            {INSTITUICAO.redes.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="ge-link">
                {r.nome}
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Rodapé">
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3 text-[15px]">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/80 hover:text-white">
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
