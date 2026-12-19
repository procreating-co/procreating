"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { INSTITUICAO, MIDIAS } from "./dados";
import { Capitulo, EASE, Foto, Linhas, PX, Reveal, WRAP } from "./primitivos";

/**
 * 03 · A escola. A seção sobe como uma folha clara sobre o azul (M08); a imagem surge por máscara
 * SVG (M05) com leve profundidade (M03). Só fatos documentados.
 */
export function Escola({ numero }: { numero: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: entrada } = useScroll({ target: ref, offset: ["start end", "start 15%"] });
  const raio = useTransform(entrada, [0, 1], ["56px", "0px"]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const profundidade = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <motion.section
      ref={ref}
      id="escola"
      aria-labelledby="escola-t"
      className={`ge-claro ge-folha relative z-[1] -mt-10 bg-white text-[var(--azul)] ${PX} pb-24 pt-24 lg:pb-36 lg:pt-36`}
      style={{ ["--raio" as string]: raio }}
    >
      <div className={WRAP}>
        <Reveal>
          <Capitulo n={numero} claro>
            Quem somos
          </Capitulo>
        </Reveal>
        <Linhas id="escola-t" className="ge-display mt-8 max-w-[15ch] text-[clamp(2.7rem,8.4vw,8.4rem)]" linhas={["Ensino que vai", "além da sala", "de aula."]} />

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 lg:pt-10">
            <Reveal>
              <p className="text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.4] tracking-[-0.01em]">
                A {INSTITUICAO.sigla} atua na área de ensino e treinamento em saúde e prevenção, oferecendo capacitações voltadas ao desenvolvimento de conhecimentos e habilidades para a prática profissional.
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 text-[17px] leading-relaxed text-[var(--tinta-suave)]">{INSTITUICAO.estrutura}</p>
            </Reveal>

            <dl className="mt-12 grid grid-cols-2 border-t border-[var(--azul)]/15">
              {INSTITUICAO.fatos.map((f, i) => (
                <Reveal key={f.rotulo} delay={0.1 + i * 0.08} className={`pt-6 ${i ? "border-l border-[var(--azul)]/15 pl-6" : "pr-6"}`}>
                  <dt className="ge-rotulo text-[var(--tinta-suave)]">{f.rotulo}</dt>
                  <dd className="ge-display mt-3 text-[clamp(3rem,6vw,5rem)]">{f.valor}</dd>
                  <span aria-hidden="true" className="mt-3 block h-[3px] w-10 bg-[var(--ouro)]" />
                </Reveal>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Mascara>
              <motion.div className="absolute inset-[-8%]" style={{ y: profundidade }}>
                {MIDIAS.escola ? <Foto midia={MIDIAS.escola} sizes="(min-width:1024px) 50vw, 100vw" /> : <PlacaInstitucional />}
              </motion.div>
            </Mascara>
            {MIDIAS.escola?.legenda && <p className="ge-rotulo mt-4 text-[var(--tinta-suave)]">{MIDIAS.escola.legenda}</p>}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

/** M05 · revelação por máscara SVG: um retângulo arredondado que cresce do canto inferior. */
function Mascara({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const dentro = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <div ref={ref} className="relative aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="ge-mascara-escola" clipPathUnits="objectBoundingBox">
            <motion.rect
              rx="0.04"
              initial={{ x: 0.35, y: 0.55, width: 0.3, height: 0.3 }}
              animate={dentro ? { x: 0, y: 0, width: 1, height: 1 } : undefined}
              transition={{ duration: 1.4, ease: EASE }}
            />
          </clipPath>
        </defs>
      </svg>
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: "url(#ge-mascara-escola)" }}>
        {children}
      </div>
    </div>
  );
}

/** Composição de marca para quando ainda não há fotografia da escola. Não simula um registro real. */
function PlacaInstitucional() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[var(--azul)] text-white">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "linear-gradient(rgba(212,223,237,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(212,223,237,.09) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="absolute -right-[18%] top-[8%] aspect-square w-[78%] rounded-full bg-[radial-gradient(circle,#000080_0%,transparent_70%)]" />
      <div className="absolute left-[12%] top-[14%] h-[58%] w-px bg-[var(--ouro)]/60" />
      <span className="ge-display absolute bottom-[10%] left-[10%] text-[clamp(4rem,11vw,10rem)] leading-[0.8] text-white/95">
        {INSTITUICAO.sigla}
      </span>
      <span className="ge-rotulo absolute left-[10%] top-[14%] max-w-[22ch] pl-6 leading-relaxed text-[var(--gelo)]">
        Grupo de Ensino e Treinamento em Saúde e Prevenção
      </span>
      <span className="ge-mono absolute right-[10%] top-[14%] text-sm text-[var(--ouro)]">{INSTITUICAO.fatos[0]?.valor}</span>
    </div>
  );
}
