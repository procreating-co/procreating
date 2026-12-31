"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { MIDIAS, TURMAS, equipePublicada } from "./dados";
import { MENSAGEM_CORPORATIVA, classificar, diaSP, linkWhatsapp } from "./cronograma";
import { CtaMovel, type AcaoMovel } from "./cta-movel";
import { Agenda } from "./agenda";
import { Cursos } from "./cursos";
import { Descobridor } from "./descobridor";
import { Escola } from "./escola";
import { Contato, Instituicoes, Rodape, temCanal, type ItemNav } from "./fechamento";
import { Hero } from "./hero";
import { Metodologia } from "./metodologia";
import { Equipe } from "./equipe";
import { Faq } from "./faq";
import { Marcelo } from "./marcelo";
import { Experiencias } from "./pratica";
import { useRevelar } from "./primitivos";
import { useMagnetismo } from "./movimento";
import "./getesp.css";

/**
 * Site da GETESP (V9): home curta, com as páginas de curso concentrando os detalhes (certificação inclusa).
 * Ordem: hero → 3 próximas turmas (agenda completa sob demanda) → catálogo → metodologia → história →
 * Marcelo → equipe (só perfis validados) → galeria (só registros reais) → instituições → perguntas → contato.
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

  // CTA persistente do celular: muda com a seção. Some no hero, na agenda (cada turma tem botão), no
  // contato e no rodapé; nas instituições vira o pedido de proposta.
  const ctaPadrao = useMemo<AcaoMovel>(() => ({ rotulo: "Ver próximas turmas", href: "#agenda", evento: ["getesp_cta", { destino: "agenda" }] }), []);
  const ctaRegras = useMemo<Record<string, AcaoMovel | null>>(() => {
    const proposta = linkWhatsapp(MENSAGEM_CORPORATIVA);
    return {
      agenda: null,
      instituicoes: proposta ? { rotulo: "Solicitar proposta para minha equipe", href: proposta, evento: ["getesp_corporate_inquiry_click", {}] } : null,
      contato: null,
    };
  }, []);

  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);
  useMagnetismo(raiz);

  const nav: ItemNav[] = [
    { href: "#agenda", rotulo: "Próximas turmas" },
    { href: "#cursos", rotulo: "Cursos" },
    { href: "#encontre", rotulo: "Encontre seu curso" },
    { href: "#metodologia", rotulo: "Metodologia" },
    { href: "#sobre", rotulo: "A GETESP" },
    { href: "#marcelo", rotulo: "Marcelo Gomes" },
    ...(equipePublicada().length > 0 ? [{ href: "#equipe", rotulo: "Professores" }] : []),
    ...(MIDIAS.galeria.length + MIDIAS.depoimentos.length > 0 ? [{ href: "#experiencias", rotulo: "Experiências" }] : []),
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
        <Descobridor classificacao={classificacao} />
        <Metodologia />
        <Escola />
        <Marcelo />
        <Equipe />
        <Experiencias />
        <Instituicoes />
        <Faq classificacao={classificacao} />
        <Contato />
      </main>
      <Rodape nav={nav} ano={hoje.slice(0, 4)} />
      <CtaMovel inicio="inicio" padrao={ctaPadrao} regras={ctaRegras} />
    </div>
    </MotionConfig>
  );
}
