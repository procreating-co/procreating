import { PERGUNTAS_IDS, TEXTO_MAX, type LeituraCliente } from "./portal";

/**
 * Salvamento automático das RESPOSTAS do cliente. Regras:
 *  - cada tecla vai na hora para a fila local (localStorage), que sobrevive a fechar a página;
 *  - "salvo" só aparece depois que o banco confirma a gravação;
 *  - cada envio leva a versão sobre a qual a pessoa escreveu. Se outro aparelho gravou depois, o banco
 *    recusa e as duas versões são mostradas: nada é sobrescrito em silêncio;
 *  - `origem` + `seq` identificam a aba e a ordem, para que um envio atrasado dela mesma não seja
 *    confundido com outro aparelho nem desfaça o texto mais recente.
 */
export type SituacaoResposta = "salvo" | "salvando" | "offline" | "erro" | "expirada" | "conflito" | "encerrado";
export type Conflito = { texto: string; versao: number; em: number };
export type RetratoRespostas = {
  leitura: LeituraCliente;
  /** O que está na tela: banco + alterações ainda não confirmadas. */
  textos: Record<string, { texto: string }>;
  pendentes: ReadonlySet<string>;
  conflitos: Record<string, Conflito>;
  situacao: SituacaoResposta;
  salvoEm: number | null;
  /** Se falso, o navegador não deixa guardar neste aparelho: é preciso manter a página aberta. */
  guardadoLocal: boolean;
};

export type ItemEnvio = { id: string; texto: string; base: number; origem: string; seq: number };
type ItemRetorno = { situacao: "ok"; versao: number; em: number } | ({ situacao: "conflito" } & Conflito);
export type RetornoEnvio = { situacao: "ok"; itens: Record<string, ItemRetorno> } | { situacao: "expirada" | "offline" | "erro" | "encerrado" };
export type TransporteRespostas = {
  enviar: (itens: ItemEnvio[]) => Promise<RetornoEnvio>;
  buscar: () => Promise<LeituraCliente | "expirada" | "erro">;
};
type Armazem = Pick<Storage, "getItem" | "setItem" | "removeItem"> & { chaves: () => string[] };

const PREFIXO = "pc.portal.getesp.respostas.";
const ESPERAS_MS = [2_000, 5_000, 10_000, 20_000, 30_000];
export const ESPERA_DIGITACAO_MS = 800;
const LOTE_MAX = 20;

const pendenteValido = (id: string, p: unknown): p is ItemEnvio => {
  const x = p as ItemEnvio | null;
  return PERGUNTAS_IDS.includes(id) && typeof x?.texto === "string" && x.texto.length <= TEXTO_MAX && Number.isInteger(x.base) && typeof x.origem === "string" && Number.isFinite(x.seq);
};

export class FilaRespostas {
  private retrato: RetratoRespostas;
  private fila = new Map<string, ItemEnvio>();
  private conflitos = new Map<string, Conflito>();
  private ouvintes = new Set<() => void>();
  private agendado: ReturnType<typeof setTimeout> | null = null;
  private enviando = false;
  private falhas = 0;
  private seq = 0;
  /** Última leitura pedida: uma mais antiga que chegue depois é descartada. */
  private pedido = 0;
  private origem = Math.random().toString(36).slice(2) + Date.now().toString(36);

  constructor(inicial: LeituraCliente, private transporte: TransporteRespostas, private armazem: Armazem | null = null) {
    this.retrato = { leitura: inicial, textos: inicial.respostas, pendentes: new Set(), conflitos: {}, situacao: "salvo", salvoEm: null, guardadoLocal: true };
  }

  assinar = (f: () => void) => {
    this.ouvintes.add(f);
    return () => void this.ouvintes.delete(f);
  };
  ler = () => this.retrato;
  temPendencias = () => this.fila.size > 0;
  private get encerrado() {
    return this.retrato.leitura.etapas.diagnostico.status === "concluida";
  }

  private publicar(mudanca: Partial<RetratoRespostas> = {}) {
    const r = { ...this.retrato, ...mudanca };
    const textos: RetratoRespostas["textos"] = { ...r.leitura.respostas };
    for (const [id, p] of this.fila) textos[id] = { texto: p.texto };
    this.retrato = { ...r, textos, pendentes: new Set(this.fila.keys()), conflitos: Object.fromEntries(this.conflitos) };
    this.ouvintes.forEach((f) => f());
  }

  private guardar(): boolean {
    try {
      if (this.fila.size) this.armazem?.setItem(PREFIXO + this.origem, JSON.stringify(Object.fromEntries(this.fila)));
      else this.armazem?.removeItem(PREFIXO + this.origem);
      return this.armazem !== null;
    } catch {
      return false;
    }
  }

  /** Recupera o que foi digitado e não chegou ao banco (aba fechada, sem internet). */
  restaurar() {
    const lidas: string[] = [];
    try {
      for (const k of this.armazem?.chaves() ?? []) {
        if (!k.startsWith(PREFIXO) || k === PREFIXO + this.origem) continue;
        lidas.push(k);
        for (const [id, p] of Object.entries(JSON.parse(this.armazem!.getItem(k) ?? "{}") as Record<string, unknown>)) {
          if (!pendenteValido(id, p) || p.seq <= (this.fila.get(id)?.seq ?? 0)) continue;
          if (this.retrato.leitura.respostas[id]?.texto === p.texto) continue;
          this.fila.set(id, { ...p, id });
        }
      }
    } catch {
      // armazenamento bloqueado ou corrompido: segue com o banco
    }
    // só descarta as filas antigas depois que tudo estiver guardado na fila desta aba
    if (this.guardar()) for (const k of lidas) this.armazem!.removeItem(k);
    if (!this.fila.size) return;
    if (this.encerrado) return this.publicar({ situacao: "encerrado" });
    this.publicar({ situacao: "salvando" });
    this.agendar(0);
  }

  definir(id: string, texto: string) {
    if (this.encerrado || !PERGUNTAS_IDS.includes(id)) return;
    const antes = this.fila.get(id);
    this.seq = Math.max(Date.now(), this.seq + 1);
    this.fila.set(id, {
      id,
      texto: texto.slice(0, TEXTO_MAX),
      base: antes?.base ?? this.retrato.leitura.respostas[id]?.versao ?? 0,
      origem: antes?.origem ?? this.origem,
      seq: this.seq,
    });
    const guardadoLocal = this.guardar();
    const { situacao } = this.retrato;
    // sem conexão continua "sem conexão" até uma confirmação: digitar não muda isso
    this.publicar({ guardadoLocal, situacao: situacao === "expirada" || situacao === "offline" || situacao === "erro" ? situacao : "salvando" });
    if (situacao !== "expirada" && !(this.falhas && this.agendado)) this.agendar(ESPERA_DIGITACAO_MS);
  }

  /** Conflito entre aparelhos: a pessoa escolhe. */
  resolver(id: string, escolha: "esta" | "outra") {
    const c = this.conflitos.get(id);
    const p = this.fila.get(id);
    if (!c || !p) return;
    this.conflitos.delete(id);
    if (escolha === "esta") this.fila.set(id, { ...p, base: c.versao, origem: this.origem, seq: (this.seq = Math.max(Date.now(), this.seq + 1)) });
    else {
      this.fila.delete(id);
      this.receber(id, c);
    }
    this.guardar();
    this.publicar({ situacao: this.aEnviar().length ? "salvando" : this.conflitos.size ? "conflito" : "salvo" });
    this.agendar(0);
  }

  private receber(id: string, r: { texto: string; versao: number; em: number }) {
    const { leitura } = this.retrato;
    if (r.versao < (leitura.respostas[id]?.versao ?? 0)) return;
    this.retrato = { ...this.retrato, leitura: { ...leitura, respostas: { ...leitura.respostas, [id]: { texto: r.texto, versao: r.versao, em: r.em } } } };
  }

  private aEnviar = () => [...this.fila.values()].filter((p) => !this.conflitos.has(p.id)).slice(0, LOTE_MAX);

  private agendar(ms: number) {
    if (this.agendado) clearTimeout(this.agendado);
    this.agendado = setTimeout(() => void this.enviar(), ms);
  }

  /** Saiu do campo, voltou a internet ou a pessoa pediu: não espera a pausa da digitação. */
  enviarAgora = () => {
    if (!this.aEnviar().length || this.retrato.situacao === "expirada") return;
    this.falhas = 0;
    this.agendar(0);
  };

  async enviar() {
    if (this.agendado) clearTimeout(this.agendado);
    this.agendado = null;
    const lote = this.aEnviar();
    if (this.enviando || !lote.length) return;
    this.enviando = true;
    const r = await this.transporte.enviar(lote).catch((): RetornoEnvio => ({ situacao: "offline" }));
    this.enviando = false;
    if (r.situacao === "ok") {
      this.falhas = 0;
      for (const p of lote) {
        const x = r.itens[p.id];
        const atual = this.fila.get(p.id);
        if (!x || !atual) continue;
        if (x.situacao === "conflito") {
          this.conflitos.set(p.id, { texto: x.texto, versao: x.versao, em: x.em });
          continue;
        }
        this.receber(p.id, { texto: p.texto, versao: x.versao, em: x.em });
        if (atual === p) this.fila.delete(p.id);
        else this.fila.set(p.id, { ...atual, base: x.versao }); // continuou digitando durante o envio
      }
      const guardadoLocal = this.guardar();
      if (this.aEnviar().length) {
        this.publicar({ guardadoLocal, situacao: "salvando" });
        this.agendar(ESPERA_DIGITACAO_MS / 2);
      } else this.publicar({ guardadoLocal, situacao: this.conflitos.size ? "conflito" : "salvo", salvoEm: Date.now() });
    } else if (r.situacao === "expirada" || r.situacao === "encerrado") {
      this.publicar({ situacao: r.situacao });
      if (r.situacao === "encerrado") void this.atualizar();
    } else {
      this.publicar({ situacao: r.situacao });
      this.agendar(ESPERAS_MS[Math.min(this.falhas, ESPERAS_MS.length - 1)]);
      this.falhas += 1;
    }
  }

  /** Página indo para segundo plano ou fechando: envia já, sem esperar. A fila local só sai com confirmação. */
  despedir = () => {
    const lote = this.aEnviar();
    if (!lote.length || this.retrato.situacao === "expirada") return;
    if (this.enviando) void this.transporte.enviar(lote).catch(() => {});
    else void this.enviar();
  };

  /** Traz respostas de outros aparelhos e etapas liberadas, sem tocar no que ainda não foi confirmado. */
  async atualizar() {
    if (this.retrato.situacao === "expirada") return;
    const n = ++this.pedido;
    const r = await this.transporte.buscar().catch(() => "erro" as const);
    if (r === "erro" || n !== this.pedido) return;
    if (r === "expirada") return this.publicar({ situacao: "expirada" });
    const atuais = this.retrato.leitura.respostas;
    const respostas = { ...r.respostas };
    // leitura iniciada antes de uma gravação chega velha: vale sempre a maior versão
    for (const [id, a] of Object.entries(atuais)) if (a.versao > (respostas[id]?.versao ?? 0)) respostas[id] = a;
    const leitura = { ...r, respostas };
    if (JSON.stringify(leitura) === JSON.stringify(this.retrato.leitura)) return;
    const reabriu = this.encerrado && r.etapas.diagnostico.status !== "concluida";
    this.publicar({ leitura });
    if (reabriu && this.fila.size) {
      this.publicar({ situacao: "salvando" });
      this.agendar(0);
    } else if (this.encerrado && this.fila.size) this.publicar({ situacao: "encerrado" });
  }
}
