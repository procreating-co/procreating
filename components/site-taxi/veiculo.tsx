"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { A_BORDO, FOTOS, type Foto } from "./config";
import { Lightbox, type ItemLightbox } from "./galeria";
import { Abertura, EASE, ESCURO, WRAP } from "./primitivos";
import type { Ancora, Cena } from "./cena-3d";

/**
 * 01 · Nossa frota. Experiência 3D interativa com os modelos GLB do pacote do cliente
 * (public/taxi-3d). Os modelos são uma aproximação procedural feita a partir das fotos, por isso a
 * página avisa isso com discrição e mantém as fotografias reais sempre a um toque de distância.
 *
 * - O three.js só é baixado quando o bloco se aproxima da tela (import dinâmico).
 * - Enquanto carrega, ou se o WebGL falhar, aparece uma foto real do veículo.
 * - Arraste horizontal gira; a rolagem vertical da página continua livre no celular.
 */

type Estado = "foto" | "carregando" | "pronto" | "erro";
type Ponto = Ancora & { titulo: string; texto: string; foto?: Foto };

const PONTOS: Ponto[] = [
  {
    id: "acesso",
    titulo: "Acesso adaptado",
    texto: "Rampa traseira que permite o acesso ao espaço destinado à cadeira de rodas.",
    foto: FOTOS.acesso,
    fechado: [-2.33, 0.78, 0],
    aberto: [-3.05, 0.32, 0],
    normal: [-1, 0.4, 0],
  },
  {
    id: "espaco",
    titulo: "Espaço para cadeirantes",
    texto: "Área interna adaptada para o transporte de passageiros em cadeira de rodas.",
    foto: FOTOS.assoalho,
    fechado: [-1.75, 1.42, 1.1],
    aberto: [-1.55, 0.95, 0],
    normal: [-0.6, 0.2, 1],
  },
  {
    id: "embarque",
    titulo: "Embarque assistido",
    texto: "Atendimento com auxílio durante os procedimentos de embarque e desembarque, conforme as condições de segurança.",
    foto: FOTOS.rampa,
    fechado: [-2.4, 0.62, 0.86],
    aberto: [-2.45, 0.6, 0.92],
    normal: [-1, 0.3, 0.7],
  },
  {
    id: "interior",
    titulo: "Conheça o interior",
    texto: "Veja em fotografias reais a entrada pela traseira e o espaço por onde a cadeira de rodas acessa o veículo.",
    fechado: [-0.15, 1.45, 1.1],
    aberto: [-0.15, 1.45, 1.1],
    normal: [0, 0.2, 1],
  },
];

const REAIS: ItemLightbox[] = [
  { foto: FOTOS.frente, legenda: "Frota atual · frente" },
  { foto: FOTOS.lateral, legenda: "Frota atual · lateral" },
  { foto: FOTOS.traseira, legenda: "Frota atual · traseira fechada" },
  { foto: FOTOS.rampa, legenda: "Frota atual · traseira aberta" },
  { foto: FOTOS.acesso, legenda: "Frota atual · rampa estendida" },
  { foto: FOTOS.assoalho, legenda: "Frota atual · rampa e assoalho" },
  { foto: FOTOS.recolhida, legenda: "Frota atual · rampa recolhida" },
  { foto: FOTOS.frota, legenda: "Frota atual" },
];

const INTERIOR: ItemLightbox[] = [
  { foto: FOTOS.acesso, legenda: "Interior · entrada pela traseira" },
  { foto: FOTOS.assoalho, legenda: "Interior · rampa e assoalho" },
  { foto: A_BORDO.cabine, legenda: "Interior · a bordo" },
];

const n2 = (i: number) => String(i + 1).padStart(2, "0");

export function Veiculo() {
  const reduz = useReducedMotion() ?? false;
  const [estado, setEstado] = useState<Estado>("foto");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState<string | null>(null);
  const [mexeu, setMexeu] = useState(false);
  const [galeria, setGaleria] = useState<{ itens: ItemLightbox[]; i: number } | null>(null);
  const [montado, setMontado] = useState(false);
  const palco = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena | null>(null);
  const pontosEl = useRef<Record<string, HTMLDivElement | null>>({});
  const gatilho = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({ target: palco, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const escala = useTransform(p, [0, 1], [0.9, 1]);
  const recorte = useTransform(p, [0, 1], ["inset(10% 8% 10% 8%)", "inset(0% 0% 0% 0%)"]);

  useEffect(() => setMontado(true), []);

  // carrega three.js e os modelos só perto da tela
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setEstado((s) => (s === "foto" ? "carregando" : s));
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (estado !== "carregando" || !host.current) return;
    let cancelado = false;
    import("./cena-3d")
      .then(({ criarCena }) =>
        criarCena({
          host: host.current!,
          ancoras: PONTOS,
          elemento: (id) => pontosEl.current[id] ?? null,
          reduz,
          aoInteragir: () => setMexeu(true),
          aoPerderContexto: () => setEstado("erro"),
        }),
      )
      .then((c) => {
        if (cancelado) return c.destruir();
        cena.current = c;
        setEstado("pronto");
      })
      .catch(() => !cancelado && setEstado("erro"));
    return () => {
      cancelado = true;
    };
  }, [estado, reduz]);

  // destrói a cena ao desmontar ou ao cair para o modo foto
  useEffect(() => {
    if (estado === "erro") {
      cena.current?.destruir();
      cena.current = null;
    }
  }, [estado]);
  useEffect(
    () => () => {
      cena.current?.destruir();
      cena.current = null;
    },
    [],
  );

  const alternar = (abrir: boolean) => {
    setAberto(abrir);
    cena.current?.abrir(abrir);
  };

  const abrirFotos = useCallback((itens: ItemLightbox[], el: HTMLElement | null) => {
    gatilho.current = el;
    setGaleria({ itens, i: 0 });
  }, []);
  const fecharFotos = useCallback(() => {
    setGaleria(null);
    gatilho.current?.focus();
  }, []);
  const irFoto = useCallback((d: number) => setGaleria((g) => g && { ...g, i: (g.i + d + g.itens.length) % g.itens.length }), []);

  const escolher = (id: string, el: HTMLElement | null) => {
    setAtivo((a) => (a === id && id !== "interior" ? null : id));
    if (id === "interior") {
      cena.current?.vista("lateral");
      abrirFotos(INTERIOR, el);
      return;
    }
    if (!aberto) alternar(true);
    else cena.current?.vista("traseira");
  };

  const pronto = estado === "pronto";
  const erro = estado === "erro";
  const botao = "tx-foco inline-flex min-h-11 items-center justify-center gap-2 px-4 text-[14px] font-semibold transition-colors";

  return (
    <section id="veiculo" aria-labelledby="veiculo-t" className={`${ESCURO} relative z-[1] overflow-hidden`}>
      <div className={WRAP}>
        <Abertura n="01" rotulo="Nossa frota" id="veiculo-t" linhas={["Conheça o cuidado", "por dentro."]} texto="Veículos adaptados para oferecer conforto, acessibilidade e segurança em cada trajeto." />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <motion.div ref={palco} style={reduz ? undefined : { scale: escala, clipPath: recorte }} className="relative">
              <div
                role="group"
                aria-roledescription="visualizador 3D"
                aria-label="Modelo 3D ilustrativo do táxi adaptado. Arraste para girar; use os pontos numerados ou a lista ao lado para ver cada detalhe."
                className="relative aspect-square select-none overflow-hidden bg-[radial-gradient(90%_70%_at_50%_42%,#3a3f3d_0%,var(--grafite)_55%,#171a19_100%)] sm:aspect-[4/3] lg:aspect-[16/11]"
              >
                {/* foto real: aparece enquanto carrega e quando o 3D não está disponível */}
                <div className={`absolute inset-0 transition-opacity duration-700 ${pronto ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                  <Image src={FOTOS.lateral.src} alt={FOTOS.lateral.alt} fill priority={false} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--preto)]/80 via-transparent to-[var(--preto)]/30" />
                </div>
                <div ref={host} className={`absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing ${pronto ? "opacity-100" : "opacity-0"}`} />

                {pronto &&
                  PONTOS.map((q, i) => (
                    <div
                      key={q.id}
                      ref={(el) => {
                        pontosEl.current[q.id] = el;
                      }}
                      data-oculto="true"
                      className="tx-ponto-3d absolute left-0 top-0 transition-opacity duration-300 will-change-transform data-[oculto=true]:pointer-events-none data-[oculto=true]:opacity-0"
                    >
                      <button
                        type="button"
                        onClick={(e) => escolher(q.id, e.currentTarget)}
                        aria-pressed={ativo === q.id}
                        aria-label={`Ponto ${n2(i)}: ${q.titulo}`}
                        className={`tx-ponto tx-foco relative grid size-11 place-items-center rounded-full text-[13px] font-bold text-[var(--preto)] ${ativo === q.id ? "bg-[var(--papel)]" : "bg-[var(--sol)]"}`}
                      >
                        {n2(i)}
                      </button>
                    </div>
                  ))}

                <p role="status" className="tx-rotulo pointer-events-none absolute left-3 top-3 bg-[var(--preto)]/70 px-2.5 py-1.5 text-[var(--papel)] backdrop-blur sm:left-4 sm:top-4">
                  {erro ? "Fotografia real" : pronto ? (mexeu ? "Modelo 3D ilustrativo" : "Arraste para girar") : estado === "carregando" ? "Carregando modelo 3D…" : "Fotografia real"}
                </p>

                {erro && (
                  <div className="absolute inset-x-3 bottom-20 bg-[var(--preto)]/85 p-4 text-[15px] leading-snug backdrop-blur sm:inset-x-4 sm:max-w-sm">
                    Não foi possível abrir a visualização 3D neste dispositivo. As fotos reais do veículo continuam disponíveis.
                  </div>
                )}

                <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 sm:inset-x-4 sm:bottom-4">
                  {pronto && (
                    <>
                      <button type="button" onClick={() => alternar(!aberto)} aria-pressed={aberto} className={`${botao} bg-[var(--sol)] text-[var(--preto)] hover:bg-[var(--papel)]`}>
                        {aberto ? "Fechar visualização" : "Ver adaptação"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          cena.current?.resetar();
                          if (aberto) alternar(false);
                          setAtivo(null);
                        }}
                        aria-label="Restaurar a câmera para a posição inicial"
                        title="Restaurar câmera"
                        className={`${botao} w-11 bg-[var(--preto)]/75 px-0 text-[18px] text-[var(--papel)] backdrop-blur hover:text-[var(--sol)]`}
                      >
                        ↺
                      </button>
                    </>
                  )}
                  <button type="button" onClick={(e) => abrirFotos(REAIS, e.currentTarget)} className={`${botao} ml-auto border border-[var(--papel)]/40 bg-[var(--preto)]/60 text-[var(--papel)] backdrop-blur hover:bg-[var(--papel)] hover:text-[var(--preto)]`}>
                    Ver fotos reais
                  </button>
                </div>
              </div>
            </motion.div>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--cinza)]">
              {pronto ? "Arraste para girar · pinça ou ctrl + rolagem para aproximar. " : ""}
              Modelo 3D ilustrativo, aproximado a partir de fotografias: não é uma reconstrução exata do veículo nem indica medidas ou equipamentos. Confira os detalhes nas fotos reais.
            </p>
          </div>

          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24" aria-live="polite">
              <ul className="grid border-t border-[var(--papel)]/20">
                {PONTOS.map((q, i) => (
                  <li key={q.id} className="border-b border-[var(--papel)]/20">
                    <button type="button" onClick={(e) => escolher(q.id, e.currentTarget)} aria-expanded={q.id !== "interior" ? ativo === q.id : undefined} className="tx-foco group flex min-h-14 w-full items-center justify-between gap-4 text-left text-[17px] font-semibold">
                      <span className={ativo === q.id ? "text-[var(--sol)]" : ""}>
                        <span className="tx-rotulo mr-3 text-[var(--sol)]">{n2(i)}</span>
                        {q.titulo}
                      </span>
                      <span aria-hidden="true" className={`tx-seta ${ativo === q.id && q.foto ? "rotate-90" : "group-hover:translate-x-1"}`}>
                        {q.foto ? "→" : "↗"}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {ativo === q.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
                          <p className="pb-4 text-[16px] leading-relaxed text-[var(--papel)]/85">{q.texto}</p>
                          {q.foto ? (
                            <div className="relative mb-5 aspect-[4/3] overflow-hidden bg-[var(--grafite)]">
                              <Image src={q.foto.src} alt={q.foto.alt} fill sizes="(min-width: 1024px) 28vw, 100vw" className="object-cover" />
                            </div>
                          ) : (
                            <button type="button" onClick={(e) => abrirFotos(INTERIOR, e.currentTarget)} className={`${botao} mb-5 border border-[var(--papel)]/40 hover:bg-[var(--papel)] hover:text-[var(--preto)]`}>
                              Ver fotos do interior ↗
                            </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      {/* portal: a seção cria um contexto de empilhamento (z-[1]) que prenderia o lightbox */}
      {montado && createPortal(<AnimatePresence>{galeria && <Lightbox itens={galeria.itens} i={galeria.i} fechar={fecharFotos} ir={irFoto} />}</AnimatePresence>, document.querySelector(".tx") ?? document.body)}
    </section>
  );
}
