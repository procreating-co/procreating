"use client";

import dynamic from "next/dynamic";

/**
 * O painel da equipe fica num arquivo JavaScript separado, pedido só por sessões da equipe: o código e os
 * textos internos não são enviados ao navegador do cliente.
 */
export const CarregarEquipe = dynamic(() => import("./painel-equipe").then((m) => m.PainelEquipe), {
  loading: () => <div className="min-h-dvh bg-[#0a0a0a]" aria-busy="true" />,
});
