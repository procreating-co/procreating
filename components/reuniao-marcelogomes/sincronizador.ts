import { valorValido, type Leitura, type Registros } from "./estado";

export type { Leitura };

/**
 * Salvamento dos registros da EQUIPE, com fila. A alteração aparece na hora, entra na fila e só vira "Salvo" quando a API
 * confirma o commit. Se a gravação falha, a fila permanece, o erro fica visível e há nova tentativa
 * automática. O localStorage guarda SOMENTE a fila não confirmada (contingência contra fechar a aba
 * sem conexão); a fonte definitiva é sempre o banco.
 */
export type Situacao = "salvo" | "salvando" | "erro" | "expirada";
/** `leitura` é a última vinda do banco; `estado` já inclui o que ainda está na fila daqui. */
export type Retrato = { estado: Registros; leitura: Leitura; situacao: Situacao; salvoEm: number | null };
export type Resposta = "ok" | "expirada" | "erro";

type Pendente = { valor: unknown; em: number };
type Armazem = Pick<Storage, "getItem" | "setItem" | "removeItem"> & { chaves: () => string[] };
export type Transporte = {
  enviar: (itens: Registros, encerrando: boolean) => Promise<Resposta>;
  buscar: () => Promise<Leitura | "expirada" | "erro">;
};

const PREFIXO = "pc.reuniao.getesp.fila.";
const ESPERAS_MS = [2_000, 5_000, 10_000, 20_000, 30_000];

export class Sincronizador {
  private retrato: Retrato;
  private fila = new Map<string, Pendente>();
  private ouvintes = new Set<() => void>();
  private agendado: ReturnType<typeof setTimeout> | null = null;
  private enviando = false;
  private falhas = 0;
  /** Muda a cada edição/gravação: uma leitura iniciada antes disso está velha e é descartada. */
  private geracao = 0;
  /** Última leitura pedida: se outra começou ou chegou depois, a antiga é descartada. */
  private pedido = 0;
  private chaveFila = PREFIXO + Math.random().toString(36).slice(2);

  constructor(private inicial: Leitura, private transporte: Transporte, private armazem: Armazem | null = null) {
    this.retrato = { estado: inicial.estado, leitura: inicial, situacao: "salvo", salvoEm: null };
  }

  assinar = (f: () => void) => {
    this.ouvintes.add(f);
    return () => void this.ouvintes.delete(f);
  };
  ler = () => this.retrato;
  temPendencias = () => this.fila.size > 0;

  private publicar(mudanca: Partial<Retrato>) {
    this.retrato = { ...this.retrato, ...mudanca };
    this.ouvintes.forEach((f) => f());
  }

  /** Recupera alterações que não chegaram ao banco, salvo se outro dispositivo gravou depois delas. */
  restaurar() {
    if (!this.armazem) return;
    try {
      for (const k of this.armazem.chaves().filter((c) => c.startsWith(PREFIXO) && c !== this.chaveFila)) {
        const salvos = JSON.parse(this.armazem.getItem(k) ?? "{}") as Record<string, Pendente>;
        for (const [chave, p] of Object.entries(salvos)) {
          if (valorValido(chave, p.valor) && p.em > (this.inicial.atualizado[chave] ?? 0) && p.em > (this.fila.get(chave)?.em ?? 0)) this.fila.set(chave, p);
        }
        this.armazem.removeItem(k);
      }
    } catch {
      // armazenamento bloqueado ou corrompido: segue só com o banco
    }
    if (!this.fila.size) return;
    this.guardarFila();
    this.publicar({ estado: this.comFila(this.retrato.estado), situacao: "salvando" });
    this.agendar(0);
  }

  private guardarFila() {
    try {
      if (this.fila.size) this.armazem?.setItem(this.chaveFila, JSON.stringify(Object.fromEntries(this.fila)));
      else this.armazem?.removeItem(this.chaveFila);
    } catch {
      // sem contingência local; a gravação no banco continua normalmente
    }
  }

  private comFila(base: Registros): Registros {
    const r = { ...base };
    for (const [k, { valor }] of this.fila) {
      if (valor === null) delete r[k];
      else r[k] = valor;
    }
    return r;
  }

  /** Registra valores (null = limpar). Devolve false, sem alterar nada, se algum for inválido. */
  definir(itens: Registros, esperaMs = 150): boolean {
    if (!Object.entries(itens).every(([k, v]) => valorValido(k, v))) return false;
    const em = Date.now();
    for (const [k, valor] of Object.entries(itens)) this.fila.set(k, { valor, em });
    this.geracao += 1;
    this.guardarFila();
    const situacao = this.retrato.situacao === "expirada" ? "expirada" : "salvando";
    this.publicar({ estado: this.comFila(this.retrato.estado), situacao });
    if (situacao !== "expirada") this.agendar(esperaMs);
    return true;
  }

  private agendar(ms: number) {
    if (this.agendado) clearTimeout(this.agendado);
    this.agendado = setTimeout(() => void this.enviarFila(), ms);
  }

  tentarAgora = () => {
    this.falhas = 0;
    if (this.fila.size) this.publicar({ situacao: "salvando" });
    this.agendar(0);
  };

  async enviarFila() {
    if (this.agendado) clearTimeout(this.agendado);
    this.agendado = null;
    if (this.enviando || !this.fila.size) return;
    this.enviando = true;
    const lote = new Map([...this.fila].slice(0, 200));
    const r = await this.transporte.enviar(this.valores(lote), false).catch((): Resposta => "erro");
    this.enviando = false;
    this.geracao += 1;
    if (r === "ok") {
      this.falhas = 0;
      // só sai da fila o que não foi editado de novo durante o envio
      for (const [k, p] of lote) if (this.fila.get(k) === p) this.fila.delete(k);
      this.guardarFila();
      if (this.fila.size) this.agendar(0);
      else this.publicar({ situacao: "salvo", salvoEm: Date.now() });
    } else if (r === "expirada") {
      this.publicar({ situacao: "expirada" });
    } else {
      this.publicar({ situacao: "erro" });
      this.agendar(ESPERAS_MS[Math.min(this.falhas, ESPERAS_MS.length - 1)]);
      this.falhas += 1;
    }
  }

  /** Aba fechando: última tentativa em segundo plano. Sem confirmação, então a fila local permanece. */
  despedir() {
    if (this.fila.size && this.retrato.situacao !== "expirada") void this.transporte.enviar(this.valores(this.fila), true).catch(() => {});
  }

  private valores(m: Map<string, Pendente>): Registros {
    return Object.fromEntries([...m].map(([k, p]) => [k, p.valor]));
  }

  /** Traz o que outros dispositivos e o cliente gravaram, sem tocar no que ainda está na fila daqui. */
  async atualizar() {
    if (this.retrato.situacao === "expirada") return;
    const g = this.geracao;
    const n = ++this.pedido;
    const r = await this.transporte.buscar().catch(() => "erro" as const);
    if (r === "erro" || n !== this.pedido) return;
    if (r === "expirada") return this.publicar({ situacao: "expirada" });
    this.receber(r, g);
  }

  /** Aplica uma leitura do banco; `g` é a geração em que ela foi pedida. */
  receber(r: Leitura, g = -1) {
    this.pedido += 1;
    // respostas, etapas e aprovações não passam pela fila daqui: sempre podem ser renovadas
    const estado = g === this.geracao && !this.enviando && !this.fila.size ? r.estado : this.retrato.estado;
    if (JSON.stringify([r, estado]) !== JSON.stringify([this.retrato.leitura, this.retrato.estado])) this.publicar({ leitura: r, estado });
  }
}
