"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DOCENTES, MIDIAS, TURMAS } from "./dados";
import { classificar, diaSP } from "./cronograma";
import { Cursos } from "./cursos";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape, temCanal, type ItemNav } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Docentes, Experiencias } from "./pratica";
import { useRevelar } from "./primitivos";
import "./getesp.css";

/**
 * Site institucional da GETESP (V4). Sem menu: a navegação é o scroll, os CTAs e o rodapé.
 * Ordem: hero → cursos e próximas turmas → a GETESP → metodologia → na prática (só com fotos reais) →
 * instrutores (só com dados confirmados) → instituições → contato (só com canal oficial) → rodapé.
 */
export function SiteGetesp({ hojeServidor, classeFonte }: { hojeServidor: string; classeFonte: string }) {
  // A página é regenerada de hora em hora; no navegador, o dia (São Paulo) é conferido de novo
  // para a ordem das turmas nunca ficar presa a um dia que já passou.
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);

  const classificacao = useMemo(() => classificar(TURMAS, hoje), [hoje]);

  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);

  const nav: ItemNav[] = [
    { href: "#cursos", rotulo: "Cursos e turmas" },
    { href: "#sobre", rotulo: "A GETESP" },
    { href: "#metodologia", rotulo: "Metodologia" },
    ...(MIDIAS.galeria.length > 0 ? [{ href: "#experiencias", rotulo: "Na prática" }] : []),
    ...(DOCENTES.length > 0 ? [{ href: "#instrutores", rotulo: "Instrutores" }] : []),
    { href: "#instituicoes", rotulo: "Para instituições" },
    ...(temCanal() ? [{ href: "#contato", rotulo: "Contato" }] : []),
  ];

  return (
    <div ref={raiz} className={`ge overflow-x-clip ${classeFonte}`}>
      <a href="#conteudo" className="ge-pular">
        Pular para o conteúdo
      </a>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Hero />
        <Cursos classificacao={classificacao} />
        <Escola />
        <Metodologia />
        <Experiencias />
        <Docentes />
        <Instituicoes />
        <Contato />
      </main>
      <Rodape nav={nav} ano={hoje.slice(0, 4)} />
    </div>
  );
}
