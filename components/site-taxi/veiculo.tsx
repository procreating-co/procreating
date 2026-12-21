"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { FOTOS, type Foto } from "./config";
import { Capitulo, EASE, ESCURO, H2, Linhas, Reveal, WRAP } from "./primitivos";

/**
 * 06 · O veículo. Visualização 2.5D feita só com fotografias reais da frota: vistas que se trocam por
 * arraste, profundidade com a rolagem, zoom controlado e pontos de interesse. Não há modelo 3D nem
 * sequência 360° do carro, então nada aqui é apresentado como reconstrução tridimensional.
 */

type Ponto = { id: string; x: number; y: number; titulo: string; texto: string; foto: Foto };
type Vista = { id: string; rotulo: string; foto: Foto; pontos?: Ponto[] };

const PONTOS: Ponto[] = [
  { id: "rampa", x: 74, y: 86, titulo: "Rampa de acesso", texto: "A cadeira de rodas entra pela traseira, por uma rampa apoiada no chão. Embarque e desembarque são feitos pelos motoristas.", foto: FOTOS.acesso },
  { id: "espaco", x: 61, y: 49, titulo: "Espaço da cadeira", texto: "O passageiro viaja dentro do veículo sentado na própria cadeira de rodas.", foto: FOTOS.assoalho },
  { id: "acompanhantes", x: 27, y: 40, titulo: "Acompanhantes", texto: "Segundo a empresa, há dois lugares para acompanhantes: um ao lado do cadeirante e outro ao lado do motorista. Confirme no agendamento.", foto: FOTOS.frente },
  { id: "recolhida", x: 52, y: 70, titulo: "Rampa recolhida", texto: "Fora de uso, a rampa fica recolhida na traseira do carro.", foto: FOTOS.recolhida },
];

const VISTAS: Vista[] = [
  { id: "traseira", rotulo: "Traseira aberta", foto: FOTOS.rampa, pontos: PONTOS },
  { id: "frente", rotulo: "Frente", foto: FOTOS.frente },
  { id: "acesso", rotulo: "Rampa", foto: FOTOS.acesso },
  { id: "assoalho", rotulo: "Assoalho", foto: FOTOS.assoalho },
];

const ZOOMS = [1, 1.5, 2];

function Palco() {
  const reduz = useReducedMotion();
  const [vista, setVista] = useState(0);
  const [dir, setDir] = useState(1);
  const [ponto, setPonto] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0);
  const [origem, setOrigem] = useState("50% 50%");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const arraste = useRef<{ x: number; id: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const escala = useTransform(p, [0, 1], [0.86, 1]);
  const recorte = useTransform(p, [0, 1], ["inset(14% 10% 14% 10%)", "inset(0% 0% 0% 0%)"]);
  const fundoX = useTransform(p, [0, 1], ["18%", "-6%"]);

  const v = VISTAS[vista];
  const ativo = v.pontos?.find((q) => q.id === ponto) ?? null;

  const ir = (n: number) => {
    const alvo = (n + VISTAS.length) % VISTAS.length;
    setDir(alvo > vista || (vista === VISTAS.length - 1 && alvo === 0) ? 1 : -1);
    setVista(alvo);
    setPonto(null);
    setZoom(0);
  };

  const baixo = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    arraste.current = { x: e.clientX, id: e.pointerId };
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
    if (Math.abs(d) > 40) ir(vista + (d < 0 ? 1 : -1));
  };
  const teclas = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") ir(vista + 1);
    else if (e.key === "ArrowLeft") ir(vista - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <div ref={ref} className="relative">
          <motion.span aria-hidden="true" style={reduz ? undefined : { x: fundoX }} className="tx-display pointer-events-none absolute -top-[0.35em] left-0 whitespace-nowrap text-[clamp(5rem,16vw,15rem)] !leading-none text-[var(--papel)]/[0.06]">
            Acesso
          </motion.span>
          <motion.div style={reduz ? undefined : { scale: escala, clipPath: recorte }} className="relative [perspective:1400px]">
            <div
              role="group"
              aria-roledescription="visualizador do veículo"
              aria-label={`Vista: ${v.rotulo}. Use as setas do teclado ou arraste para trocar de vista.`}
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
                  custom={dir}
                  initial={{ opacity: 0, x: `${dir * 6}%`, scale: 1.04 }}
                  animate={{ opacity: 1, x: "0%", scale: 1 }}
                  exit={{ opacity: 0, x: `${dir * -6}%`, scale: 0.98 }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className="absolute inset-0"
                >
                  <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `scale(${ZOOMS[zoom]})`, transformOrigin: origem }}>
                    <Image src={v.foto.src} alt={v.foto.alt} fill draggable={false} sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" />
                  </div>
                </motion.div>
              </AnimatePresence>
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_55%,rgba(17,20,19,0.55))]" />

              {zoom === 0 &&
                v.pontos?.map((q, i) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setPonto(ponto === q.id ? null : q.id)}
                    aria-pressed={ponto === q.id}
                    aria-label={`Ponto ${i + 1}: ${q.titulo}`}
                    className={`tx-ponto tx-foco absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[13px] font-bold ${ponto === q.id ? "bg-[var(--papel)] text-[var(--preto)]" : "bg-[var(--sol)] text-[var(--preto)]"}`}
                    style={{ left: `${q.x}%`, top: `${q.y}%` }}
                  >
                    {i + 1}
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
                {zoom > 0 ? `Zoom ${ZOOMS[zoom]}× · mova para explorar` : "← Arraste para girar a vista →"}
              </p>
            </div>
          </motion.div>
        </div>

        <div role="tablist" aria-label="Vistas do veículo" className="mt-4 flex flex-wrap gap-2">
          {VISTAS.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={vista === i}
              onClick={() => ir(i)}
              className={`tx-foco min-h-11 border px-4 text-[14px] font-semibold transition-colors ${vista === i ? "border-[var(--sol)] bg-[var(--sol)] text-[var(--preto)]" : "border-[var(--papel)]/30 text-[var(--papel)] hover:border-[var(--papel)]"}`}
            >
              <span className="tx-rotulo mr-2 opacity-70">{String(i + 1).padStart(2, "0")}</span>
              {x.rotulo}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-24" aria-live="polite">
          <AnimatePresence mode="wait">
            {ativo ? (
              <motion.div key={ativo.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                <p className="tx-rotulo text-[var(--sol)]">Ponto {PONTOS.findIndex((q) => q.id === ativo.id) + 1} de {PONTOS.length}</p>
                <h3 className="tx-display mt-4 text-[clamp(2rem,3.6vw,3.2rem)]">{ativo.titulo}</h3>
                <p className="mt-4 max-w-[44ch] text-[18px] leading-relaxed text-[var(--papel)]/90">{ativo.texto}</p>
                <div className="relative mt-6 aspect-[4/3] overflow-hidden bg-[var(--grafite)]">
                  <Image src={ativo.foto.src} alt={ativo.foto.alt} fill sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover" />
                </div>
              </motion.div>
            ) : (
              <motion.div key="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                <p className="tx-rotulo text-[var(--sol)]">{v.pontos ? "Toque nos pontos numerados" : `Vista: ${v.rotulo}`}</p>
                <h3 className="tx-display mt-4 text-[clamp(2rem,3.6vw,3.2rem)]">{v.pontos ? "Embarque pela traseira." : "A frota, de perto."}</h3>
                <p className="mt-4 max-w-[44ch] text-[18px] leading-relaxed text-[var(--papel)]/90">
                  {v.pontos
                    ? "O passageiro entra no carro sentado na própria cadeira de rodas, pela rampa traseira. Conheça cada parte do acesso."
                    : "Fotos reais dos veículos da empresa. Volte à vista Traseira aberta para conhecer o acesso ponto a ponto."}
                </p>
                <ul className="mt-8 grid gap-0 border-t border-[var(--papel)]/20">
                  {PONTOS.map((q, i) => (
                    <li key={q.id} className="border-b border-[var(--papel)]/20">
                      <button
                        type="button"
                        onClick={() => {
                          if (!v.pontos) ir(0);
                          setPonto(q.id);
                        }}
                        className="tx-foco group flex min-h-14 w-full items-center justify-between gap-4 text-left text-[17px] font-semibold"
                      >
                        <span>
                          <span className="tx-rotulo mr-3 text-[var(--sol)]">{String(i + 1).padStart(2, "0")}</span>
                          {q.titulo}
                        </span>
                        <span aria-hidden="true" className="tx-seta group-hover:translate-x-1">
                          →
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const GALERIA: { foto: Foto; legenda: string }[] = [
  { foto: FOTOS.frente, legenda: "Vista externa" },
  { foto: FOTOS.lateral, legenda: "Lateral" },
  { foto: FOTOS.rampa, legenda: "Traseira com rampa" },
  { foto: FOTOS.acesso, legenda: "Sistema de acesso" },
  { foto: FOTOS.assoalho, legenda: "Espaço da cadeira" },
  { foto: FOTOS.embarque, legenda: "Embarque" },
  { foto: FOTOS.recolhida, legenda: "Rampa recolhida" },
];

/** Acordeão de fotos: a escolhida se abre, as outras ficam à vista. Linha no desktop, coluna no celular. */
function Galeria() {
  const [ativo, setAtivo] = useState(0);
  return (
    <div className="mt-20 lg:mt-28">
      <Reveal>
        <h3 className="tx-rotulo text-[var(--sol)]">Galeria da frota</h3>
      </Reveal>
      <ul className="tx-acordeao mt-6 flex h-[44rem] flex-col gap-2 sm:h-[40rem] lg:h-[34rem] lg:flex-row" aria-label="Fotos do veículo">
        {GALERIA.map((g, i) => (
          <li key={g.foto.src} data-ativo={ativo === i} className="relative min-h-0 min-w-0 overflow-hidden bg-[var(--grafite)]">
            <button
              type="button"
              aria-expanded={ativo === i}
              aria-label={`${g.legenda}: ${g.foto.alt}`}
              onClick={() => setAtivo(i)}
              onMouseEnter={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              className="tx-foco absolute inset-0 block h-full w-full text-left"
            >
              <Image src={g.foto.src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="tx-acordeao-foto object-cover" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--preto)]/85 via-transparent to-transparent" />
              <span className="tx-acordeao-num tx-rotulo absolute left-3 top-3 text-[var(--papel)]">{String(i + 1).padStart(2, "0")}</span>
              <span className="tx-acordeao-legenda absolute bottom-4 left-4 right-4 text-[18px] font-semibold text-[var(--papel)]">{g.legenda}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Veiculo() {
  return (
    <section id="veiculo" aria-labelledby="veiculo-t" className={`${ESCURO} overflow-hidden`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n="05">O veículo</Capitulo>
        </Reveal>
        <Linhas id="veiculo-t" className={`${H2} mt-8`} linhas={["Conheça o espaço", "da sua próxima viagem."]} />
        <Palco />
        <Galeria />
        <dl className="mt-16 grid gap-0 border-t border-[var(--papel)]/20 lg:mt-24">
          {[
            ["Acesso", "Pela traseira, com rampa. O passageiro embarca sentado na própria cadeira de rodas."],
            ["Embarque e desembarque", "Feitos pelos motoristas da empresa, com a cadeira de rodas do passageiro."],
            ["Acompanhantes", "Até dois, segundo a empresa: um ao lado do cadeirante e outro ao lado do motorista. Confirme no agendamento."],
            ["Cadeira de rodas", "Para quem não tem a sua, a empresa pode disponibilizar uma, sujeito a confirmação no agendamento."],
            ["Estrutura", "Veículos adaptados para o transporte acessível, dentro das normas vigentes e vistoriados periodicamente, segundo a empresa."],
          ].map(([k, val]) => (
            <Reveal key={k} className="grid gap-2 border-b border-[var(--papel)]/20 py-6 md:grid-cols-12 md:gap-8">
              <dt className="tx-rotulo text-[var(--sol)] md:col-span-4 md:pt-1.5">{k}</dt>
              <dd className="text-[19px] leading-relaxed md:col-span-8">{val}</dd>
            </Reveal>
          ))}
        </dl>
        <Reveal className="mt-10">
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-[var(--cinza)]">
            Visualização feita com fotografias reais da frota, não uma reconstrução 3D. Tem alguma necessidade específica? Pergunte antes de agendar.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
