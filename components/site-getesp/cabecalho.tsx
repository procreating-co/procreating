"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Botao, Marca, useCidade } from "./base";
import { PX, WRAP } from "./estilo";
import { CIDADES, INSTITUICAO, ROTA } from "./dados";
import { linkWhatsapp } from "./cronograma";

/** Quatro destinos (auditoria, p. 12). Os mesmos nomes no cabeçalho, no menu e no rodapé. */
export const DESTINOS = [
  { href: `${ROTA}/agenda`, rotulo: "Agenda" },
  { href: `${ROTA}/cursos`, rotulo: "Cursos" },
  { href: `${ROTA}/cidades`, rotulo: "Cidades" },
  { href: `${ROTA}/equipes`, rotulo: "Para equipes" },
];

const ativo = (caminho: string, href: string) => caminho === href || caminho.startsWith(`${href}/`);

/** Cidade escolhida, trocável em qualquer página. Não filtra nada sozinha: só dá prioridade. */
export function EscolherCidade({ escuro = false, aoEscolher }: { escuro?: boolean; aoEscolher?: () => void }) {
  const [cidade, setCidade] = useCidade();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);
  const escolher = (c: string | null) => {
    setCidade(c);
    setAberto(false);
    aoEscolher?.();
  };
  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="ge-cidades-lista"
        onClick={() => setAberto((a) => !a)}
        className={`flex min-h-[44px] items-center gap-2 text-[14.5px] ${escuro ? "text-white" : ""}`}
      >
        <span className={escuro ? "text-white/70" : "ge-suave"}>{cidade ? "Sua cidade:" : "Escolha sua cidade"}</span>
        {cidade && <span className="font-semibold">{cidade}</span>}
        <span className="ge-link text-[13.5px]">trocar</span>
      </button>
      {aberto && (
        <div id="ge-cidades-lista" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-[var(--linha)] bg-white p-2 text-[var(--noite)] shadow-[0_20px_50px_rgb(7_26_64/0.18)]">
          <p className="px-3 pb-1 pt-2 text-[12.5px] ge-suave">Mostramos primeiro as turmas da cidade escolhida.</p>
          <ul>
            {CIDADES.map((c) => (
              <li key={c.id}>
                <button type="button" aria-pressed={cidade === c.nome} onClick={() => escolher(c.nome)} className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left font-semibold hover:bg-[var(--gelo)] aria-pressed:bg-[var(--nitrila)]">
                  {c.nome}
                </button>
              </li>
            ))}
            {cidade && (
              <li>
                <button type="button" onClick={() => escolher(null)} className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left ge-suave hover:bg-[var(--gelo)]">
                  Todas as cidades
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Cabecalho() {
  const caminho = usePathname() ?? "";
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [menu]);
  // Fecha o menu ao navegar.
  const [ultimo, setUltimo] = useState(caminho);
  if (ultimo !== caminho) {
    setUltimo(caminho);
    setMenu(false);
  }
  const wa = linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.");
  return (
    <header className="ge-cab">
      <div className={`${WRAP} ${PX} flex h-16 items-center justify-between gap-6`}>
        <Link href={ROTA} aria-label={`${INSTITUICAO.sigla}: página inicial`} className="shrink-0">
          <Marca />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {DESTINOS.map((d) => (
            <Link key={d.href} href={d.href} aria-current={ativo(caminho, d.href) ? "page" : undefined} className="ge-cab-link">
              {d.rotulo}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <EscolherCidade />
        </div>
        <button type="button" aria-expanded={menu} aria-controls="ge-menu" onClick={() => setMenu(true)} className="ge-btn md:hidden" data-v="ver" data-tam="p">
          Menu
        </button>
      </div>
      {menu && (
        <div id="ge-menu" role="dialog" aria-modal="true" aria-label="Menu" className="ge-menu ge-escuro md:hidden">
          <div className={`${PX} flex h-16 items-center justify-between`}>
            <Marca escuro />
            <button type="button" onClick={() => setMenu(false)} className="ge-btn" data-v="ver" data-tam="p" autoFocus>
              Fechar
            </button>
          </div>
          <nav aria-label="Principal" className={`${PX} mt-6`}>
            {DESTINOS.map((d) => (
              <Link key={d.href} href={d.href} aria-current={ativo(caminho, d.href) ? "page" : undefined} className="ge-menu-link">
                {d.rotulo}
              </Link>
            ))}
          </nav>
          <div className={`${PX} mt-8 flex flex-col items-start gap-6 pb-10`}>
            <EscolherCidade escuro />
            {wa && (
              <Botao href={wa} v="reservar" evento={["getesp_whatsapp_click", { origem: "menu" }]}>
                Falar no WhatsApp
              </Botao>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function Rodape() {
  const wa = linkWhatsapp("Olá! Gostaria de informações sobre os cursos da GETESP.");
  const links = [
    ...DESTINOS,
    { href: `${ROTA}/escolas`, rotulo: "Para escolas" },
    { href: `${ROTA}/cursos#perguntas`, rotulo: "Perguntas frequentes" },
  ];
  return (
    <footer className="ge-escuro bg-[var(--noite)] text-white">
      <div className={`${WRAP} ${PX} grid gap-10 py-14 md:grid-cols-[1fr_auto]`}>
        <div>
          <Marca escuro />
          <p className="mt-3 max-w-[36ch] text-[14.5px] text-white/75">{INSTITUICAO.nome}. Cursos e treinamentos em saúde no Rio Grande do Sul.</p>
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
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-[15px] sm:grid-cols-3 md:grid-cols-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/85 hover:text-white">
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
