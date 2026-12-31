"use client";

import Link from "next/link";
import { useCidade } from "./base";
import { CURSOS } from "./dados";
import { dataLinha, priorizar, quandoFrase, urlTurma } from "./cronograma";
import type { Turma } from "./dados";

/** Faixa da primeira tela: a próxima turma, na cidade escolhida quando houver. */
export function ProximaTurma({ proximas }: { proximas: Turma[] }) {
  const [cidade] = useCidade();
  const t = priorizar(proximas, cidade)[0];
  if (!t) return null;
  const curso = CURSOS.find((c) => c.id === t.courseId);
  const naCidade = cidade && t.city === cidade;
  return (
    <Link href={urlTurma(t)} className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-[15px]" aria-label={`Próxima turma: ${curso?.titulo} em ${t.city}, ${quandoFrase(t) ?? ""}. Ver turma.`}>
      <span>
        <span className="ge-suave">{naCidade ? `Próxima em ${t.city}:` : "Próxima turma:"}</span>{" "}
        <strong>{curso?.curto}</strong>
        {naCidade ? "" : `, ${t.city}`}, <span className="ge-estreito font-bold">{dataLinha(t)}</span>
      </span>
      <span className="ge-link">Ver turma</span>
    </Link>
  );
}
