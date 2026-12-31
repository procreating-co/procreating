/// <reference types="react/canary" />
"use client";

import { ViewTransition, type ReactNode } from "react";

/**
 * "A linha que vira página" (auditoria, p. 15): a data da turma na agenda e o título da página da turma
 * têm o mesmo nome de transição; o navegador desloca um até o outro (545 ms). Sem suporte à View
 * Transitions API, ou com movimento reduzido, a troca é direta.
 */
export function DataTurma({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`ge-turma-${id}`} share="ge-morph" default="none">
      {children}
    </ViewTransition>
  );
}
