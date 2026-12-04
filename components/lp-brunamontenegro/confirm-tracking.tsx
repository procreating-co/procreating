"use client";

import { useEffect } from "react";
import { track } from "./track";

const FLAG = "bruna_lead_submitted";

/**
 * Dispara `generate_lead` SOMENTE quando a chegada veio de um envio bem-sucedido (flag de sessão
 * marcada pelo formulário), consumindo a flag. Acesso direto ou refresh da página de confirmação
 * não contabiliza novo lead. `thank_you_view` é só visualização.
 */
export function ConfirmTracking() {
  useEffect(() => {
    track("thank_you_view");
    try {
      if (sessionStorage.getItem(FLAG) === "1") {
        sessionStorage.removeItem(FLAG);
        track("generate_lead");
      }
    } catch {
      /* sessionStorage indisponível — não dispara conversão */
    }
  }, []);
  return null;
}
