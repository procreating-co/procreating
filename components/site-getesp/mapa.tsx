"use client";

import Link from "next/link";
import { useState } from "react";
import { useCidade } from "./base";
import { CIDADES, CURSOS } from "./dados";
import { dataLinha, urlCidade, urlTurma } from "./cronograma";
import type { Turma } from "./dados";

/** Contorno do RS: malha oficial do IBGE (API de malhas v3, qualidade mínima), projeção equirretangular. */
const RS = "M277.3 428.7L294.1 441.3L297.9 453.6L300.3 466.6L316.1 481L335.9 490.7L349.5 484.8L351.8 475.9L364.3 472.1L370.3 465.3L362.9 462.1L370.7 446.3L378 445.5L373 460.8L379.6 473.3L378.1 488.9L370.3 506.2L362.1 513.3L349.2 503L339.9 502.6L336.1 521.1L329.5 530.3L324.6 526.6L313.6 543.3L317 559.4L310.7 567.7L309.6 581.6L317.2 586.4L321.2 586.4L366.3 545.8L377.9 530L387.7 509.1L393.2 488.1L403.1 462.5L418 446.9L416.6 427.5L405.8 419.4L408.4 414L413.8 406.1L422.6 405.8L424.3 397.1L424.6 388.6L431.5 371.9L439.7 369.7L454.3 368.2L453.6 358L460.5 354.6L467.8 352.2L463.4 342.3L467.3 333.2L473.1 333.2L472.4 313L477.1 313.3L481.2 298.6L491.1 294.8L485.4 282.9L476.4 276.3L478.5 261.1L480.7 259.7L483.7 272.4L496.6 279.2L497.2 290.9L506.7 294.7L507.9 285.1L527.5 281.5L530.2 273.8L536.2 278.6L533.1 299.5L522 288.8L525.2 300.5L525 318.6L520.1 328.5L503.9 335.3L504.8 344.8L487.8 356.3L489.4 369.6L483.3 384.8L473.9 391.4L468.8 387.9L451.3 412.1L437.7 415.1L432.7 421.2L417.9 418.2L424.2 425.8L419.5 445.3L438.2 425.5L468.9 405.8L487.2 389L513.4 361.2L519.1 354.2L552 300.5L558.3 283.2L560.4 277.1L564.5 264.9L568.4 254.2L571.7 246.1L572.6 244L576.1 236.3L582.5 223.3L583.3 221.7L592.4 207.3L599.3 196.8L593.3 193.3L584.9 187.1L580.6 185.7L568.7 190.9L574.8 199L574.3 199.4L566.4 192L566.9 185.2L576.2 184.3L580.6 174.2L580.8 163.6L581.2 158.7L582.4 144L589.6 142.8L594 133.7L599.9 135.5L600 135.4L598.2 125.7L591.4 121.3L579.6 118.8L572.2 122.2L545.1 118.2L530.7 114.7L524.5 103.8L520.5 101.9L510.9 83.6L503 75.4L501.3 76.7L497.1 70L497.3 68.4L480.6 56.6L477.9 55.2L466.6 45.4L459.8 41.1L457.4 42.7L453.3 34.9L448.1 34.1L441.5 37.2L437.7 37.8L436.1 33.7L426.6 24.9L421.6 22.3L417.2 22.1L408.3 20.9L405.5 14.4L402.6 19.9L395.1 17.6L393.5 16.7L392.5 11L384.6 14.7L383.9 13L372.8 16.9L365.6 10L364.4 9.7L360.6 6.8L351.5 11L349.9 4.1L348 0L343.5 1.3L335 8.7L324.8 10.3L326.8 3.5L322.3 1.6L312.2 8.9L307.7 7.3L303.7 8.5L294.7 7.9L287 7.3L285.7 6.6L277.3 5.1L269.1 15.1L264.8 18.5L259.1 15.1L256.8 25.7L251.7 31.3L242 27.5L237.2 34.2L228.5 32.2L225.2 39.9L218.3 41.5L211.2 39L204.6 53.4L197.3 61.5L193.3 66.9L181.8 67.4L176.1 74L171.4 77L168.7 83L163.9 87.6L138.6 101.3L146.4 110L144.6 116.7L132.6 111.3L130 122.2L119.4 126.1L121 131L106.4 148.3L98.4 151.2L96.6 161.5L88.5 175.1L76.4 178.7L70.7 194.1L61.9 205.2L47.4 224.9L35.1 236L27.3 237L20.1 246.4L20.2 253.8L9.8 266L0 272.1L2 278.5L15.6 283L29.6 281.4L36.4 266.3L56.5 264.1L71.2 274.1L79.7 288.1L86.1 290.2L92.5 300.5L99.2 303.2L106.9 309.6L109.8 318.5L119.4 325.6L120.4 351.7L131 350.8L146.6 340.4L153.3 329.7L164 344.9L170.5 347.8L178.5 366.7L191.6 373.8L194.5 369.5L209.7 383.4L220 382.9L228.7 384.7L237.3 394.8L238.7 402L266.6 426.6L277.3 428.7Z";

/**
 * A ROTA (auditoria, p. 15): mapa simples do estado ligando as cidades na ordem das datas. Passar ou
 * focar uma cidade acende as turmas dela. A lista ao lado é o equivalente para teclado e leitor de tela.
 * Não prende a rolagem e não usa serviço externo de mapas.
 */
export function Mapa({ proximas }: { proximas: Turma[] }) {
  const [cidadeVisita] = useCidade();
  const [ativa, setAtiva] = useState<string | null>(null);
  const atual = ativa ?? cidadeVisita ?? CIDADES.find((c) => proximas.some((t) => t.city === c.nome))?.nome ?? null;
  // Ordem da rota: primeira data de cada cidade.
  const rota = CIDADES.filter((c) => proximas.some((t) => t.city === c.nome)).sort(
    (a, b) => proximas.findIndex((t) => t.city === a.nome) - proximas.findIndex((t) => t.city === b.nome),
  );
  const turmas = proximas.filter((t) => t.city === atual);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
      <svg viewBox="0 0 600 586" role="img" aria-label={`Mapa do Rio Grande do Sul com as cidades atendidas: ${CIDADES.map((c) => c.nome).join(", ")}.`} className="w-full max-w-[640px]">
        <path d={RS} className="ge-mapa-uf" />
        {rota.length > 1 && <polyline points={rota.map((c) => `${c.x},${c.y}`).join(" ")} className="ge-mapa-rota" />}
        {CIDADES.map((c) => {
          const esquerda = c.id === "santa-maria" || c.id === "passo-fundo";
          return (
            <g key={c.id} className="ge-mapa-pt" data-ativo={atual === c.nome ? "1" : undefined} onMouseEnter={() => setAtiva(c.nome)}>
              <circle cx={c.x} cy={c.y} r={atual === c.nome ? 10 : 7} />
              <text x={esquerda ? c.x - 14 : c.x + 14} y={c.y + 5} textAnchor={esquerda ? "end" : "start"}>
                {c.nome}
              </text>
            </g>
          );
        })}
      </svg>
      <div>
        <ul className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
          {CIDADES.map((c) => {
            const n = proximas.filter((t) => t.city === c.nome).length;
            return (
              <li key={c.id}>
                <Link
                  href={urlCidade(c)}
                  onMouseEnter={() => setAtiva(c.nome)}
                  onFocus={() => setAtiva(c.nome)}
                  aria-current={atual === c.nome ? "true" : undefined}
                  className="flex min-h-[56px] items-center justify-between gap-4 py-3 text-[18px] font-bold hover:text-[#2b4fb8] aria-[current=true]:text-[#2b4fb8]"
                >
                  {c.nome}
                  <span className="text-[14px] font-semibold ge-suave">{n === 0 ? "sem turma programada" : `${n} ${n === 1 ? "turma" : "turmas"}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 min-h-[8rem]" aria-live="polite">
          {atual && (
            <>
              <p className="text-[14px] font-semibold ge-suave">Em {atual}</p>
              {turmas.length ? (
                <ul className="mt-2 space-y-2">
                  {turmas.map((t) => (
                    <li key={t.id}>
                      <Link href={urlTurma(t)} className="ge-link text-[16px]">
                        <span className="ge-estreito">{dataLinha(t)}</span> · {CURSOS.find((c) => c.id === t.courseId)?.titulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[15.5px]">Nenhuma turma programada.</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
