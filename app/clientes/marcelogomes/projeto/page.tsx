import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AcessoPortal, PortalIndisponivel } from "@/components/reuniao-marcelogomes/acesso";
import { PainelCliente } from "@/components/reuniao-marcelogomes/painel-cliente";
import { CarregarEquipe } from "@/components/reuniao-marcelogomes/carregar-equipe";
import { todayISO } from "@/lib/date";
import { COOKIE_SESSAO, ler, paraNavegador } from "@/lib/reuniao-estrategica/servidor";

/**
 * `/clientes/marcelogomes/projeto`: portal do projeto GETESP. O código de acesso define o perfil da
 * sessão; o cliente recebe só as próprias respostas e as etapas liberadas, a equipe recebe o painel
 * completo. Sem sessão válida, nenhum dado sai do servidor.
 */
export const metadata: Metadata = {
  title: "Projeto de Posicionamento Digital · GETESP + Marcelo Gomes · Procreating Co.",
  description: "Portal de acompanhamento do projeto.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

export default async function PortalProjetoPage() {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  let lida: Awaited<ReturnType<typeof ler>>;
  try {
    lida = await ler(token);
  } catch (e) {
    console.error("[portal-getesp] página", e);
    return <PortalIndisponivel />;
  }
  if (!lida) return <AcessoPortal />;
  const dados = paraNavegador(lida);
  return "vistas" in dados ? <PainelCliente inicial={dados} /> : <CarregarEquipe inicial={dados} hoje={todayISO()} />;
}
