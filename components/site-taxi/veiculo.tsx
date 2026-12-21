"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { A_BORDO, FOTOS, type Foto } from "./config";
import { Abertura, EASE, ESCURO, WRAP } from "./primitivos";

/**
 * 01 · Nossa frota. Visualizador 2.5D feito só com fotografias reais da frota atual: vistas que se
 * trocam por arraste, modo exterior e interior, profundidade com a rolagem, zoom controlado e pontos de
 * interesse. Não há modelo 3D nem sequência 360° do carro, então nada aqui é apresentado como
 * reconstrução tridimensional e nenhum ângulo é fabricado.
 */

type Ponto = { id: string; x: number; y: number; titulo: string; texto: string; foto: Foto };
type Modo = "exterior" | "interior";
type Vista = { id: string; modo: Modo; rotulo: string; foto: Foto; pontos?: boolean };

const PONTOS: Ponto[] = [
  { id: "acesso", x: 74, y: 86, titulo: "Acesso adaptado", texto: "A cadeira de rodas entra pela traseira, por uma rampa apoiada no chão. Fora de uso, a rampa fica recolhida.", foto: FOTOS.acesso },
  { id: "espaco", x: 61, y: 49, titulo: "Espaço interno", texto: "O passageiro viaja dentro do veículo sentado na própria cadeira de rodas.", foto: FOTOS.assoalho },
  { id: "embarque", x: 52, y: 70, titulo: "Embarque assistido", texto: "Embarque e desembarque com a cadeira de rodas são conduzidos pelos motoristas da empresa.", foto: FOTOS.embarque },
  { id: "acompanhantes", x: 27, y: 40, titulo: "Acompanhantes", texto: "Segundo a empresa, há dois lugares para acompanhantes: um ao lado do cadeirante e outro ao lado do motorista. Confirme no agendamento.", foto: A_BORDO.casal },
];

const VISTAS: Vista[] = [
  { id: "traseira", modo: "exterior", rotulo: "Traseira aberta", foto: FOTOS.rampa, pontos: true },
  { id: "frente", modo: "exterior", rotulo: "Frente", foto: FOTOS.frente },
  { id: "recolhida", modo: "exterior", rotulo: "Rampa recolhida", foto: FOTOS.recolhida },
  { id: "acesso", modo: "interior", rotulo: "Entrada", foto: FOTOS.acesso },
  { id: "assoalho", modo: "interior", rotulo: "Espaço da cadeira", foto: FOTOS.assoalho },
];

const ZOOMS = [1, 1.5, 2];

export function Veiculo() {
  const reduz = useReducedMotion();
  const [vista, setVista] = useState(0);
  const [dir, setDir] = useState(1);
  const [ponto, setPonto] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0);
  const [origem, setOrigem] = useState("50% 50%");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const arraste = useRef<{ x: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const escala = useTransform(p, [0, 1], [0.84, 1]);
  const recorte = useTransform(p, [0, 1], ["inset(16% 12% 16% 12%)", "inset(0% 0% 0% 0%)"]);
  const fundoX = useTransform(p, [0, 1], ["20%", "-8%"]);

  const v = VISTAS[vista];
  const modo = v.modo;
  const doModo = VISTAS.map((x, i) => ({ ...x, i })).filter((x) => x.modo === modo);
  const ativo = PONTOS.find((q) => q.id === ponto) ?? null;

  const ir = (alvo: number) => {
    setDir(alvo >= vista ? 1 : -1);
    setVista(alvo);
    setPonto(null);
    setZoom(0);
  };
  /** Arraste e setas giram dentro do modo atual. */
  const girar = (d: number) => {
    const pos = doModo.findIndex((x) => x.i === vista);
    const prox = doModo[(pos + d + doModo.length) % doModo.length];
    setDir(d);
    setVista(prox.i);
    setPonto(null);
    setZoom(0);
  };
  const trocarModo = (m: Modo) => m !== modo && ir(VISTAS.findIndex((x) => x.modo === m));
  const abrirPonto = (id: string) => {
    if (!v.pontos) ir(0);
    setPonto(id);
  };

  const baixo = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    arraste.current = { x: e.clientX };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    if (zoom > 0) setOrigem(`${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%`);
    else if (!reduz && e.pointerType === "mouse") setTilt({ x: (0.5 - py) * 5, y: (px - 0.5) * 7 });
  };
  const cima = (e: PointerEvent<HTMLDivElement>) => {
    const a = arraste.current;
    arraste.current = null;
    if (!a || zoom > 0) return;
    const d = e.clientX - a.x;
    if (Math.abs(d) > 40) girar(d < 0 ? 1 : -1);
  };
  const teclas = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") girar(1);
    else if (e.key === "ArrowLeft") girar(-1);
    else return;
    e.preventDefault();
  };

  const botaoModo = (m: Modo, rotulo: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={modo === m}
      onClick={() => trocarModo(m)}
      className={`tx-foco relative min-h-11 px-5 text-[14px] font-semibold transition-colors ${modo === m ? "text-[var(--preto)]" : "text-[var(--papel)] hover:text-[var(--sol)]"}`}
    >
      {modo === m && <motion.span layoutId="modo-veiculo" aria-hidden="true" className="absolute inset-0 bg-[var(--sol)]" transition={{ duration: 0.45, ease: EASE }} />}
      <span className="relative">{rotulo}</span>
    </button>
  );

  return (
    <section id="veiculo" aria-labelledby="veiculo-t" className={`${ESCURO} relative z-[1] overflow-hidden`}>
      <div className={WRAP}>
        <Abertura n="01" rotulo="Nossa frota" id="veiculo-t" linhas={["Conheça o cuidado", "por dentro."]} texto="Veículos adaptados para oferecer conforto, acessibilidade e segurança em cada trajeto." />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div role="tablist" aria-label="Modo de visualização" className="flex border border-[var(--papel)]/30">
                {botaoModo("exterior", "Exterior")}
                {botaoModo("interior", "Interior")}
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => girar(-1)} aria-label="Vista anterior" className="tx-foco grid size-11 place-items-center border border-[var(--papel)]/30 text-[18px] hover:border-[var(--papel)]">
                  ←
                </button>
                <button type="button" onClick={() => girar(1)} aria-label="Próxima vista" className="tx-foco grid size-11 place-items-center border border-[var(--papel)]/30 text-[18px] hover:border-[var(--papel)]">
                  →
                </button>
              </div>
            </div>

            <div ref={ref} className="relative">
              <motion.span aria-hidden="true" style={reduz ? undefined : { x: fundoX }} className="tx-display pointer-events-none absolute -top-[0.5em] left-0 z-0 whitespace-nowrap text-[clamp(5rem,16vw,15rem)] !leading-none text-[var(--papel)]/[0.06]">
                {modo === "exterior" ? "Exterior" : "Interior"}
              </motion.span>
              <motion.div style={reduz ? undefined : { scale: escala, clipPath: recorte }} className="relative mx-auto w-full max-w-[min(100%,80svh)] [perspective:1400px]">
                <div
                  role="group"
                  aria-roledescription="visualizador do veículo"
                  aria-label={`${modo === "exterior" ? "Exterior" : "Interior"}: ${v.rotulo}. Use as setas do teclado ou arraste para trocar de vista.`}
                  tabIndex={0}
                  onKeyDown={teclas}
                  onPointerDown={baixo}
                  onPointerMove={move}
                  onPointerUp={cima}
                  onPointerLeave={() => {
                    arraste.current = null;
                    setTilt({ x: 0, y: 0 });
                  }}
                  className={`tx-palco-3d relative aspect-square touch-pan-y select-none overflow-hidden bg-[var(--grafite)] ${zoom > 0 ? "cursor-zoom-out" : "cursor-grab active:cursor-grabbing"}`}
                  style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
                >
                  <AnimatePresence initial={false} custom={dir}>
                    <motion.div
                      key={v.id}
                      initial={{ opacity: 0, x: `${dir * 6}%`, scale: 1.04 }}
                      animate={{ opacity: 1, x: "0%", scale: 1 }}
                      exit={{ opacity: 0, x: `${dir * -6}%`, scale: 0.98 }}
                      transition={{ duration: 0.7, ease: EASE }}
                      className="absolute inset-0"
                    >
                      <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `scale(${ZOOMS[zoom]})`, transformOrigin: origem }}>
                        <Image src={v.foto.src} alt={v.foto.alt} fill draggable={false} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_55%,rgba(17,20,19,0.55))]" />

                  {zoom === 0 &&
                    v.pontos &&
                    PONTOS.map((q, i) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setPonto(ponto === q.id ? null : q.id)}
                        aria-pressed={ponto === q.id}
                        aria-label={`Ponto ${String(i + 1).padStart(2, "0")}: ${q.titulo}`}
                        className={`tx-ponto tx-foco absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[13px] font-bold ${ponto === q.id ? "bg-[var(--papel)] text-[var(--preto)]" : "bg-[var(--sol)] text-[var(--preto)]"}`}
                        style={{ left: `${q.x}%`, top: `${q.y}%` }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </button>
                    ))}

                  <div className="absolute bottom-3 right-3 flex gap-1.5">
                    <button type="button" onClick={() => setZoom((z) => Math.max(0, z - 1))} disabled={zoom === 0} aria-label="Diminuir zoom" className="tx-foco grid size-11 place-items-center bg-[var(--preto)]/80 text-[20px] text-[var(--papel)] backdrop-blur disabled:opacity-40">
                      −
                    </button>
                    <button type="button" onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))} disabled={zoom === ZOOMS.length - 1} aria-label="Aumentar zoom" className="tx-foco grid size-11 place-items-center bg-[var(--preto)]/80 text-[20px] text-[var(--papel)] backdrop-blur disabled:opacity-40">
                      +
                    </button>
                  </div>
                  <p aria-hidden="true" className="tx-rotulo pointer-events-none absolute left-3 top-3 bg-[var(--preto)]/70 px-2.5 py-1.5 text-[var(--papel)] backdrop-blur">
                    {zoom > 0 ? `Zoom ${ZOOMS[zoom]}× · mova para explorar` : `${v.rotulo} · arraste ← →`}
                  </p>
                </div>
              </motion.div>
            </div>

            <div aria-hidden="true" className="mx-auto mt-4 flex max-w-[min(100%,80svh)] gap-1.5">
              {doModo.map((x) => (
                <span key={x.id} className={`h-[3px] flex-1 transition-colors duration-500 ${x.i === vista ? "bg-[var(--sol)]" : "bg-[var(--papel)]/20"}`} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24" aria-live="polite">
              <ul className="grid border-t border-[var(--papel)]/20">
                {PONTOS.map((q, i) => (
                  <li key={q.id} className="border-b border-[var(--papel)]/20">
                    <button type="button" onClick={() => abrirPonto(q.id)} aria-pressed={ponto === q.id} className="tx-foco group flex min-h-14 w-full items-center justify-between gap-4 text-left text-[17px] font-semibold">
                      <span className={ponto === q.id ? "text-[var(--sol)]" : ""}>
                        <span className="tx-rotulo mr-3 text-[var(--sol)]">{String(i + 1).padStart(2, "0")}</span>
                        {q.titulo}
                      </span>
                      <span aria-hidden="true" className={`tx-seta ${ponto === q.id ? "rotate-90" : "group-hover:translate-x-1"}`}>
                        →
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {ponto === q.id && ativo && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
                          <p className="pb-4 text-[16px] leading-relaxed text-[var(--papel)]/85">{ativo.texto}</p>
                          <div className="relative mb-5 aspect-[4/3] overflow-hidden bg-[var(--grafite)]">
                            <Image src={ativo.foto.src} alt={ativo.foto.alt} fill sizes="(min-width: 1024px) 28vw, 100vw" className="object-cover" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[14px] leading-relaxed text-[var(--cinza)]">Fotografias reais da frota atual, não uma reconstrução 3D.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
