"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Botao, rastrear, useReduzido } from "./base";
import { CURSOS } from "./dados";
import { dataLinha, priorizar, urlTurma } from "./cronograma";
import type { Turma } from "./dados";

/**
 * O COMPASSO (auditoria, p. 14). O visitante pressiona no ritmo que acha certo; depois de 10 toques o
 * site responde em compressões por minuto. Referência: 100 a 120 por minuto (diretrizes de 2025).
 * É uma demonstração de RITMO: não mede profundidade, posição nem técnica, e diz isso.
 * Toque, clique ou barra de espaço. Sem som. Com movimento reduzido, só o número muda.
 */
const TOQUES = 10;
const PAUSA = 2200; // ms sem toque: recomeça
const MIN = 100;
const MAX = 120;

export function calcularRitmo(tempos: number[]) {
  if (tempos.length < 2) return null;
  const ultimos = tempos.slice(-9);
  const intervalos = ultimos.slice(1).map((t, i) => t - ultimos[i]);
  const media = intervalos.reduce((a, b) => a + b, 0) / intervalos.length;
  return Math.round(60000 / media);
}

export function respostaRitmo(bpm: number) {
  if (bpm < MIN) return { tipo: "lento" as const, texto: `Você está em ${bpm} por minuto. A referência é de ${MIN} a ${MAX}.` };
  if (bpm > MAX) return { tipo: "rapido" as const, texto: `Você está em ${bpm} por minuto. Um pouco mais devagar: a referência é de ${MIN} a ${MAX}.` };
  return { tipo: "certo" as const, texto: "É esse o ritmo. Agora falta a profundidade, e ela só se aprende no manequim." };
}

export function Compasso({ proximas, cidade }: { proximas: Turma[]; cidade: string | null }) {
  const reduzido = useReduzido();
  const tempos = useRef<number[]>([]);
  const [toques, setToques] = useState(0);
  const [bpm, setBpm] = useState<number | null>(null);
  const [pressionado, setPressionado] = useState(false);
  const [onda, setOnda] = useState(0);
  const segurando = useRef(false);

  const tocar = () => {
    const agora = performance.now();
    const t = tempos.current;
    if (t.length && agora - t[t.length - 1] > PAUSA) t.length = 0;
    t.push(agora);
    if (t.length > 16) t.shift();
    setToques(t.length);
    setBpm(calcularRitmo(t));
    setOnda((n) => n + 1);
    if (t.length === TOQUES) rastrear("getesp_compasso_complete", { bpm: String(calcularRitmo(t) ?? 0) });
  };

  const descer = (e: PointerEvent) => {
    if (e.button !== 0) return;
    setPressionado(true);
    tocar();
  };
  const tecla = (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (segurando.current) return;
    segurando.current = true;
    setPressionado(true);
    tocar();
  };
  const soltar = () => {
    segurando.current = false;
    setPressionado(false);
  };

  const pronto = toques >= TOQUES && bpm !== null;
  const resposta = pronto ? respostaRitmo(bpm) : null;
  const aph = CURSOS.find((c) => c.id === "aph-sbv")!;
  const proxima = priorizar(
    proximas.filter((t) => t.courseId === aph.id),
    cidade,
  )[0];

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-6 py-10 text-center">
      <button
        type="button"
        onPointerDown={descer}
        onPointerUp={soltar}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
        onKeyDown={tecla}
        onKeyUp={soltar}
        onClick={(e) => e.preventDefault()}
        data-pressionado={pressionado ? "1" : "0"}
        data-ritmo={resposta?.tipo}
        aria-describedby="ge-compasso-ajuda"
        className="ge-alvo"
      >
        {!reduzido && <span key={onda} data-on={onda ? "1" : "0"} className="ge-onda" aria-hidden="true" />}
        <span className="flex flex-col items-center">
          <span className="ge-bpm" aria-hidden="true">
            {bpm ?? "—"}
          </span>
          <span className="mt-1 text-[13px] font-semibold text-[var(--suave)]">{bpm ? "por minuto" : "Pressione aqui"}</span>
        </span>
        <span className="ge-sr">Pressione no ritmo da compressão torácica</span>
      </button>

      <div className="min-h-[7.5rem] max-w-[34ch]">
        <p className="text-[17px] font-bold leading-snug">Pressione no ritmo da compressão</p>
        <p id="ge-compasso-ajuda" className="ge-legenda mt-1">
          {toques > 0 && !pronto ? `${toques} de ${TOQUES} toques` : `Referência das diretrizes de 2025: ${MIN} a ${MAX} por minuto. Toque, clique ou use a barra de espaço.`}
        </p>
        <p aria-live="polite" className="mt-3 text-[15px] font-semibold leading-snug">
          {resposta?.texto}
        </p>
        {resposta && proxima && (
          <p className="mt-3 text-[14.5px]">
            Próxima turma de {aph.curto}: {proxima.city}, <span className="ge-estreito font-bold">{dataLinha(proxima)}</span>.{" "}
            <Botao href={urlTurma(proxima)} v="ver" tam="p" className="mt-3" evento={["getesp_compasso_turma", { turma: proxima.id }]}>
              Ver turma
            </Botao>
          </p>
        )}
      </div>
      <p className="ge-legenda max-w-[40ch]">Demonstração de ritmo. Não mede profundidade nem técnica e não substitui o treinamento.</p>
    </div>
  );
}
