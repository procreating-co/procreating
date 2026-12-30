"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { CERTIFICACAO, CURSOS } from "./dados";
import { linkWhatsapp } from "./cronograma";
import { Acao, Linhas, Marcador, PX, Revela, WRAP } from "./primitivos";

/** O que o aluno deve consultar sobre a certificação de cada curso (sem afirmar valores não documentados). */
const ITENS = ["Tipo de certificado", "Instituição emissora", "Carga horária", "Critérios de emissão", "Requisitos e avaliações, quando aplicáveis"];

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
 * 05 · Certificação. Com a reprodução real e autorizada de um certificado, o documento aparece em perspectiva.
 * Sem ela, nenhum certificado é desenhado: a composição mostra o que é informado por curso.
 * Condições por curso só aparecem quando documentadas em `CERTIFICACAO.porCurso` (nunca generalizadas).
 */
export function Certificacao() {
  const porCurso = CURSOS.filter((c) => CERTIFICACAO.porCurso[c.id]);
  const entregas = CERTIFICACAO.entregas.map((e) => ({ ...e, curso: CURSOS.find((c) => c.id === e.cursoId && c.publicado) })).filter((e) => e.curso);
  const consulta = linkWhatsapp("Olá! Gostaria de informações sobre a certificação dos cursos da GETESP.");
  return (
    <section id="certificacao" aria-labelledby="cert-t" className={`relative overflow-hidden bg-[var(--azul-3)] text-white ${PX} py-24 sm:py-32 lg:py-40`}>
      <div className={`${WRAP} grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-x-8`}>
        <div className="lg:col-span-5">
          <Marcador />
          <Linhas id="cert-t" className="ge-t ge-h2" linhas={["Capacitação", "com certificado."]} />
          <Revela atraso={0.15}>
            <p className="ge-corpo mt-7 max-w-[44ch] text-white/75">
              A GETESP oferece certificação de acordo com os critérios de cada treinamento. Antes da inscrição, confirme com a equipe as condições do curso escolhido.
            </p>
            {consulta && (
              <Acao href={consulta} tipo="contorno" className="mt-10" evento={["getesp_whatsapp_click", { local: "certificacao" }]}>
                Consultar condições por curso
              </Acao>
            )}
          </Revela>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {CERTIFICACAO.documento && <Documento />}
          {entregas.length > 0 && (
            <Revela atraso={0.1} className={CERTIFICACAO.documento ? "mt-14" : ""}>
              <p className="ge-rotulo text-white/55">O que o aluno recebe</p>
              <ul className="mt-6 border-t border-white/15">
                {entregas.map((e) => (
                  <li key={e.cursoId} className="grid gap-2 border-b border-white/15 py-7 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
                    <span className="ge-t text-[clamp(1.3rem,1.1rem+0.7vw,1.75rem)] !font-semibold !tracking-[-0.015em]">{e.curso!.titulo}</span>
                    <span className="text-[16px] font-medium text-[var(--ouro)] sm:text-right">{e.texto}</span>
                  </li>
                ))}
              </ul>
            </Revela>
          )}
          <Revela atraso={0.15} className="mt-14">
            <p className="ge-rotulo text-white/55">Para confirmar em cada curso</p>
            <ol className="mt-5 grid gap-x-8 sm:grid-cols-2">
              {ITENS.map((item, i) => (
                <li key={item} className="flex items-baseline gap-4 border-b border-white/10 py-4 text-[15.5px] text-white/85">
                  <span className="ge-num w-6 shrink-0 text-[13px] font-semibold text-white/45">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ol>
          </Revela>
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
