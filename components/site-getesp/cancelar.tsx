"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { LinkTexto } from "./base";
import { removerPedido } from "./acoes";
import { ROTA } from "./dados";

/** Cancelamento do pedido de aviso pelo próprio interessado: apaga o registro no banco. */
export function Cancelar() {
  const token = useSearchParams().get("token");
  const [estado, setEstado] = useState<"pronto" | "enviando" | "ok" | "erro">("pronto");
  const [msg, setMsg] = useState("");
  if (!token) return <p className="ge-corpo mt-6">Link de cancelamento incompleto. Use o link exibido depois do pedido.</p>;
  const cancelar = async () => {
    setEstado("enviando");
    try {
      const r = await fetch("/api/getesp/avisos", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (r.ok && j.ok) {
        removerPedido(token);
        setEstado("ok");
      } else {
        setMsg(j.message || "Não foi possível cancelar agora.");
        setEstado("erro");
      }
    } catch {
      setMsg("Sem conexão. O pedido não foi cancelado.");
      setEstado("erro");
    }
  };
  if (estado === "ok")
    return (
      <div className="mt-6 space-y-4" role="status">
        <p className="ge-corpo font-semibold">Pedido cancelado. Seu número foi apagado da lista de avisos.</p>
        <LinkTexto href={`${ROTA}/agenda`}>Ver a agenda</LinkTexto>
      </div>
    );
  return (
    <div className="mt-6 space-y-4">
      <p className="ge-corpo">Ao cancelar, o pedido e o número de WhatsApp informado são apagados.</p>
      {estado === "erro" && (
        <p role="alert" className="font-semibold text-[var(--sinal)]">
          {msg}
        </p>
      )}
      <button type="button" onClick={cancelar} disabled={estado === "enviando"} className="ge-btn disabled:opacity-60" data-v="ir">
        {estado === "enviando" ? "Cancelando…" : "Cancelar meu aviso"}
      </button>
    </div>
  );
}
