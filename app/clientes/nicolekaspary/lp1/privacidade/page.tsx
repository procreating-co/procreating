import type { Metadata } from "next";
import { CONTATO, MARCA } from "@/components/site-nicolekaspary/content";

export const metadata: Metadata = {
  title: { absolute: `Política de privacidade | ${MARCA.nome}` },
  description: `Como o site de ${MARCA.nome} trata informações de navegação e de agendamento.`,
  robots: { index: false, follow: false },
};

/**
 * Política de privacidade — VERSÃO PRELIMINAR, sem revisão jurídica.
 * Pendências: identificação do controlador (nome/CPF ou CNPJ), canal oficial de contato,
 * ferramentas de analytics efetivamente instaladas. Ver docs/nicolekaspary/GUIA.md.
 */
export default function PrivacidadePage() {
  const contato = CONTATO.email;
  return (
    <div className="nk nk-light" style={{ background: "var(--nk-paper)" }}>
      <main className="nk-legal nk-wrap">
        <a className="nk-link" href={MARCA.rota}>
          <span className="nk-u">← {MARCA.nome}</span>
        </a>
        <h1 className="nk-display">Privacidade.</h1>
        {MARCA.emAprovacao && (
          <p className="nk-notice nk-caption">
            Versão preliminar em validação. Este texto ainda não passou por revisão jurídica e será atualizado antes da publicação definitiva do site.
          </p>
        )}
        <div className="nk-body">
          <p>
            Este site apresenta o trabalho de {MARCA.nome}, {MARCA.descritor.toLowerCase()}, e permite agendar uma reunião de
            apresentação dos serviços. Esta página explica quais informações podem ser tratadas e com qual finalidade.
          </p>

          <h2>Informações de agendamento</h2>
          <p>
            O agendamento de reuniões é realizado pelo Calendly, ferramenta externa de agendamento. Ao agendar, as informações
            que informas no formulário (como nome, e-mail, telefone e detalhes do casamento) são tratadas pelo Calendly e
            disponibilizadas a {MARCA.nome} exclusivamente para organizar a reunião e o atendimento. O tratamento realizado pelo
            Calendly segue a política de privacidade da própria ferramenta.
          </p>
          <p>Este site não armazena essas informações em banco de dados próprio.</p>

          <h2>Informações de navegação</h2>
          <p>
            Podemos utilizar ferramentas de medição de audiência para entender, de forma agregada, como o site é utilizado (por
            exemplo, quais seções são visitadas e quantas reuniões são agendadas). Nenhum dado pessoal informado no agendamento é
            enviado a essas ferramentas.
          </p>

          <h2>Teus direitos</h2>
          <p>
            Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), podes solicitar acesso, correção ou exclusão das
            tuas informações pessoais
            {contato ? (
              <>
                {" "}
                pelo e-mail <a href={`mailto:${contato}`}>{contato}</a>.
              </>
            ) : (
              " pelos canais oficiais de contato de " + MARCA.nome + "."
            )}
          </p>

          <h2>Atualizações</h2>
          <p>Esta política pode ser atualizada para refletir mudanças no site ou nas ferramentas utilizadas.</p>
        </div>
      </main>
    </div>
  );
}
