"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DOCENTES, MIDIAS, TURMAS } from "./dados";
import { classificar, diaSP } from "./cronograma";
import { Agenda } from "./agenda";
import { Cursos } from "./cursos";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape, temCanal } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Docentes, Pratica } from "./pratica";
import { useRevelar } from "./primitivos";
import { Topo, type ItemNav } from "./topo";
import "./getesp.css";

/**
 * Site institucional da GETESP. Ordem: hero → próximas turmas (só se houver confirmadas) → cursos →
 * escola → metodologia → na prática → corpo docente → instituições → contato (só com canal oficial).
 * Blocos sem conteúdo real somem; a numeração, o menu e os botões se ajustam sozinhos.
 */
export function SiteGetesp({ hojeServidor, classeFonte }: { hojeServidor: string; classeFonte: string }) {
  // A página é regenerada de hora em hora; no navegador, o dia (São Paulo) é conferido de novo
  // para a ordem das turmas nunca ficar presa a um dia que já passou.
  const [hoje, setHoje] = useState(hojeServidor);
  useEffect(() => {
    const agora = diaSP(new Date());
    if (agora !== hojeServidor) setHoje(agora);
  }, [hojeServidor]);

  // Uma única classificação para a página inteira: cronograma e cursos leem a mesma fonte.
  const classificacao = useMemo(() => classificar(TURMAS, hoje), [hoje]);

  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);

  const temTurmas = classificacao.proximas.length > 0;
  const temGaleria = MIDIAS.galeria.length > 0;
  const temDocentes = DOCENTES.length > 0;
  const temContato = temCanal();

  const capitulos = [...(temTurmas ? ["turmas"] : []), "cursos", "escola", "metodologia", ...(temGaleria ? ["pratica"] : []), ...(temDocentes ? ["docentes"] : []), "instituicoes", ...(temContato ? ["contato"] : [])];
  const n = (id: string) => String(capitulos.indexOf(id) + 1).padStart(2, "0");

  const nav: ItemNav[] = [
    { href: "#cursos", rotulo: "Cursos" },
    { href: "#escola", rotulo: "A escola" },
    { href: "#metodologia", rotulo: "Metodologia" },
    ...(temGaleria ? [{ href: "#experiencias", rotulo: "Experiências" }] : []),
    { href: "#instituicoes", rotulo: "Instituições" },
    ...(temContato ? [{ href: "#contato", rotulo: "Contato" }] : []),
  ];
  const cta: ItemNav = temTurmas ? { href: "#turmas", rotulo: "Próximas turmas" } : { href: "#cursos", rotulo: "Ver cursos" };

  return (
    <div ref={raiz} className={`ge overflow-x-clip ${classeFonte}`}>
      <a href="#conteudo" className="ge-pular">
        Pular para o conteúdo
      </a>
      <Topo nav={nav} cta={cta} />
      <main id="conteudo">
        <Hero />
        <Agenda classificacao={classificacao} numero={n("turmas")} />
        <Cursos classificacao={classificacao} numero={n("cursos")} temCronograma={temTurmas} />
        <Escola numero={n("escola")} />
        <Metodologia numero={n("metodologia")} />
        <Pratica numero={n("pratica")} />
        <Docentes numero={n("docentes")} />
        <Instituicoes numero={n("instituicoes")} />
        <Contato numero={n("contato")} />
      </main>
      <Rodape nav={nav} />
    </div>
  );
}
