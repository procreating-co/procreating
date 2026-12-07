/**
 * Lançamento (Leandra e Bibiana) — duplicata da arquitetura da Dra. Pâmela. O conteúdo real
 * (hero, galeria) mora em `data/lancamentoleandra/{config,videos,gallery}.ts`, servido pelo
 * pipeline legado `ClientConfig` via `lib/clients/registry.ts`. Este arquivo só declara pro
 * `presentation-registry` qual template usa (mesma convenção de `drapamela/public.ts`).
 */
export const lancamentoleandraPresentationEntry = {
  slug: "lancamentoleandra",
  template: "posicionamento-pro",
} as const;
