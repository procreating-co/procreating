"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { rastrear, useHoje } from "./base";
import { PX } from "./estilo";
import { AVISO_PRIVACIDADE_VERSAO, CURSOS, ROTA, SITE_URL, type Curso } from "./dados";
import { EXTRAS_MENSAGEM, dataLinha, icsDaTurma, linkWhatsapp, mensagemAviso, mensagemReserva, textoFaltam, tituloDe, urlTurma, type Extra } from "./cronograma";
import type { Turma } from "./dados";

// ───────────────────────────── Diálogo ─────────────────────────────

function useDialogo() {
  const ref = useRef<HTMLDialogElement>(null);
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return { ref, aberto, abrir: () => setAberto(true), fechar: () => setAberto(false) };
}

function Dialogo({ controle, titulo, children }: { controle: ReturnType<typeof useDialogo>; titulo: string; children: ReactNode }) {
  const id = useId();
  return (
    <dialog
      ref={controle.ref}
      aria-labelledby={id}
      onClose={controle.fechar}
      onClick={(e) => e.target === controle.ref.current && controle.fechar()}
      className="ge-dialogo"
    >
      {controle.aberto && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={id} className="ge-t ge-h3">
              {titulo}
            </h2>
            <button type="button" onClick={controle.fechar} className="ge-btn shrink-0" data-v="ver" data-tam="p">
              Fechar
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

// ───────────────────────────── Reservar vaga: a mensagem montada ─────────────────────────────

/**
 * "Reservar vaga" abre um painel com a conversa já escrita. A pessoa marca o que ainda quer saber e
 * vê a mensagem mudar antes de abrir o WhatsApp. Abrir o WhatsApp NÃO reserva a vaga, e o painel diz isso.
 */
export function Reservar({ turma, className = "", rotulo = "Reservar vaga" }: { turma: Turma; className?: string; rotulo?: string }) {
  const d = useDialogo();
  const [extras, setExtras] = useState<Extra[]>([]);
  const msg = mensagemReserva(turma, extras);
  const wa = linkWhatsapp(msg);
  if (!wa) return null;
  const alternar = (x: Extra) => setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x]));
  return (
    <>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        data-v="reservar"
        className={`ge-btn ${className}`}
        onClick={(e) => {
          // Sem JS o link abre o WhatsApp direto; com JS, o painel deixa montar a mensagem antes.
          e.preventDefault();
          d.abrir();
          rastrear("getesp_reserve_open", { turma: turma.id });
        }}
      >
        {rotulo}
      </a>
      <Dialogo controle={d} titulo="Reservar vaga">
        <p className="mt-2 text-[15px] ge-suave">
          {tituloDe(turma)} · {turma.city} · <span className="ge-estreito font-semibold text-[var(--noite)]">{dataLinha(turma)}</span>
        </p>
        <fieldset className="mt-5">
          <legend className="text-[15px] font-semibold">Quer perguntar mais alguma coisa?</legend>
          {EXTRAS_MENSAGEM.map((x) => (
            <label key={x.id} className="ge-check">
              <input type="checkbox" checked={extras.includes(x.id)} onChange={() => alternar(x.id)} />
              {x.rotulo}
            </label>
          ))}
        </fieldset>
        <p className="mt-4 text-[13px] font-semibold ge-suave">Mensagem que vai para a GETESP</p>
        <p className="ge-balao mt-2" aria-live="polite">
          {msg}
        </p>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          data-v="reservar"
          className="ge-btn mt-5 w-full"
          onClick={() => rastrear("getesp_whatsapp_click", { origem: "reserva", turma: turma.id, extras: extras.join(",") })}
        >
          Abrir no WhatsApp
        </a>
        <p className="ge-legenda mt-3">Abrir o WhatsApp não garante a vaga: a equipe da GETESP confirma a reserva na conversa.</p>
      </Dialogo>
    </>
  );
}

// ───────────────────────────── Pedido de aviso ─────────────────────────────

const CHAVE_PEDIDOS = "getesp:avisos";
type PedidoLocal = { curso: string; cidade: string; token: string };
const lerPedidos = (): PedidoLocal[] => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_PEDIDOS) || "[]");
  } catch {
    return [];
  }
};
let cachePedidos: { bruto: string | null; lista: PedidoLocal[] } = { bruto: null, lista: [] };
const instantaneoPedidos = () => {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE_PEDIDOS);
  } catch {
    /* sem armazenamento */
  }
  if (bruto !== cachePedidos.bruto) cachePedidos = { bruto, lista: lerPedidos() };
  return cachePedidos.lista;
};
const VAZIO: PedidoLocal[] = [];
const assinarPedidos = (aviso: () => void) => {
  window.addEventListener(CHAVE_PEDIDOS, aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener(CHAVE_PEDIDOS, aviso);
    window.removeEventListener("storage", aviso);
  };
};
/** Pedidos de aviso REGISTRADOS a partir deste aparelho (o círculo da matriz se preenche). */
export const usePedidos = () => useSyncExternalStore(assinarPedidos, instantaneoPedidos, () => VAZIO);
export const salvarPedido = (p: PedidoLocal) => {
  try {
    localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify([...lerPedidos().filter((x) => x.token !== p.token), p]));
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event(CHAVE_PEDIDOS));
};
export const removerPedido = (token: string) => {
  try {
    localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(lerPedidos().filter((x) => x.token !== token)));
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event(CHAVE_PEDIDOS));
};

type Estado = { fase: "form" } | { fase: "enviando" } | { fase: "ok"; token: string } | { fase: "erro"; mensagem: string; campos?: Record<string, string> };

/**
 * "Avise-me quando abrir turma de X em Y" (auditoria, p. 12). O pedido é gravado de verdade
 * (`/api/getesp/avisos` → Supabase) com curso, cidade, WhatsApp e a ciência do aviso de privacidade.
 * Só depois da gravação confirmada a tela diz "Pedido registrado". Se a gravação falhar, a tela diz
 * isso e oferece mandar o pedido pelo WhatsApp: nada é dado como registrado sem estar.
 * O ENVIO do aviso quando a turma abrir é feito pela equipe (automação pendente).
 */
export function PedirAviso({
  curso,
  cidade,
  children,
  className = "",
  estilo = "botao",
}: {
  curso: Curso;
  cidade: string | null;
  children?: ReactNode;
  className?: string;
  estilo?: "botao" | "celula" | "link";
}) {
  const d = useDialogo();
  const [estado, setEstado] = useState<Estado>({ fase: "form" });
  const [cidadeEscolhida, setCidadeEscolhida] = useState(cidade);
  const envio = useRef<string | null>(null);
  const pedidos = usePedidos();
  const registrado = cidade ? pedidos.some((p) => p.curso === curso.id && p.cidade === cidade) : false;
  const ids = { tel: useId(), nome: useId(), ok: useId() };

  const abrir = () => {
    setEstado({ fase: "form" });
    setCidadeEscolhida(cidade);
    envio.current = crypto.randomUUID();
    d.abrir();
    rastrear("getesp_notify_open", { curso: curso.id, cidade: cidade ?? "" });
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEstado({ fase: "enviando" });
    try {
      const r = await fetch("/api/getesp/avisos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          curso: curso.id,
          cidade: cidadeEscolhida,
          whatsapp: f.get("whatsapp"),
          nome: f.get("nome"),
          ciencia: f.get("ciencia") === "on",
          empresa: f.get("empresa"),
          submission_id: envio.current,
          versao: AVISO_PRIVACIDADE_VERSAO,
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; token?: string; message?: string; errors?: Record<string, string> };
      if (r.ok && j.ok && j.token) {
        salvarPedido({ curso: curso.id, cidade: cidadeEscolhida ?? "", token: j.token });
        setEstado({ fase: "ok", token: j.token });
        rastrear("getesp_notify_submit", { curso: curso.id, cidade: cidadeEscolhida ?? "" });
      } else setEstado({ fase: "erro", mensagem: j.message || "Não foi possível registrar o pedido agora.", campos: j.errors });
    } catch {
      setEstado({ fase: "erro", mensagem: "Sem conexão. O pedido não foi registrado." });
    }
  };

  const waAviso = linkWhatsapp(mensagemAviso(curso.titulo, cidadeEscolhida));
  const gatilho =
    estilo === "celula" ? (
      <button type="button" onClick={abrir} className={`ge-cel ${className}`} data-tem="0" data-pedido={registrado ? "1" : "0"} aria-label={`${curso.titulo} em ${cidade}: sem turma. ${registrado ? "Aviso já pedido." : "Pedir aviso."}`}>
        <span className="ge-circ" aria-hidden="true" />
      </button>
    ) : estilo === "link" ? (
      <button type="button" onClick={abrir} className={`ge-link text-left ${className}`}>
        {children ?? "Avise-me"}
      </button>
    ) : (
      <button type="button" onClick={abrir} className={`ge-btn ${className}`} data-v="ver">
        {children ?? "Avise-me"}
      </button>
    );

  return (
    <>
      {gatilho}
      <Dialogo controle={d} titulo={estado.fase === "ok" ? "Pedido registrado" : "Avise-me da próxima turma"}>
        {estado.fase === "ok" ? (
          <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed">
            <p>
              Registramos seu interesse em <strong>{curso.titulo}</strong>
              {cidadeEscolhida ? (
                <>
                  {" "}
                  em <strong>{cidadeEscolhida}</strong>
                </>
              ) : null}
              . A GETESP usa este número só para falar desta turma.
            </p>
            <p className="ge-legenda">
              Para cancelar o pedido a qualquer momento, guarde este link:{" "}
              <Link href={`${ROTA}/avisos/cancelar?token=${estado.token}`} className="ge-link break-all">
                cancelar meu aviso
              </Link>
              .
            </p>
            <button type="button" onClick={d.fechar} className="ge-btn w-full" data-v="ir">
              Pronto
            </button>
          </div>
        ) : (
          <form onSubmit={enviar} className="mt-4 space-y-4" noValidate>
            <p className="text-[15.5px] leading-relaxed">
              {curso.titulo}
              {cidade ? ` em ${cidade}` : ""} ainda não tem data. Deixe seu WhatsApp para saber quando abrir.
            </p>
            {!cidade && (
              <div>
                <span className="mb-1 block text-[14px] font-semibold">Cidade</span>
                <div className="ge-faixa" role="group" aria-label="Cidade">
                  {["Porto Alegre", "Passo Fundo", "Tapejara", "Erechim", "Santa Maria"].map((c) => (
                    <button key={c} type="button" className="ge-chip" aria-pressed={cidadeEscolhida === c} onClick={() => setCidadeEscolhida(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label htmlFor={ids.tel} className="mb-1 block text-[14px] font-semibold">
                WhatsApp com DDD
              </label>
              <input id={ids.tel} name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" required placeholder="(51) 90000-0000" aria-invalid={estado.fase === "erro" && !!estado.campos?.whatsapp} aria-describedby={estado.fase === "erro" && estado.campos?.whatsapp ? `${ids.tel}-e` : undefined} className="ge-campo" />
              {estado.fase === "erro" && estado.campos?.whatsapp && (
                <p id={`${ids.tel}-e`} className="mt-1 text-[13.5px] font-semibold text-[var(--sinal)]">
                  {estado.campos.whatsapp}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={ids.nome} className="mb-1 block text-[14px] font-semibold">
                Nome <span className="font-normal ge-suave">(opcional)</span>
              </label>
              <input id={ids.nome} name="nome" type="text" autoComplete="given-name" maxLength={80} className="ge-campo" />
            </div>
            {/* Armadilha para robôs: invisível para pessoas. */}
            <input name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ge-sr" />
            <label className="ge-check !py-0">
              <input id={ids.ok} name="ciencia" type="checkbox" required />
              <span>
                Concordo que a GETESP guarde meu WhatsApp, o curso e a cidade só para me avisar desta turma. Posso cancelar o pedido a qualquer momento pelo link que aparece depois do envio.
              </span>
            </label>
            {estado.fase === "erro" && (
              <div role="alert" className="rounded-md bg-[var(--gelo)] p-4 text-[14.5px]">
                <p className="font-semibold">{estado.mensagem}</p>
                {waAviso && !estado.campos && (
                  <p className="mt-2">
                    Se preferir, peça o aviso direto à equipe:{" "}
                    <a href={waAviso} target="_blank" rel="noopener noreferrer" className="ge-link">
                      enviar pedido pelo WhatsApp
                    </a>
                    .
                  </p>
                )}
              </div>
            )}
            <button type="submit" disabled={estado.fase === "enviando" || !cidadeEscolhida} className="ge-btn w-full disabled:opacity-60" data-v="reservar">
              {estado.fase === "enviando" ? "Registrando…" : "Pedir aviso"}
            </button>
          </form>
        )}
      </Dialogo>
    </>
  );
}

// ───────────────────────────── Microinterações da turma ─────────────────────────────

/** "Faltam 9 dias", calculado no navegador com o dia de São Paulo. Nada de "últimas vagas". */
export function Faltam({ turma, hojeServidor, className = "" }: { turma: Turma; hojeServidor: string; className?: string }) {
  const hoje = useHoje(hojeServidor);
  const texto = textoFaltam(turma, hoje);
  return texto ? <span className={className}>{texto}</span> : null;
}

/** Adicionar ao calendário (.ics) e compartilhar a turma (link com imagem própria para grupos). */
export function AcoesTurma({ turma }: { turma: Turma }) {
  const [copiado, setCopiado] = useState(false);
  const url = `${SITE_URL}${urlTurma(turma)}`;
  const titulo = `${tituloDe(turma)} · ${turma.city} · ${dataLinha(turma)}`;
  const baixarIcs = () => {
    const blob = new Blob([icsDaTurma(turma, url, CURSOS)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `getesp-${turma.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    rastrear("getesp_calendar_add", { turma: turma.id });
  };
  const compartilhar = async () => {
    rastrear("getesp_share", { turma: turma.id });
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: `${titulo} (GETESP)`, url });
        return;
      } catch {
        /* cancelado: cai na cópia */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* sem área de transferência */
    }
  };
  const waGrupo = `https://wa.me/?text=${encodeURIComponent(`${titulo} (GETESP): ${url}`)}`;
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
      <button type="button" onClick={baixarIcs} className="ge-link">
        Adicionar ao calendário
      </button>
      <button type="button" onClick={compartilhar} className="ge-link">
        {copiado ? "Link copiado" : "Compartilhar turma"}
      </button>
      <a href={waGrupo} target="_blank" rel="noopener noreferrer" className="ge-link" onClick={() => rastrear("getesp_share_whatsapp", { turma: turma.id })}>
        Enviar num grupo do WhatsApp
      </a>
      <span aria-live="polite" className="ge-sr">
        {copiado ? "Link da turma copiado" : ""}
      </span>
    </div>
  );
}

/** Barra inferior no celular com a turma em foco e "Reservar vaga". */
export function BarraReserva({ turma }: { turma: Turma }) {
  return (
    <div className="ge-barra fixed inset-x-0 bottom-0 z-30 border-t border-[var(--linha)] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className={`${PX} flex items-center justify-between gap-3 py-2.5`}>
        <p className="min-w-0 text-[13.5px] leading-tight">
          <span className="block truncate font-semibold">{CURSOS.find((c) => c.id === turma.courseId)?.curto}</span>
          <span className="ge-suave">
            {turma.city} · <span className="ge-estreito">{dataLinha(turma)}</span>
          </span>
        </p>
        <Reservar turma={turma} className="!min-h-[44px] shrink-0 !px-4" />
      </div>
    </div>
  );
}
