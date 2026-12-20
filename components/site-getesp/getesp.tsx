"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { MIDIAS, TURMAS, equipePublicada } from "./dados";
import { classificar, diaSP } from "./cronograma";
import { Certificacao } from "./certificacao";
import { Cursos } from "./cursos";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape, temCanal, type ItemNav } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Equipe } from "./equipe";
import { Experiencias } from "./pratica";
import { useRevelar } from "./primitivos";
import "./getesp.css";

/**
 * Site institucional da GETESP (V5). Sem menu: a navegação é o scroll, os CTAs e o rodapé.
 * Ordem: hero → cursos e próximas turmas → a GETESP → estrutura e metodologia → certificação →
 * experiências (só com registros reais) → nossa equipe (só com apresentações validadas e fotos reais) →
 * empresas e instituições → contato (só com canal oficial) → rodapé.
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
    { href: "#metodologia", rotulo: "Estrutura e metodologia" },
    { href: "#certificacao", rotulo: "Certificação" },
    ...(MIDIAS.galeria.length + MIDIAS.depoimentos.length > 0 ? [{ href: "#experiencias", rotulo: "Experiências" }] : []),
    ...(equipePublicada().length > 0 ? [{ href: "#equipe", rotulo: "Nossa equipe" }] : []),
    { href: "#instituicoes", rotulo: "Empresas e instituições" },
    ...(temCanal() ? [{ href: "#contato", rotulo: "Contato" }] : []),
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div ref={raiz} className={`ge overflow-x-clip ${classeFonte}`}>
      <a href="#conteudo" className="ge-pular">
        Pular para o conteúdo
      </a>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Hero />
        <Cursos classificacao={classificacao} />
        <Escola />
        <Metodologia />
        <Certificacao />
        <Experiencias />
        <Equipe />
        <Instituicoes />
        <Contato />
      </main>
      <Rodape nav={nav} ano={hoje.slice(0, 4)} />
    </div>
    </MotionConfig>
  );
}
