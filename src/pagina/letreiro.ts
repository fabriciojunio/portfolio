import { semMovimento, sorteio } from "./comum";

const FONTE = '900 200px "FJ Poster"';
const TELA_LARGA = 700;
const ENTRELINHA = 14;
const ESTICA_NO_MAXIMO = 1.7;
const QUEBRADA_MS = 620;
const CONSERTADA_MS = 900;

interface Tira { x: number; v: number; estado: "inteira" | "quebrada" | "consertada"; desde: number; desvio: number }
interface Opcoes { texto: string; cor: string; quebrada: string; consertada: string; altura: number; margem?: boolean; noTopo?: boolean; estica?: number; ritmo: number }

/**
 * Texto cortado em tiras horizontais. De tempos em tempos uma tira quebra,
 * é consertada e volta à cor normal. O cursor também quebra.
 */
export class Letreiro {
  private readonly ctx: CanvasRenderingContext2D;
  private tiras: Tira[] = [];
  private camadas: Record<Tira["estado"], HTMLCanvasElement> | null = null;
  private largura = 0;
  private alto = 0;
  private escala = 1;
  private inicio = 0;
  private passo = 1;
  private visivel = false;
  private pedido = 0;
  private ultimaQuebra = 0;

  constructor(private readonly tela: HTMLCanvasElement, private readonly op: Opcoes) {
    this.ctx = tela.getContext("2d")!;
    new ResizeObserver(() => this.montar()).observe(tela);
    new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; this.acordar(); }).observe(tela);
    let antes: number | null = null;
    const altura = (e: PointerEvent) => e.clientY - tela.getBoundingClientRect().top;
    tela.addEventListener("pointermove", (e) => {
      const dx = antes === null ? 0 : e.clientX - antes;
      antes = e.clientX;
      this.empurrar(altura(e), dx || sorteio(altura(e)) * 6);
    });
    tela.addEventListener("pointerleave", () => (antes = null));
    tela.addEventListener("pointerdown", (e) => {
      for (let k = -3; k < 4; k++) this.empurrar(altura(e) + k * this.passo, sorteio(k + performance.now()) * 60);
    });
    addEventListener("scroll", () => this.acordar(), { passive: true });
  }

  private montar(): void {
    const { clientWidth: W, clientHeight: H } = this.tela;
    if (!W || !H) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    [this.largura, this.alto, this.escala] = [W, H, d];
    this.tela.width = W * d;
    this.tela.height = H * d;
    const margem = this.op.margem ? Math.max(16, Math.min(56, W * 0.04)) : 0;

    this.ctx.font = FONTE;
    const m = this.ctx.measureText(this.op.texto);
    const altoDoTexto = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const fx = (W - margem * 2) / m.width;
    const fy = Math.min(H / (altoDoTexto + ENTRELINHA), fx * (this.op.estica ?? ESTICA_NO_MAXIMO));
    this.inicio = (H - altoDoTexto * fy) / 2;

    const pintar = (cor: string) => {
      const c = document.createElement("canvas");
      c.width = W * d;
      c.height = H * d;
      const x = c.getContext("2d")!;
      x.scale(d, d);
      x.fillStyle = cor;
      x.translate(margem, this.inicio);
      x.scale(fx, fy);
      x.font = FONTE;
      x.fillText(this.op.texto, 0, m.actualBoundingBoxAscent);
      return c;
    };
    this.camadas = { inteira: pintar(this.op.cor), quebrada: pintar(this.op.quebrada), consertada: pintar(this.op.consertada) };

    const quantas = Math.max(12, Math.round((altoDoTexto * fy) / (W >= TELA_LARGA ? this.op.altura : this.op.altura * 0.62)));
    this.passo = (altoDoTexto * fy) / quantas;
    this.tiras = Array.from({ length: quantas }, (_, i) => ({ x: 0, v: 0, estado: "inteira", desde: 0, desvio: sorteio(i + 3) }));
    this.desenhar();
    this.acordar();
  }

  private empurrar(y: number, dx: number): void {
    const tira = this.tiras[Math.floor((y - this.inicio) / this.passo)];
    if (!tira || semMovimento.matches) return;
    tira.estado = "quebrada";
    tira.desde = performance.now();
    tira.v += Math.max(-60, Math.min(60, dx)) * 0.55;
    this.acordar();
  }

  private acordar(): void {
    if (!this.pedido && this.visivel) this.pedido = requestAnimationFrame((t) => this.quadro(t));
  }

  private quadro(agora: number): void {
    this.pedido = 0;
    if (!this.visivel || !this.tiras.length) return;
    if (!semMovimento.matches && agora - this.ultimaQuebra > this.op.ritmo) {
      this.ultimaQuebra = agora;
      const i = Math.floor(Math.random() * this.tiras.length);
      const lado = Math.random() < 0.5 ? -1 : 1;
      for (const [k, tira] of this.tiras.slice(i, i + 3).entries()) {
        if (tira.estado === "inteira") Object.assign(tira, { estado: "quebrada", desde: agora + k * 60, v: lado * (14 + Math.random() * 22) });
      }
    }
    for (const t of this.tiras) this.mover(t, agora);
    this.desenhar();
    if (!semMovimento.matches) this.acordar();
  }

  private mover(t: Tira, agora: number): void {
    if (t.estado === "quebrada") {
      t.x += t.v;
      t.v *= 0.82;
      if (agora - t.desde > QUEBRADA_MS) Object.assign(t, { estado: "consertada", desde: agora });
      return;
    }
    t.v = (t.v - t.x * 0.09) * 0.76;
    t.x += t.v;
    if (t.estado === "consertada" && agora - t.desde > CONSERTADA_MS && Math.abs(t.x) < 0.4) Object.assign(t, { estado: "inteira", x: 0, v: 0 });
  }

  private desenhar(): void {
    if (!this.camadas) return;
    const { ctx, largura: W, alto: H, escala: d } = this;
    ctx.clearRect(0, 0, W * d, H * d);
    const r = this.tela.getBoundingClientRect();
    const meio = innerHeight / 2 - (r.top + r.height / 2);
    let espalha = 0;
    if (!semMovimento.matches) {
      espalha = this.op.noTopo
        ? Math.max(0, -r.top) / r.height
        : Math.max(0, Math.abs(meio) / innerHeight - 0.28) * Math.sign(meio);
    }
    this.tiras.forEach((t, i) => {
      const y = Math.round((this.inicio + i * this.passo) * d);
      const alto = Math.round((this.inicio + (i + 1) * this.passo) * d) - y;
      const x = (t.x + espalha * t.desvio * W * 1.15) * d;
      ctx.drawImage(this.camadas![t.estado], 0, y, W * d, alto, x, y, W * d, alto);
    });
  }
}
