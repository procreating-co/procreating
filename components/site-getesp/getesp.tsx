"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { ROTA, TURMAS } from "./dados";
import { classificar, diaSP } from "./cronograma";
import { Contato, Instituicoes, Rodape, temCanal, type ItemNav } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { useMagnetismo } from "./movimento";
import { useRevelar } from "./primitivos";
import { Sobre } from "./sobre";
import { Turmas } from "./turmas";
import "./getesp.css";

/**
 * Site da GETESP (V11 · minimalismo cinematográfico). Seis blocos, uma mensagem cada:
 * hero (vídeo) → encontre sua próxima turma → metodologia → a GETESP e Marcelo → instituições → contato.
 * Detalhes (catálogo completo, perguntas frequentes, certificação) ficam em /cursos e nas páginas de curso:
 * revelação progressiva, conforme o interesse do visitante.
 */
export function SiteGetesp({ hojeServidor, classeFonte }: { hojeServidor: string; classeFonte: string }) {
  // A página é regenerada de hora em hora; no navegador, o dia (São Paulo) é conferido de novo.
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);

  const classificacao = useMemo(() => classificar(TURMAS, hoje), [hoje]);

  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);
  useMagnetismo(raiz);

  const nav: ItemNav[] = [
    { href: "#turmas", rotulo: "Próximas turmas" },
    { href: `${ROTA}/cursos`, rotulo: "Todos os cursos" },
    { href: "#metodologia", rotulo: "Metodologia" },
    { href: "#sobre", rotulo: "A GETESP" },
    { href: "#instituicoes", rotulo: "Para instituições" },
    { href: `${ROTA}/cursos#perguntas`, rotulo: "Perguntas frequentes" },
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
          <Turmas classificacao={classificacao} />
          <Metodologia />
          <Sobre />
          <Instituicoes />
          <Contato />
        </main>
        <Rodape nav={nav} ano={hoje.slice(0, 4)} />
      </div>
    </MotionConfig>
  );
}
