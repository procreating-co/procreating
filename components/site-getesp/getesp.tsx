"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { MIDIAS, TURMAS, equipePublicada } from "./dados";
import { classificar, diaSP } from "./cronograma";
import { Agenda } from "./agenda";
import { Certificacao } from "./certificacao";
import { Cursos } from "./cursos";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape, temCanal, type ItemNav } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Equipe } from "./equipe";
import { Faq } from "./faq";
import { Marcelo } from "./marcelo";
import { Experiencias } from "./pratica";
import { useRevelar } from "./primitivos";
import "./getesp.css";

/**
 * Site da GETESP (V8): catálogo de cursos com agenda. Sem menu: a navegação é o scroll, os CTAs e o rodapé.
 * Ordem: hero → próximas turmas (agenda) → catálogo → metodologia → história → Marcelo e equipe (equipe só
 * com perfis validados e fotos reais) → experiências (só registros reais) → certificação → empresas e
 * instituições → perguntas frequentes → contato → rodapé.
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
    { href: "#agenda", rotulo: "Próximas turmas" },
    { href: "#cursos", rotulo: "Cursos" },
    { href: "#metodologia", rotulo: "Metodologia" },
    { href: "#sobre", rotulo: "A GETESP" },
    { href: "#marcelo", rotulo: "Marcelo Gomes" },
    ...(equipePublicada().length > 0 ? [{ href: "#equipe", rotulo: "Professores" }] : []),
    ...(MIDIAS.galeria.length + MIDIAS.depoimentos.length > 0 ? [{ href: "#experiencias", rotulo: "Experiências" }] : []),
    { href: "#certificacao", rotulo: "Certificação" },
    { href: "#instituicoes", rotulo: "Para empresas" },
    { href: "#perguntas", rotulo: "Perguntas frequentes" },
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
        <Agenda classificacao={classificacao} />
        <Cursos classificacao={classificacao} />
        <Metodologia />
        <Escola />
        <Marcelo />
        <Equipe />
        <Experiencias />
        <Certificacao />
        <Instituicoes />
        <Faq classificacao={classificacao} />
        <Contato />
      </main>
      <Rodape nav={nav} ano={hoje.slice(0, 4)} />
    </div>
    </MotionConfig>
  );
}
