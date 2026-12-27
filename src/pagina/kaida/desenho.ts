import folha from "./folha.json";
import { ALTURA, LARGURA, MAPA, PISO, VIDA_DO_JAVALI, type Javali, type Mundo } from "./mundo";

/** Pixels por tile na arte original. A tela é desenhada nesse tamanho e ampliada pelo CSS. */
export const TILE = 16;
export const ALTURA_VISIVEL = 15;

type Peca = keyof typeof folha;

const QUADROS_POR_SEGUNDO = 14;
const CASAS = [5, 25, 44, 62, 76];
const FUNDO = "#14211f";

/** Sorteio fixo: o cenário sai variado, mas igual em toda visita. */
const acaso = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const ARVORES = Array.from({ length: 8 }, (_, i) => ({ x: 12 * i + acaso(i) * 7, tamanho: 0.55 + acaso(i + 40) * 0.35 }));
const ARBUSTOS = Array.from({ length: 24 }, (_, i) => ({ x: 4 * i + acaso(i + 90) * 3, tamanho: 0.3 + acaso(i + 130) * 0.22, cogumelo: acaso(i + 170) < 0.3 }));
const VAGALUMES = Array.from({ length: 24 }, (_, i) => ({ x: acaso(i + 210) * LARGURA, y: PISO + 1.5 + acaso(i + 250) * 6, fase: acaso(i + 290) * 6 }));

export class Desenho {
  private readonly c: CanvasRenderingContext2D;
  private camera = { x: 0, y: 0 };
  private tempo = 0;

  constructor(private readonly tela: HTMLCanvasElement, private readonly arte: HTMLImageElement) {
    this.c = tela.getContext("2d")!;
  }

  ajustar(): void {
    const proporcao = this.tela.clientWidth / Math.max(1, this.tela.clientHeight);
    this.tela.height = ALTURA_VISIVEL * TILE;
    this.tela.width = Math.round(this.tela.height * proporcao);
  }

  /** A câmera segue a Kaida com atraso e nunca mostra fora do mapa. */
  private seguir(mundo: Mundo, dt: number): void {
    const largura = this.tela.width / TILE;
    const alvoX = Math.min(LARGURA - largura, Math.max(0, mundo.kaida.x - largura / 2));
    const alvoY = Math.min(ALTURA - ALTURA_VISIVEL, Math.max(0, mundo.kaida.y + 1.5 - ALTURA_VISIVEL / 2));
    const quanto = dt ? 1 - Math.exp(-dt / 0.12) : 1;
    this.camera.x += (alvoX - this.camera.x) * quanto;
    this.camera.y += (alvoY - this.camera.y) * quanto;
  }

  quadro(mundo: Mundo, dt: number): void {
    this.tempo += dt;
    this.seguir(mundo, dt);
    const { c, tela } = this;
    c.imageSmoothingEnabled = false;
    c.fillStyle = FUNDO;
    c.fillRect(0, 0, tela.width, tela.height);
    this.mata(0.16, 60, 0.35);
    this.mata(0.4, 0, 0.7);
    for (const arvore of ARVORES) this.peca("arvore", arvore.x, PISO - 0.5, { tamanho: arvore.tamanho });
    for (const x of CASAS) this.peca("casa", x, PISO);
    for (const moita of ARBUSTOS) {
      if (!moita.cogumelo) this.peca("arbusto", moita.x, PISO - 0.15, { tamanho: moita.tamanho });
    }
    this.chao();
    for (const x of mundo.descansos) this.peca("tocha", x, PISO);
    this.peca("laje", mundo.laje.x, mundo.laje.y - 1);
    for (const item of mundo.itens) {
      if (item.pego) continue;
      const flutua = item.y + Math.sin(this.tempo * 3 + item.x) * 0.08 - 0.5;
      this.peca(({ moeda: "medalhao", impulso: "lumen", fragmento: "lumen", vida: "frasco" } as const)[item.tipo], item.x, flutua);
    }
    for (const javali of mundo.javalis) this.javali(javali);
    this.kaida(mundo);
    for (const moita of ARBUSTOS) if (moita.cogumelo) this.peca("cogumelos", moita.x, PISO - 0.15, { tamanho: 0.7 });
    this.vagalumes();
  }

  private mata(fator: number, desvio: number, opacidade: number): void {
    const [x, y, largura, altura] = folha.mata;
    const { c, tela } = this;
    c.globalAlpha = opacidade;
    const inicio = -((this.camera.x * TILE * fator + desvio) % largura);
    for (let px = inicio; px < tela.width; px += largura) {
      c.drawImage(this.arte, x, y, largura, altura, Math.round(px), tela.height - altura - TILE, largura, altura);
    }
    c.globalAlpha = 1;
  }

  private chao(): void {
    const de = Math.floor(this.camera.x);
    const ate = Math.min(LARGURA - 1, de + Math.ceil(this.tela.width / TILE));
    MAPA.forEach((texto, linha) => {
      for (let coluna = de; coluna <= ate; coluna++) {
        const letra = texto[coluna];
        if (letra !== "#" && letra !== "=") continue;
        const enterrado = letra === "#" && MAPA[linha - 1][coluna] === "#";
        this.peca(enterrado ? "miolo" : "topo", coluna + 0.5, ALTURA - 1 - linha);
      }
    });
  }

  private kaida({ kaida: k }: Mundo): void {
    if (k.invulneravel > 0 && Math.floor(k.invulneravel * 12) % 2) return;
    const emLaco = (peca: Peca, velocidade: number, de = 0, quantos = folha[peca][4]) =>
      [peca, de + (Math.floor(k.tempo * velocidade) % quantos)] as const;
    const umaVez = (peca: Peca, velocidade: number, de: number, ate: number) =>
      [peca, Math.min(ate, de + Math.floor(k.tempo * velocidade))] as const;
    const [peca, quadro] = {
      parada: () => emLaco("parada", 8),
      corrida: () => emLaco("corrida", QUADROS_POR_SEGUNDO),
      pulo: () => umaVez("ar", QUADROS_POR_SEGUNDO, 2, 7),
      queda: () => emLaco("ar", 10, 8, 6),
      impulso: () => emLaco("ar", 16, 5, 2),
      golpe: () => umaVez("golpe", 28, 0, 7),
      ferida: () => umaVez("queda", 10, 0, 1),
      morta: () => umaVez("queda", 10, 0, 7),
    }[k.estado]();
    this.peca(peca, k.x, k.y, { quadro, espelhado: k.lado < 0 });
  }

  private javali(j: Javali): void {
    const peca = j.ferido > 0 ? "javaliFerido"
      : j.fase === "investindo" ? "javaliCorrendo"
        : j.fase === "rondando" ? "javaliAndando" : "javaliParado";
    const quadro = Math.floor(this.tempo * (j.fase === "investindo" ? 14 : 8)) % folha[peca][4];
    this.peca(peca, j.x, PISO, { quadro, espelhado: j.lado > 0 });
    if (j.vida < VIDA_DO_JAVALI && j.vida > 0) this.vidaDoJavali(j);
  }

  /** Depois do primeiro golpe, mostra quantos ainda faltam. */
  private vidaDoJavali(j: Javali): void {
    const px = Math.round((j.x - this.camera.x) * TILE) - VIDA_DO_JAVALI * 4;
    const py = Math.round(this.tela.height - (PISO + 2.1 - this.camera.y) * TILE);
    for (let i = 0; i < VIDA_DO_JAVALI; i++) {
      this.c.fillStyle = i < j.vida ? "#f03a3f" : "#383838";
      this.c.fillRect(px + i * 8, py, 6, 3);
    }
  }

  private vagalumes(): void {
    this.c.fillStyle = "#ffe680";
    for (const { x, y, fase } of VAGALUMES) {
      this.c.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(this.tempo + fase));
      const px = (x + Math.sin(this.tempo * 0.5 + fase) - this.camera.x) * TILE;
      const py = this.tela.height - (y + Math.cos(this.tempo * 0.7 + fase) * 0.5 - this.camera.y) * TILE;
      this.c.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
    this.c.globalAlpha = 1;
  }

  /** Desenha uma peça da folha com os pés em (x, y), em tiles. */
  private peca(nome: Peca, x: number, y: number, { quadro = 0, espelhado = false, tamanho = 1 } = {}): void {
    const [ox, oy, largura, altura, , pes] = folha[nome];
    const w = largura * tamanho;
    const px = Math.round((x - this.camera.x) * TILE - w / 2);
    if (px > this.tela.width || px + w < 0) return;
    const py = Math.round(this.tela.height - (y - this.camera.y) * TILE - pes * tamanho);
    const { c } = this;
    c.save();
    c.translate(espelhado ? px + w : px, py);
    if (espelhado) c.scale(-1, 1);
    c.drawImage(this.arte, ox + quadro * largura, oy, largura, altura, 0, 0, w, altura * tamanho);
    c.restore();
  }
}
