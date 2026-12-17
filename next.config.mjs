/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Qualidades permitidas pelo otimizador (Next 16 aceita só as listadas; padrão era [75]).
    // 75 = thumbnails da grade; 90 = visualização em tela cheia (lightbox) — AVIF/WebP a 90 abre
    // muito mais rápido que o JPEG original de 3-5MB e, na tela, é visualmente idêntico ao original.
    qualities: [75, 90],
    // Buckets públicos do Cloudflare R2 — libera o otimizador do Next a redimensionar as fotos
    // da galeria servidas de lá (ex.: galeria da Dra. Sandra). Sem isso, `/_next/image?url=...`
    // de um host externo retorna 400. Hosts fixos (não wildcard) por segurança.
    remotePatterns: [
      { protocol: "https", hostname: "pub-267cc906483e43b1ab879e0a55228575.r2.dev" },
      { protocol: "https", hostname: "pub-efdfecafe11a4cb4aacac47948335da3.r2.dev" },
      { protocol: "https", hostname: "pub-8eeaba32ed6d495293e15b112eb0184b.r2.dev" },
      // Lançamento Leandra e Bibiana — galeria + slideshow do hero servidos deste bucket.
      { protocol: "https", hostname: "pub-e1f1feb1d17045dba5366dd25640d1a1.r2.dev" },
    ],
  },
  // Fontes lidas do disco ao gerar o PDF do diagnóstico (`lib/reuniao-estrategica/pdf.ts`).
  outputFileTracingIncludes: {
    "/api/reuniao-estrategica/exportar": ["./lib/reuniao-estrategica/fontes/*"],
  },
  async headers() {
    return [
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/gallery/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    return [
      // A reunião estratégica da GETESP virou o portal do projeto: mesma sessão e mesmos dados.
      {
        source: "/clientes/marcelogomes/reuniaoestrategica",
        destination: "/clientes/marcelogomes/projeto",
        permanent: true,
      },
      // A Proposta de Continuidade da Elenita saiu de `content/clients/elenita/proposal.ts`
      // (registry hardcoded) e virou uma Proposal de verdade no banco (sistema genérico de
      // Propostas, `/propostas/[slug]`) — ver migration `20260901000000_proposal_elenita_template.sql`.
      // Redirect permanente pra não quebrar o link antigo que já circula.
      {
        source: "/clients/elenita/public/proposta",
        destination: "/propostas/elenita-luzardo",
        permanent: true,
      },
      // LP da Bruna: URL antiga (/lp/brunamachado) → nova URL oficial (/lp/brunamontenegro). As UTMs
      // da query string são preservadas automaticamente pelo Next. Temporário (307) durante a
      // fase de preview/aprovação; trocar para `permanent: true` (308) na publicação em produção.
      {
        source: "/lp/brunamachado",
        destination: "/lp/brunamontenegro",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      // beforeFiles: precisa rodar ANTES do Next checar arquivos/páginas — inclusive as páginas
      // estáticas que app/clients/[client]/public/proposta/page.tsx pré-gera via
      // generateStaticParams (uma delas é /clients/pascoal/public/proposta, hoje um 404 estático,
      // já que o registry da proposta só tem a Elenita). Um rewrite normal (array simples) é
      // checado DEPOIS dessas páginas estáticas e perde pra esse 404 pré-gerado; beforeFiles
      // resolve isso sem tocar em nada da árvore compartilhada com a Elenita.
      beforeFiles: [
        // Proposta de Continuidade da Pascoal: URL pública fica em /clients/pascoal/public/proposta,
        // mas a página física mora em app/pascoal-proposta/page.tsx — fora da árvore dinâmica
        // app/clients/[client]/**, que é compartilhada com a Elenita. Ver comentário em
        // app/pascoal-proposta/page.tsx para o motivo do isolamento.
        {
          source: "/clients/pascoal/public/proposta",
          destination: "/pascoal-proposta",
        },
        // Lançamento (Leandra e Bibiana): URL curta /lancamentoleandra → página pública do cliente
        // (sistema legado em app/clients/[client]/public). O slug "lancamentoleandra" é pré-gerado
        // por generateStaticParams, então o rewrite resolve para uma página existente. O wildcard
        // cobre /lancamentoleandra/galeria etc.
        {
          source: "/lancamentoleandra",
          destination: "/clients/lancamentoleandra/public",
        },
        {
          source: "/lancamentoleandra/:path*",
          destination: "/clients/lancamentoleandra/public/:path*",
        },
      ],
    };
  },
}

export default nextConfig
