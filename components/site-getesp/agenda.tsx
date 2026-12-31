"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { LinkTexto, rastrear, useCidade } from "./base";
import { PedirAviso, Reservar } from "./acoes";
import { CIDADES, CURSOS_PUBLICADOS, cidadePorId, cidadePorNome } from "./dados";
import { alternativas, contagemMatriz, dataLinha, filtrar, matriz, priorizar, urlCurso, urlTurma, type Escolha } from "./cronograma";
import type { Turma } from "./dados";
import { DataTurma } from "./transicao";

/**
 * AGENDA EM MATRIZ (auditoria, pp. 11–12). Seis cursos × cinco cidades cabem numa tela:
 *  · desktop: a matriz inteira (bloco = turma com data, círculo = sem data → pedir aviso) e, abaixo,
 *    a lista por data das turmas filtradas;
 *  · celular: faixa de cidades no topo e a lista por data (a matriz não é espremida).
 * Regras: o filtro nunca muda sozinho; todo filtro tem endereço (?cidade=passo-fundo&curso=aph-sbv);
 * a cidade escolhida na visita vem primeiro, sem esconder as outras.
 */
const MD = "(min-width: 768px)";
const assinarMd = (aviso: () => void) => {
  const m = window.matchMedia(MD);
  m.addEventListener("change", aviso);
  return () => m.removeEventListener("change", aviso);
};
/** Qual vista está na tela: só ela leva o nome da transição (dois nomes iguais cancelam a animação). */
const useDesktop = () => useSyncExternalStore(assinarMd, () => window.matchMedia(MD).matches, () => true);
const Talvez = ({ id, ativo, children }: { id: string; ativo: boolean; children: ReactNode }) => (ativo ? <DataTurma id={id}>{children}</DataTurma> : <>{children}</>);

export function Agenda(props: { proximas: Turma[]; titulo?: React.ReactNode; completa?: boolean }) {
  return (
    <Suspense fallback={<Vista {...props} escolha={{ cidade: null, curso: null }} mudar={() => {}} />}>
      <ComEndereco {...props} />
    </Suspense>
  );
}

function ComEndereco(props: { proximas: Turma[]; titulo?: React.ReactNode; completa?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const [, setCidadeVisita] = useCidade();
  const escolha: Escolha = {
    cidade: cidadePorId(params.get("cidade"))?.nome ?? null,
    curso: CURSOS_PUBLICADOS.find((c) => c.id === params.get("curso"))?.id ?? null,
  };
  const mudar = (m: Partial<Escolha>) => {
    const nova = { ...escolha, ...m };
    const q = new URLSearchParams(params.toString());
    const idCidade = cidadePorNome(nova.cidade)?.id;
    if (idCidade) q.set("cidade", idCidade);
    else q.delete("cidade");
    if (nova.curso) q.set("curso", nova.curso);
    else q.delete("curso");
    const s = q.toString();
    router.replace(`${caminho}${s ? `?${s}` : ""}${props.completa ? "" : "#agenda"}`, { scroll: false });
    if ("cidade" in m) setCidadeVisita(nova.cidade);
    rastrear("getesp_schedule_filter", { cidade: nova.cidade ?? "todas", curso: nova.curso ?? "todos" });
  };
  return <Vista {...props} escolha={escolha} mudar={mudar} />;
}

function Vista({ proximas, completa = false, escolha, mudar }: { proximas: Turma[]; completa?: boolean; escolha: Escolha; mudar: (m: Partial<Escolha>) => void }) {
  const [cidadeVisita] = useCidade();
  const desktop = useDesktop();
  const m = useMemo(() => matriz(proximas), [proximas]);
  const { com, sem } = contagemMatriz(m);
  const filtradas = priorizar(filtrar(proximas, escolha), escolha.cidade ? null : cidadeVisita);
  const vazio = (escolha.cidade || escolha.curso) && filtradas.length === 0;
  const curso = CURSOS_PUBLICADOS.find((c) => c.id === escolha.curso) ?? null;
  const foco = escolha.cidade ?? cidadeVisita;
  const lista = completa || escolha.cidade || escolha.curso ? filtradas : filtradas.slice(0, 4);

  return (
    <div>
      {/* ── Celular: faixa de cidades + cursos ── */}
      <div className="md:hidden">
        <p id="ge-f-cidade" className="mb-2 text-[14px] font-semibold">
          Cidade
        </p>
        <div className="ge-faixa -mx-5 px-5 pb-1" role="group" aria-labelledby="ge-f-cidade">
          <button type="button" className="ge-chip" aria-pressed={!escolha.cidade} onClick={() => mudar({ cidade: null })}>
            Todas
          </button>
          {CIDADES.map((c) => {
            const n = proximas.filter((t) => t.city === c.nome && (!escolha.curso || t.courseId === escolha.curso)).length;
            return (
              <button key={c.id} type="button" className="ge-chip" aria-pressed={escolha.cidade === c.nome} onClick={() => mudar({ cidade: escolha.cidade === c.nome ? null : c.nome })}>
                {c.nome} <small>{n}</small>
              </button>
            );
          })}
        </div>
        <p id="ge-f-curso" className="mb-2 mt-4 text-[14px] font-semibold">
          Curso
        </p>
        <div className="ge-faixa -mx-5 px-5 pb-1" role="group" aria-labelledby="ge-f-curso">
          <button type="button" className="ge-chip" aria-pressed={!escolha.curso} onClick={() => mudar({ curso: null })}>
            Todos
          </button>
          {CURSOS_PUBLICADOS.map((c) => (
            <button key={c.id} type="button" className="ge-chip" aria-pressed={escolha.curso === c.id} onClick={() => mudar({ curso: escolha.curso === c.id ? null : c.id })}>
              {c.curto}
            </button>
          ))}
        </div>
      </div>

      {/* ── Desktop: a temporada inteira ── */}
      <div className="hidden md:block">
        <table className="ge-mx" data-foco={escolha.cidade || escolha.curso ? "1" : undefined}>
          <caption className="ge-sr">
            Turmas por curso e cidade. {com} combinações com data e {sem} sem data. Bloco com data abre a turma; círculo pede aviso.
          </caption>
          <colgroup>
            <col className="w-[27%]" />
          </colgroup>
          <thead>
            <tr>
              <td />
              {CIDADES.map((c) => (
                <th key={c.id} scope="col" data-ativo={foco === c.nome ? "1" : undefined} data-apagado={escolha.cidade && escolha.cidade !== c.nome ? "1" : undefined}>
                  <button type="button" aria-pressed={escolha.cidade === c.nome} onClick={() => mudar({ cidade: escolha.cidade === c.nome ? null : c.nome })} className="min-h-[40px] w-full rounded-md hover:bg-[var(--gelo)]">
                    {c.nome}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.map((linha) => {
              const apagadaLinha = escolha.curso && escolha.curso !== linha.curso.id;
              return (
                <tr key={linha.curso.id}>
                  <th scope="row" data-apagado={apagadaLinha ? "1" : undefined}>
                    <button type="button" aria-pressed={escolha.curso === linha.curso.id} onClick={() => mudar({ curso: escolha.curso === linha.curso.id ? null : linha.curso.id })} className="w-full rounded-md py-1.5 text-left hover:bg-[var(--gelo)]">
                      {linha.curso.titulo}
                    </button>
                  </th>
                  {linha.celulas.map((cel) => {
                    const apagada = apagadaLinha || (escolha.cidade && escolha.cidade !== cel.cidade.nome);
                    return (
                      <td key={cel.cidade.id} data-apagado={apagada ? "1" : undefined}>
                        {cel.turmas.length ? (
                          <div className="flex h-full flex-col gap-1">
                            {cel.turmas.map((t) => (
                              <Link key={t.id} href={urlTurma(t)} className="ge-cel" data-tem="1" aria-label={`${linha.curso.titulo} em ${cel.cidade.nome}, ${dataLinha(t)}: ver turma`} onClick={() => rastrear("getesp_class_view_click", { turma: t.id, origem: "matriz" })}>
                                <Talvez id={t.id} ativo={desktop}>
                                  <span className="ge-estreito">{dataLinha(t)}</span>
                                </Talvez>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <PedirAviso curso={linha.curso} cidade={cel.cidade.nome} estilo="celula" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="ge-legenda mt-3">
          <span className="mr-1 inline-block h-3 w-5 rounded-sm bg-[var(--gelo)] align-[-1px] shadow-[inset_0_0_0_1.5px_rgb(108_140_240/0.55)]" /> Turma com data: toque para ver.{" "}
          <span className="mx-1 inline-block h-3 w-3 rounded-full border-[1.5px] border-current align-[-1px]" /> Sem data: toque para pedir aviso daquela cidade.
        </p>
      </div>

      {/* ── Lista por data (celular sempre; desktop quando filtrada ou na agenda completa) ── */}
      <div className={completa || escolha.cidade || escolha.curso ? "mt-8" : "mt-8 md:hidden"}>
        <h3 className="flex items-baseline justify-between gap-4 border-b-2 border-[var(--noite)] pb-3 text-[15px] font-semibold">
          <span aria-live="polite">
            {vazio
              ? "Nenhuma turma nesta combinação"
              : `${filtradas.length} ${filtradas.length === 1 ? "turma" : "turmas"}${escolha.curso ? ` de ${curso?.curto}` : ""}${escolha.cidade ? ` em ${escolha.cidade}` : ""}`}
          </span>
          {(escolha.cidade || escolha.curso) && (
            <button type="button" onClick={() => mudar({ cidade: null, curso: null })} className="ge-link text-[14px]">
              Limpar filtros
            </button>
          )}
        </h3>

        {vazio ? <SemTurma proximas={proximas} escolha={escolha} mudar={mudar} /> : (
          <ol>
            {lista.map((t) => (
              <LinhaTurma key={t.id} turma={t} transicao={!desktop} />
            ))}
          </ol>
        )}
        {!vazio && lista.length < filtradas.length && (
          <p className="mt-5">
            <LinkTexto href="/site/getesp/agenda">Ver as {filtradas.length} turmas na agenda</LinkTexto>
          </p>
        )}
      </div>
    </div>
  );
}

/** Uma turma na lista: data em largura estreita (comparar), curso, cidade; "Ver turma" e "Reservar vaga". */
export function LinhaTurma({ turma: t, transicao = true }: { turma: Turma; transicao?: boolean }) {
  const curso = CURSOS_PUBLICADOS.find((c) => c.id === t.courseId)!;
  return (
    <li className="ge-tl">
      <Talvez id={t.id} ativo={transicao}>
        <span className="ge-tl-data ge-estreito">{dataLinha(t)}</span>
      </Talvez>
      <div className="min-w-0">
        <Link href={urlTurma(t)} className="block text-[17px] font-bold leading-tight hover:underline" onClick={() => rastrear("getesp_class_view_click", { turma: t.id, origem: "lista" })}>
          {curso.titulo}
        </Link>
        <p className="mt-1 text-[14.5px] ge-suave">
          {t.city}
          {t.pendencia ? " · data a confirmar com a GETESP" : ""}
        </p>
      </div>
      <div className="col-span-2 mt-2 flex flex-wrap gap-2 md:col-span-1 md:mt-0 md:justify-end">
        <Link href={urlTurma(t)} className="ge-btn" data-v="ver" data-tam="p" aria-label={`Ver turma de ${curso.titulo} em ${t.city}`}>
          Ver turma
        </Link>
        <Reservar turma={t} className="!min-h-[40px] !px-[14px] !text-[14.5px]" />
      </div>
    </li>
  );
}

/** Combinação sem turma: o site diz isso e oferece três saídas, sem trocar a escolha da pessoa. */
function SemTurma({ proximas, escolha, mudar }: { proximas: Turma[]; escolha: Escolha; mudar: (m: Partial<Escolha>) => void }) {
  const curso = CURSOS_PUBLICADOS.find((c) => c.id === escolha.curso) ?? null;
  const { maisProxima, naCidade } = alternativas(proximas, escolha);
  return (
    <div className="space-y-5 py-6">
      <p className="text-[17px] font-semibold leading-snug">
        {curso ? curso.titulo : "Nenhum curso"} ainda não tem data{escolha.cidade ? ` em ${escolha.cidade}` : ""}.
        {maisProxima && (
          <>
            {" "}
            A turma mais próxima é em {maisProxima.turma.city}
            {maisProxima.km !== null ? ` (cerca de ${maisProxima.km} km)` : ""}, em <span className="ge-estreito">{dataLinha(maisProxima.turma)}</span>.
          </>
        )}
      </p>
      <ul className="space-y-3 text-[15.5px]">
        {maisProxima && (
          <li>
            <Link href={urlTurma(maisProxima.turma)} className="ge-link">
              Ver a turma de {maisProxima.turma.city}
            </Link>
          </li>
        )}
        {naCidade.length > 0 && (
          <li>
            <button type="button" className="ge-link" onClick={() => mudar({ curso: null })}>
              Ver {naCidade.length === 1 ? "o outro curso" : `os ${naCidade.length} outros cursos`} com turma em {escolha.cidade}
            </button>
          </li>
        )}
        {curso && escolha.cidade && (
          <li>
            <PedirAviso curso={curso} cidade={escolha.cidade} estilo="link">
              Avise-me quando abrir {curso.curto} em {escolha.cidade}
            </PedirAviso>
          </li>
        )}
        {curso && !escolha.cidade && (
          <li>
            <LinkTexto href={urlCurso(curso)}>Conhecer o curso de {curso.titulo}</LinkTexto>
          </li>
        )}
      </ul>
    </div>
  );
}
