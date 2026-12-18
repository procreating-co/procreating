/**
 * CONFIGURAÇÃO ÚNICA do site do táxi (`/site/taxi`).
 *
 * Tudo o que for `null` (ou lista vazia) ainda NÃO foi confirmado pelo profissional: a página mostra
 * "a confirmar" no lugar e não afirma nada. Ao preencher um campo, ele aparece no site, no FAQ, nos
 * dados estruturados e no formulário, sem mexer em nenhum componente.
 *
 * Regras de conteúdo:
 *  · nunca chamar o veículo de "adaptado" nem citar rampa, elevador ou plataforma sem confirmação;
 *  · cases e depoimentos só com autorização por escrito de quem conta a história;
 *  · nada de diagnóstico ou dado médico no formulário.
 */

/** Uma foto real, já em `public/` (ex.: "/images/site-taxi/veiculo-lateral.jpg"). */
export type Foto = { src: string; alt: string };

export type Recurso = { nome: string; detalhe: string };

export type Case = {
  titulo: string;
  historia: string;
  contexto: string;
  solucao: string;
  foto: Foto | null;
  /** Só com autorização por escrito. */
  depoimento: { texto: string; autor: string } | null;
};

export type Profissional = {
  /** Nome do motorista, como ele quer ser chamado. */
  nome: string | null;
  /** Só dígitos com DDI e DDD, ex.: "5551999999999". */
  whatsapp: string | null;
  /** Só dígitos com DDI e DDD, para o link de ligação. */
  telefone: string | null;
  cidadeBase: string | null;
  /** Ex.: "RS". */
  estado: string | null;
  regioes: string[];
  /** Ex.: "Viagens intermunicipais sob consulta". Só o que for confirmado. */
  deslocamentos: string[];
  /** Ex.: "24 horas". */
  antecedencia: string | null;
  /** true / false quando confirmado. */
  acompanhante: boolean | null;
  recorrente: boolean | null;
  pagamento: string[];
  /** Ex.: alvará, cadastro na prefeitura, cursos. Só verificados. */
  credenciais: string[];
  biografia: {
    foto: Foto | null;
    historia: string | null;
    experiencia: string | null;
    motivacao: string | null;
    filosofia: string | null;
  };
  veiculo: {
    modelo: string | null;
    fotos: { externa: Foto | null; interna: Foto | null; acesso: Foto | null };
    /** Como se entra no carro: altura do banco, abertura das portas etc. */
    acesso: string | null;
    /** Espaço para passageiros, cadeira de rodas dobrável, malas. */
    espaco: string | null;
    /** Apenas recursos que existem de fato no carro. */
    recursos: Recurso[];
  };
  cases: Case[];
};

export const TAXI: Profissional = {
  nome: null,
  whatsapp: null,
  telefone: null,
  cidadeBase: null,
  estado: null,
  regioes: [],
  deslocamentos: [],
  antecedencia: null,
  acompanhante: null,
  recorrente: null,
  pagamento: [],
  credenciais: [],
  biografia: { foto: null, historia: null, experiencia: null, motivacao: null, filosofia: null },
  veiculo: {
    modelo: null,
    fotos: { externa: null, interna: null, acesso: null },
    acesso: null,
    espaco: null,
    recursos: [],
  },
  cases: [],
};

export const ROTA = "/site/taxi";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

/** O Google só indexa quando nome, contato e cidade estiverem confirmados. */
export const pronto = (t: Profissional = TAXI) => Boolean(t.nome && (t.whatsapp || t.telefone) && t.cidadeBase);

export const A_CONFIRMAR = "A confirmar";

// ───────────────────────────── Formulário → WhatsApp ─────────────────────────────

export type Pedido = { origem: string; destino: string; data: string; horario: string; observacoes: string };

const dataBr = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Mensagem estruturada que o passageiro envia. Sem campos médicos. */
export function montarMensagem(p: Pedido, nome: string | null = TAXI.nome) {
  const linhas = [
    `Olá${nome ? `, ${nome}` : ""}! Gostaria de agendar uma corrida.`,
    "",
    `Origem: ${p.origem.trim()}`,
    `Destino: ${p.destino.trim()}`,
    `Data: ${dataBr(p.data)}`,
    `Horário: ${p.horario}`,
  ];
  const obs = p.observacoes.trim();
  if (obs) linhas.push("", `Observações: ${obs}`);
  return linhas.join("\n");
}

export const linkWhatsapp = (mensagem: string, numero: string | null = TAXI.whatsapp) =>
  numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : null;

export const linkTelefone = (numero: string | null = TAXI.telefone) => (numero ? `tel:+${numero}` : null);

/** "5551999999999" → "(51) 99999-9999". */
export function telefoneLegivel(numero: string) {
  const d = numero.replace(/^55/, "");
  const m = /^(\d{2})(\d{4,5})(\d{4})$/.exec(d);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : numero;
}

export const MENSAGEM_PADRAO = "Olá! Gostaria de agendar uma corrida.";
