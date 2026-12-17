"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

function Tela({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col bg-[#0a0a0a] px-5 py-7 font-sans text-white sm:px-8 lg:px-12 lg:py-10" style={{ colorScheme: "dark" }}>
      <p className="flex items-center gap-2.5 text-white/85">
        <ProcreatingMark className="size-5" />
        <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
      </p>
      <div className="my-auto w-full max-w-xl py-14">{children}</div>
    </main>
  );
}

const TITULO = "font-display text-[clamp(2.6rem,7vw,5rem)] font-light leading-[0.95] tracking-tight";
const BOTAO = "mt-8 inline-flex min-h-14 items-center gap-4 bg-white px-6 text-base font-medium text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-60";

export function AcessoPortal() {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return setErro("Informe o código de acesso.");
    setEnviando(true);
    setErro(null);
    try {
      const r = await fetch("/api/reuniao-estrategica/acesso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo }) });
      if (r.ok) return window.location.reload();
      setErro(((await r.json().catch(() => null)) as { mensagem?: string } | null)?.mensagem ?? "Não foi possível entrar. Tente novamente.");
    } catch {
      setErro("Sem conexão. Verifique a internet e tente novamente.");
    }
    setEnviando(false);
  };
  return (
    <Tela>
      <h1 className={TITULO}>Projeto de posicionamento digital.</h1>
      <p className="mt-5 text-xl font-light tracking-tight">GETESP + Marcelo Gomes</p>
      <p className="mt-5 text-lg leading-relaxed text-white/70">Área reservada. Entre com o código que você recebeu da Procreating.</p>
      <form onSubmit={entrar} className="mt-10" noValidate>
        <label htmlFor="codigo" className="text-[15px] text-white/75">Código de acesso</label>
        <input
          id="codigo" name="codigo" type="password" autoComplete="current-password" autoFocus maxLength={72} value={codigo} onChange={(e) => setCodigo(e.target.value)}
          aria-invalid={erro ? true : undefined} aria-describedby={erro ? "codigo-erro" : undefined}
          className="mt-2 min-h-14 w-full border-b border-white/40 bg-transparent text-2xl tracking-widest outline-none focus:border-white focus-visible:shadow-[0_1px_0_0_white]"
        />
        {erro && <p id="codigo-erro" role="alert" className="mt-4 border-l-2 border-white pl-3 text-[15px]">{erro}</p>}
        <button type="submit" disabled={enviando} className={BOTAO}>{enviando ? "Entrando..." : "Entrar"}<ArrowRight className="size-5" aria-hidden="true" /></button>
      </form>
    </Tela>
  );
}

/** Banco fora do ar: nunca abrir o painel vazio, que pareceria perda de dados. */
export function PortalIndisponivel() {
  return (
    <Tela>
      <h1 className={TITULO}>Dados indisponíveis no momento.</h1>
      <p className="mt-6 text-lg leading-relaxed text-white/70">Não foi possível ler o banco de dados. O que já foi registrado continua guardado.</p>
      <button type="button" onClick={() => window.location.reload()} className={BOTAO}>Tentar novamente</button>
    </Tela>
  );
}
