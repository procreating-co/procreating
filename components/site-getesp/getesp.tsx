"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { DOCENTES, MIDIAS } from "./dados";
import { diaSP } from "./cronograma";
import { Agenda } from "./agenda";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape } from "./fechamento";
import { Formacoes } from "./formacoes";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Docentes, Pratica } from "./pratica";
import { Topo, type ItemNav } from "./topo";
import "./getesp.css";

/**
 * Site institucional da GETESP · "Do conhecimento à prática".
 * Capítulos: hero → cronograma → escola → formações → metodologia → na prática → quem ensina →
 * instituições → contato. Blocos sem conteúdo real (galeria, docentes) somem, e a numeração
 * dos capítulos se ajusta sozinha.
 */
export function SiteGetesp({ hojeServidor }: { hojeServidor: string }) {
  // A página é regenerada no servidor de hora em hora; no navegador, a data é conferida de novo
  // (fuso de São Paulo) para a ordem do cronograma nunca ficar presa a um dia passado.
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);

  const temGaleria = MIDIAS.galeria.length > 0;
  const temDocentes = DOCENTES.length > 0;

  const capitulos = ["agenda", "escola", "formacoes", "metodologia", ...(temGaleria ? ["pratica"] : []), ...(temDocentes ? ["docentes"] : []), "instituicoes", "contato"];
  const n = (id: string) => String(capitulos.indexOf(id) + 1).padStart(2, "0");

  const nav: ItemNav[] = [
    { href: "#escola", rotulo: "A escola" },
    { href: "#cursos", rotulo: "Cursos" },
    { href: "#metodologia", rotulo: "Metodologia" },
    ...(temGaleria ? [{ href: "#experiencias", rotulo: "Experiências" }] : []),
    { href: "#contato", rotulo: "Contato" },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="ge overflow-x-clip">
        <a href="#conteudo" className="ge-pular">
          Pular para o conteúdo
        </a>
        <Topo nav={nav} />
        <main id="conteudo">
          <Hero />
          <Agenda hoje={hoje} numero={n("agenda")} />
          <Escola numero={n("escola")} />
          <Formacoes hoje={hoje} numero={n("formacoes")} />
          <Metodologia numero={n("metodologia")} />
          <Pratica numero={n("pratica")} />
          <Docentes numero={n("docentes")} />
          <Instituicoes numero={n("instituicoes")} />
          <Contato numero={n("contato")} />
        </main>
        <Rodape nav={nav} />
      </div>
    </MotionConfig>
  );
}
