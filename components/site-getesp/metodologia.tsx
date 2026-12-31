"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ETAPAS, MIDIAS } from "./dados";
import { useReduzido } from "./movimento";
import { Linhas, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * 03 · Metodologia. Uma mensagem, um texto curto e uma imagem grande. As etapas (aprendizado, treinamento,
 * simulação) entram na própria frase, sem blocos numerados. A imagem abre por máscara e a câmera
 * aproxima devagar com a rolagem.
 */
export function Metodologia() {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReduzido();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const escala = useTransform(p, [0, 1], [1.12, 1]);
  const y = useTransform(p, [0, 1], ["-4%", "4%"]);
  const foto = MIDIAS.hero ?? MIDIAS.galeria.find((g) => g.tipo === "imagem") ?? null;
  const etapas = ETAPAS.map((e) => e.nome.toLowerCase());

  return (
    <section id="metodologia" aria-labelledby="metodo-t" className={`bg-[var(--azul-3)] text-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={`${WRAP} grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-8`}>
        <Linhas id="metodo-t" className="ge-t ge-h2 !text-[clamp(2.4rem,1.2rem+4.4vw,5.6rem)] !leading-[0.92] lg:col-span-8" linhas={["Não basta conhecer.", "É preciso praticar."]} />
        <Revela atraso={0.2} className="lg:col-span-4">
          <p className="ge-corpo max-w-[38ch] text-white/70">
            Cada curso passa por {etapas.slice(0, -1).join(", ")} e {etapas[etapas.length - 1]}, com materiais, equipamentos e professores com experiência assistencial.
          </p>
        </Revela>
      </div>

      {foto && (
        <figure ref={ref} className={`${WRAP} mt-16 lg:mt-24`}>
          <div className="ge-foto relative aspect-[4/3] overflow-hidden bg-[var(--azul-2)] sm:aspect-[16/9] lg:aspect-[21/9]">
            <div className="ge-foto-interno absolute inset-0">
              <motion.div style={reduzir ? undefined : { scale: escala, y }} className="absolute -inset-y-[6%] inset-x-0">
                <Midia midia={foto} sizes="(min-width: 1360px) 1360px, 100vw" className="object-cover object-[50%_45%]" />
              </motion.div>
            </div>
          </div>
          {foto.legenda && <figcaption className="mt-4 text-[13px] text-white/50">{foto.legenda}</figcaption>}
        </figure>
      )}
    </section>
  );
}
