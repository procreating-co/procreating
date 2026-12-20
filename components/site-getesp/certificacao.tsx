"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { CERTIFICACAO, CURSOS, MIDIAS, type Midia as TMidia } from "./dados";
import { linkWhatsapp } from "./cronograma";
import { Acao, Linhas, Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/** O que o aluno deve consultar sobre a certificação de cada curso (sem afirmar valores não documentados). */
const ITENS = ["Tipo de certificado", "Instituição emissora", "Carga horária", "Critérios de emissão e avaliações, quando previstas"];

/** Documento REAL em perspectiva: inclina-se no espaço e assenta conforme a rolagem. */
function Documento() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotX = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const rotY = useTransform(scrollYProgress, [0, 1], [-18, -4]);
  const escala = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const doc = CERTIFICACAO.documento!;
  return (
    <div ref={ref} className="[perspective:1600px]">
      <motion.figure style={{ rotateX: rotX, rotateY: rotY, scale: escala }} className="relative aspect-[1.414/1] origin-bottom overflow-hidden rounded-[2px] bg-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">
        <Image src={doc.src} alt={doc.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
        {doc.legenda && <figcaption className="sr-only">{doc.legenda}</figcaption>}
      </motion.figure>
    </div>
  );
}

/**
 * Fotografia real de turma certificada: revelada por máscara, assenta em perspectiva leve e
 * desliza em parallax dentro da moldura. Um bloco vermelho deslocado dá profundidade.
 */
function Fotografia({ foto }: { foto: TMidia }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const rotX = useTransform(scrollYProgress, [0, 0.45], [9, 0]);
  const fundo = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  return (
    <div ref={ref} className="[perspective:1800px]">
      <motion.figure style={{ rotateX: rotX }} className="relative origin-bottom">
        <div className="relative">
          <motion.div aria-hidden="true" style={{ y: fundo }} className="absolute -bottom-5 -right-3 h-[70%] w-[62%] bg-[var(--vermelho)] sm:-bottom-8 sm:-right-8" />
          <div className="ge-foto relative aspect-[10/7] overflow-hidden rounded-[2px] bg-[var(--azul-2)] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)]">
            <div className="ge-foto-interno absolute inset-0">
              <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[8%]">
                <Midia midia={foto} sizes="(min-width: 1024px) 58vw, 100vw" />
              </motion.div>
            </div>
          </div>
        </div>
        <figcaption className="mt-10 flex items-center gap-3 text-[13px] text-white/60">
          <span aria-hidden="true" className="h-px w-8 bg-[var(--ouro)]" />
          Registro real de uma turma GETESP com seus certificados.
        </figcaption>
      </motion.figure>
    </div>
  );
}

/**
 * 05 · Certificação. Com a reprodução real e autorizada de um certificado, o documento aparece em perspectiva.
 * Sem ela, nenhum certificado é desenhado: a composição mostra o que é informado por curso.
 * Condições por curso só aparecem quando documentadas em `CERTIFICACAO.porCurso` (nunca generalizadas).
 */
export function Certificacao() {
  const porCurso = CURSOS.filter((c) => CERTIFICACAO.porCurso[c.id]);
  const foto = MIDIAS.certificados;
  const consulta = linkWhatsapp("Olá! Gostaria de informações sobre a certificação dos cursos da GETESP.");
  return (
    <section id="certificacao" aria-labelledby="cert-t" className={`relative overflow-hidden bg-[var(--azul-3)] text-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-x-8`}>
        <div className={foto ? "lg:col-span-4 lg:self-center" : "lg:col-span-5"}>
          <Marcador />
          <Linhas id="cert-t" className="ge-t ge-h2" linhas={["Capacitação", "com certificado."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-7 max-w-[44ch] text-white/75">
              A GETESP oferece certificados nas capacitações que preveem emissão, conforme os critérios e a carga horária de cada curso.
            </p>
            {consulta && (
              <Acao href={consulta} tipo="contorno" className="mt-10" evento={["getesp_whatsapp", { local: "certificacao" }]}>
                Consultar condições por curso
              </Acao>
            )}
          </Revela>
        </div>

        {foto && (
          <div className="lg:col-span-7 lg:col-start-6">
            <Fotografia foto={foto} />
          </div>
        )}

        <div className={foto ? "lg:col-span-12 lg:mt-10" : "lg:col-span-6 lg:col-start-7"}>
          {CERTIFICACAO.documento ? (
            <Documento />
          ) : (
            <Revela atraso={0.1}>
              <p className="ge-rotulo text-white/55">O que consultar em cada curso</p>
              <ol className={`mt-6 border-t border-white/12 ${foto ? "sm:grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4" : ""}`}>
                {ITENS.map((item, i) => (
                  <li key={item} className={`flex items-baseline gap-6 border-b border-white/12 py-6 ${foto ? "lg:flex-col lg:gap-4 lg:border-b-0 lg:py-8" : ""}`}>
                    <span className="ge-num w-8 shrink-0 text-[14px] font-semibold text-[var(--ouro)]">{String(i + 1).padStart(2, "0")}</span>
                    <span className={`ge-t !font-semibold !tracking-[-0.015em] ${foto ? "text-[clamp(1.15rem,1rem+0.5vw,1.4rem)] !leading-[1.2]" : "text-[clamp(1.25rem,1rem+0.8vw,1.75rem)]"}`}>{item}</span>
                  </li>
                ))}
              </ol>
            </Revela>
          )}
        </div>

        {porCurso.length > 0 && (
          <div className="overflow-x-auto lg:col-span-12">
            <table className="mt-6 w-full min-w-[640px] text-left text-[15px]">
              <caption className="sr-only">Condições de certificação por curso</caption>
              <thead className="ge-rotulo text-white/55">
                <tr>
                  <th className="py-3 pr-6 font-semibold">Curso</th>
                  <th className="py-3 pr-6 font-semibold">Certificado</th>
                  <th className="py-3 pr-6 font-semibold">Emissor</th>
                  <th className="py-3 pr-6 font-semibold">Carga horária</th>
                  <th className="py-3 font-semibold">Critérios</th>
                </tr>
              </thead>
              <tbody>
                {porCurso.map((c) => {
                  const d = CERTIFICACAO.porCurso[c.id];
                  return (
                    <tr key={c.id} className="border-t border-white/12 align-top">
                      <th scope="row" className="py-4 pr-6 font-semibold">{c.titulo}</th>
                      <td className="py-4 pr-6 text-white/80">{d.tipo}</td>
                      <td className="py-4 pr-6 text-white/80">{d.emissor}</td>
                      <td className="py-4 pr-6 text-white/80">{d.cargaHoraria ?? "—"}</td>
                      <td className="py-4 text-white/80">{[d.criterios, d.avaliacao].filter(Boolean).join(" ") || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
