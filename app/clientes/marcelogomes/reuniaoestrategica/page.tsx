import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AcessoReuniao, ReuniaoIndisponivel } from "@/components/reuniao-marcelogomes/acesso";
import { PainelReuniao } from "@/components/reuniao-marcelogomes/painel";
import { todayISO } from "@/lib/date";
import { COOKIE_SESSAO, ler, type Leitura } from "@/lib/reuniao-estrategica/servidor";

/**
 * `/clientes/marcelogomes/reuniaoestrategica`: ferramenta de condução da reunião e acompanhamento do
 * projeto GETESP. Os registros só são lidos e enviados ao navegador com uma sessão válida.
 */
export const metadata: Metadata = {
  title: "Reunião Estratégica · GETESP + Marcelo Gomes · Procreating Co.",
  description: "Condução estratégica e acompanhamento do projeto.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

export default async function ReuniaoEstrategicaPage() {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  let dados: Leitura | null;
  try {
    dados = await ler(token);
  } catch (e) {
    console.error("[reuniao-estrategica] página", e);
    return <ReuniaoIndisponivel />;
  }
  return dados ? <PainelReuniao inicial={dados} hoje={todayISO()} /> : <AcessoReuniao />;
}
