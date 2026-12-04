import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";

/**
 * `/lp/brunamontenegro/privacidade` — Aviso de privacidade da LP. MINUTA para validação da Bruna:
 * os itens entre colchetes [ ] dependem de definição da profissional antes da publicação final
 * (§30 proíbe inventar dados ou publicar política incompleta). No-index enquanto minuta.
 */
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--bruna-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Aviso de Privacidade | Bruna Montenegro",
  description: "Aviso de privacidade da landing page de Bruna Montenegro — Advocacia Trabalhista.",
  robots: { index: false, follow: false },
};

function Bloco({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-[#10100F]/10 py-7">
      <h2 className="text-[18px] font-semibold text-[#10100F]">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-[1.65] text-[#2B2925]/85">{children}</div>
    </section>
  );
}

export default function PrivacidadePage() {
  return (
    <div
      className={`${inter.variable} min-h-[100svh] antialiased`}
      style={{
        fontFamily: "var(--bruna-sans), ui-sans-serif, system-ui, -apple-system, sans-serif",
        backgroundColor: "#F2EFE6",
        color: "#10100F",
      }}
    >
      <div className="mx-auto max-w-[760px] px-5 py-14 lg:py-20">
        <Link href="/lp/brunamontenegro" className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#A07F57]">
          ← Bruna Montenegro
        </Link>
        <h1 className="mt-5 text-[clamp(1.75rem,4vw,2.5rem)] font-semibold tracking-[-0.01em]">Aviso de Privacidade</h1>
        <p className="mt-3 text-[14px] text-[#2B2925]/60">Landing page · Bruna Montenegro — Advocacia Trabalhista · OAB/RS 100.993</p>

        <p className="mt-6 rounded-lg border border-[#C6A781]/50 bg-[#C6A781]/10 px-4 py-3 text-[13px] leading-relaxed text-[#2B2925]">
          <strong>Minuta para validação.</strong> Os itens entre colchetes [ ] dependem de definição da profissional
          antes da publicação da versão final. Nenhuma informação foi inventada para preencher lacunas.
        </p>

        <div className="mt-6">
          <Bloco title="1. Responsável pelo tratamento">
            <p>
              O tratamento dos dados é realizado por <strong>Bruna Montenegro</strong> (OAB/RS 100.993), na condição
              de controladora dos dados. A Procreating Co. atua como operadora, responsável pelo desenvolvimento e pela
              infraestrutura da landing page. [Papéis, responsabilidades e contato do encarregado a confirmar com a
              profissional.]
            </p>
          </Bloco>

          <Bloco title="2. Quais dados são coletados">
            <p>O formulário coleta o mínimo necessário para o retorno do contato:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Nome completo;</li>
              <li>WhatsApp;</li>
              <li>Cidade e estado;</li>
              <li>Opcionalmente, situação profissional e o assunto desejado;</li>
              <li>Registro da ciência deste aviso (data e versão).</li>
            </ul>
            <p>
              Não são solicitados e-mail, CPF, documentos, dados financeiros, informações de saúde ou relatos
              detalhados neste momento. O formulário não funciona como repositório de documentos ou relatos jurídicos.
            </p>
          </Bloco>

          <Bloco title="3. Por que os dados são coletados e como são utilizados">
            <p>
              A finalidade é exclusivamente permitir o retorno do contato, realizado pela Bruna por meio do WhatsApp
              informado, para compreender a situação e indicar os próximos passos. Os dados não são utilizados para
              campanhas, listas de remarketing ou outras finalidades sem base e avaliação apropriadas.
            </p>
          </Bloco>

          <Bloco title="4. Fornecedores que processam os dados">
            <ul className="list-disc space-y-1 pl-5">
              <li>Supabase — banco de dados (armazenamento dos contatos);</li>
              <li>Resend — envio da notificação por e-mail à advogada;</li>
              <li>Vercel — hospedagem da landing page.</li>
            </ul>
          </Bloco>

          <Bloco title="5. Como os dados são protegidos">
            <p>
              Os registros ficam em tabela isolada, com acesso restrito ao servidor autorizado (chave de serviço) e
              proteção por Row Level Security — sem leitura pública. As chaves privadas não são expostas no navegador.
            </p>
          </Bloco>

          <Bloco title="6. Por quanto tempo os dados são mantidos">
            <p>
              Os dados são mantidos pelo período necessário ao atendimento do contato e às obrigações legais
              aplicáveis. [Período de retenção e procedimento de exclusão a definir com a profissional.]
            </p>
          </Bloco>

          <Bloco title="7. Direitos do titular">
            <p>
              Nos termos da Lei nº 13.709/2018 (LGPD), você pode solicitar confirmação de tratamento, acesso,
              correção, anonimização, portabilidade, eliminação e informações sobre o compartilhamento de seus dados,
              além de revogar o consentimento quando aplicável.
            </p>
          </Bloco>

          <Bloco title="8. Canal para exercício dos direitos">
            <p>
              As solicitações podem ser encaminhadas à responsável pelo tratamento. [Canal específico para exercício
              dos direitos — ex.: e-mail ou WhatsApp — a definir com a profissional.]
            </p>
          </Bloco>

          <Bloco title="9. Transferências internacionais">
            <p>
              Alguns fornecedores processam dados fora do Brasil (por exemplo, infraestrutura no Canadá e nos Estados
              Unidos). As transferências observam as salvaguardas e bases legais aplicáveis. [Detalhamento das
              salvaguardas a confirmar.]
            </p>
          </Bloco>

          <Bloco title="10. Cookies e ferramentas de mensuração">
            <p>
              Esta página poderá utilizar ferramentas de mensuração (por exemplo, Google Analytics) para métricas
              agregadas, sem envio de dados pessoais do formulário. [Ferramentas efetivamente ativadas, cookies e
              base legal a confirmar antes da ativação do tracking publicitário.]
            </p>
          </Bloco>
        </div>

        <p className="mt-8 border-t border-[#10100F]/10 pt-6 text-[13px] text-[#2B2925]/55">
          Versão da minuta: 2026-12-04. Documento sujeito a revisão e validação antes da publicação final.
        </p>
      </div>
    </div>
  );
}
