/**
 * A Orla da Vila, primeira região do Kaida, com as mesmas regras do jogo.
 *
 * O mapa, a física e o javali vêm do projeto em Unity: SceneBuilder.cs,
 * PrefabBuilder.cs, PlayerController.cs e BoarEnemy.cs. Uma unidade é um tile, o
 * eixo Y sobe, a posição de cada corpo fica nos pés e o passo é o da física do
 * Unity. Aqui não há desenho nem teclado, então tudo pode ser testado sozinho.
 */

export const MAPA = [
  "................................................................................................",
  "................................................................................................",
  "................................................................................................",
  "................................................................................................",
  "................................................................................................",
  "................................................................................................",
  "................................................................................................",
  "..................oooNooo..............................................ooooo....................",
  "..................=======..............................................=====....................",
  "................................................................................................",
  "..............ooooooo...................L........................ooooooo.............ooooo......",
  "..............=======.........=======............................=======.............=====......",
  "................................................................................................",
  "..........oooFooo.........................................ooooooo...............................",
  "..........=======.........=======...........=======.......=======..............=======..........",
  "................................................................................................",
  "..............P....C......H.....ooooo.B.............B.................B.........C...oooooo...>..",
  "################################################################################################",
  "################################################################################################",
  "################################################################################################",
];

export const LARGURA = MAPA[0].length;
export const ALTURA = MAPA.length;
export const PISO = 3;
export const PASSO = 0.02;

const CORRIDA = 7.5;
const ALTURA_DO_PULO = 4;
const SUBIDA_S = 0.38;
const DESCIDA_S = 0.32;
export const VELOCIDADE_DO_PULO = (2 * ALTURA_DO_PULO) / SUBIDA_S;
const GRAVIDADE_SUBINDO = (2 * ALTURA_DO_PULO) / SUBIDA_S ** 2;
const GRAVIDADE_CAINDO = (2 * ALTURA_DO_PULO) / DESCIDA_S ** 2;
const CORTE_DO_PULO = 0.45;
const QUEDA_MAXIMA = 24;
const TOLERANCIA_DA_BORDA_S = 0.11;
const PULO_ADIANTADO_S = 0.13;
/** Um golpe pedido no meio de outro, ou enquanto ela está ferida, sai logo em seguida. */
const GOLPE_ADIANTADO_S = 0.3;
const IMPULSO = { velocidade: 19, duracao: 0.17, espera: 0.4 };
const GOLPE = { duracao: 0.28, acerta: 0.1, largura: 2.7, altura: 3.51, frente: 1.5, meio: 1.4 };
const EMPURRAO = 10;
const FERIDA_S = 0.25;
const INVULNERAVEL_S = 1;
const KAIDA = { meiaLargura: 0.425, altura: 2.7 };
const VIDA = 5;

const JAVALI = {
  vida: 3, passo: 2.2, visao: 5.5, alcance: 1.2, espera: 1.1,
  aviso: 0.45, investida: 8.5, duracao: 0.9, tonto: 0.8, meiaLargura: 1.1, altura: 1.5,
};
export const VIDA_DO_JAVALI = JAVALI.vida;
const LAJE = { velocidade: 2, duracao: 5, meiaLargura: 1.5, gravidade: 24.5, volta: 2.5 };

export interface Comandos {
  x: -1 | 0 | 1;
  pular: boolean;
  descer: boolean;
  golpear: boolean;
  impulso: boolean;
}

export type EstadoDaKaida = "parada" | "corrida" | "pulo" | "queda" | "impulso" | "golpe" | "ferida" | "morta";
export type FaseDoJavali = "rondando" | "avisando" | "investindo" | "tonto";
export type Evento = "moeda" | "impulso" | "fragmento" | "vida" | "descanso" | "ferida" | "golpe" | "acertou" | "derrotou" | "beirada" | "venceu" | "morreu";

export interface Javali { x: number; lado: 1 | -1; vida: number; fase: FaseDoJavali; tempo: number; vx: number; ataque: number; ferido: number }
interface Item { x: number; y: number; tipo: "moeda" | "impulso" | "fragmento" | "vida"; pego: boolean }

const aproxima = (de: number, para: number, quanto: number) =>
  Math.abs(para - de) <= quanto ? para : de + Math.sign(para - de) * quanto;
const alturaDaLinha = (linha: number) => ALTURA - 1 - linha;
const TIPOS: Record<string, Item["tipo"]> = { o: "moeda", H: "impulso", F: "fragmento", N: "vida" };

function procurar<T>(letras: string, criar: (x: number, y: number, letra: string) => T): T[] {
  return MAPA.flatMap((texto, linha) =>
    [...texto].flatMap((letra, x) => (letras.includes(letra) ? [criar(x, alturaDaLinha(linha), letra)] : [])));
}

export class Mundo {
  kaida = {
    x: 0, y: PISO, vx: 0, vy: 0, lado: 1 as 1 | -1, vida: VIDA, vidaMaxima: VIDA,
    estado: "parada" as EstadoDaKaida, tempo: 0, noChao: true, invulneravel: 0, temImpulso: false,
  };
  javalis: Javali[] = procurar("B", (x) => ({
    x, lado: 1, vida: JAVALI.vida, fase: "rondando", tempo: 0, vx: 0, ataque: 0, ferido: 0,
  }));
  itens: Item[] = procurar("oHFN", (x, y, letra) => ({ x: x + 0.5, y: y + 0.6, tipo: TIPOS[letra], pego: false }));
  descansos = procurar("C", (x) => x + 0.5);
  laje = { x: 0, y: 0, fase: "parada" as "parada" | "andando" | "caindo", tempo: 0, vy: 0 };
  moedas = 0;
  venceu = false;
  readonly fimDoCaminho = procurar(">", (x) => x)[0];
  readonly totalDeMoedas = this.itens.filter((item) => item.tipo === "moeda").length;

  private readonly origemDaLaje = procurar("L", (x, y) => ({ x, y }))[0];
  private retorno = procurar("P", (x) => x)[0];
  private borda = 0;
  private adiantado = 0;
  private golpePedido = 0;
  private esperaDoImpulso = 0;
  private ignoraPlataforma = 0;
  private acertou = false;
  private naBeirada = false;
  private antes: Comandos = { x: 0, pular: false, descer: false, golpear: false, impulso: false };
  private eventos: Evento[] = [];

  constructor() {
    this.kaida.x = this.retorno;
    Object.assign(this.laje, this.origemDaLaje);
  }

  /** Avança um passo da física e devolve o que aconteceu nele. */
  passo(comandos: Comandos): Evento[] {
    this.eventos = [];
    this.moverLaje();
    this.moverKaida(comandos);
    for (const javali of this.javalis) this.moverJavali(javali);
    this.javalis = this.javalis.filter((javali) => javali.vida > 0 || javali.ferido > 0);
    this.pegarItens();
    this.antes = { ...comandos };
    return this.eventos;
  }

  /** Volta ao último descanso com a vida cheia, como no jogo. */
  recomecar(): void {
    Object.assign(this.kaida, {
      x: this.retorno, y: PISO, vx: 0, vy: 0, vida: this.kaida.vidaMaxima,
      estado: "parada", tempo: 0, noChao: true, invulneravel: INVULNERAVEL_S,
    });
  }

  // ------------------------------------------------------------- Kaida
  private moverKaida(comandos: Comandos): void {
    const k = this.kaida;
    const apertou = (tecla: "pular" | "golpear" | "impulso") => comandos[tecla] && !this.antes[tecla];
    k.tempo += PASSO;
    if (k.estado === "morta") {
      this.cair(0, 0);
      return;
    }
    k.invulneravel = Math.max(0, k.invulneravel - PASSO);
    this.borda = k.noChao ? TOLERANCIA_DA_BORDA_S : Math.max(0, this.borda - PASSO);
    this.adiantado = apertou("pular") ? PULO_ADIANTADO_S : Math.max(0, this.adiantado - PASSO);
    this.golpePedido = apertou("golpear") ? GOLPE_ADIANTADO_S : Math.max(0, this.golpePedido - PASSO);
    this.esperaDoImpulso = Math.max(0, this.esperaDoImpulso - PASSO);
    this.ignoraPlataforma = Math.max(0, this.ignoraPlataforma - PASSO);

    if (k.estado === "impulso") {
      this.deslocar(k.lado * IMPULSO.velocidade, 0);
      if (k.tempo >= IMPULSO.duracao) this.trocar("queda");
      return;
    }
    if (k.estado === "ferida") {
      this.cair(0, 100);
      if (k.tempo >= FERIDA_S) {
        k.invulneravel = INVULNERAVEL_S;
        this.trocar("queda");
      }
      return;
    }
    if (k.estado === "golpe") {
      if (!this.acertou && k.tempo >= GOLPE.acerta) this.golpear();
      if (k.tempo >= GOLPE.duracao) this.trocar("queda");
    } else if (this.golpePedido > 0) {
      this.golpePedido = 0;
      this.acertou = false;
      this.trocar("golpe");
      this.eventos.push("golpe");
    } else if (apertou("impulso") && k.temImpulso && k.noChao && this.esperaDoImpulso === 0) {
      this.esperaDoImpulso = IMPULSO.espera;
      this.trocar("impulso");
      return;
    } else if (this.adiantado > 0 && this.borda > 0) {
      this.adiantado = 0;
      this.borda = 0;
      k.vy = VELOCIDADE_DO_PULO;
      k.noChao = false;
    } else if (comandos.descer && !this.antes.descer && k.noChao && k.y > PISO) {
      this.ignoraPlataforma = 0.35;
      k.vy = -3;
    }
    if (!comandos.pular && this.antes.pular && k.vy > 0) k.vy *= CORTE_DO_PULO;

    const direcao = k.estado === "golpe" ? comandos.x * 0.3 : comandos.x;
    this.cair(direcao, direcao ? (k.noChao ? 90 : 60) : (k.noChao ? 100 : 45));
    if (comandos.x) k.lado = comandos.x;
    if (k.estado !== "golpe") {
      this.trocar(k.noChao ? (comandos.x ? "corrida" : "parada") : (k.vy > 0 ? "pulo" : "queda"));
    }
  }

  private trocar(estado: EstadoDaKaida): void {
    if (this.kaida.estado === estado) return;
    this.kaida.estado = estado;
    this.kaida.tempo = 0;
  }

  private cair(direcao: number, aceleracao: number): void {
    const k = this.kaida;
    const vy = k.vy - (k.vy < 0 ? GRAVIDADE_CAINDO : GRAVIDADE_SUBINDO) * PASSO;
    this.deslocar(aproxima(k.vx, direcao * CORRIDA, aceleracao * PASSO), Math.max(-QUEDA_MAXIMA, vy));
  }

  private deslocar(vx: number, vy: number): void {
    const k = this.kaida;
    const yAntes = k.y;
    k.vx = vx;
    k.vy = vy;
    k.x = Math.min(LARGURA - KAIDA.meiaLargura, Math.max(KAIDA.meiaLargura, k.x + vx * PASSO));
    k.y += vy * PASSO;
    k.noChao = false;
    if (vy > 0) return;
    const apoio = this.apoioEntre(yAntes, k.y);
    if (apoio === null) return;
    k.y = apoio;
    k.vy = 0;
    k.noChao = true;
  }

  /** Superfície cruzada na descida. As plataformas só seguram quem vem de cima. */
  private apoioEntre(de: number, ate: number): number | null {
    const k = this.kaida;
    let melhor = ate <= PISO ? PISO : null;
    if (this.ignoraPlataforma > 0) return melhor;
    const colunas = [Math.floor(k.x - KAIDA.meiaLargura), Math.floor(k.x + KAIDA.meiaLargura)];
    MAPA.forEach((texto, linha) => {
      const topo = alturaDaLinha(linha) + 1;
      if (de >= topo - 1e-6 && ate <= topo && colunas.some((c) => texto[c] === "=")) melhor = Math.max(melhor ?? 0, topo);
    });
    if (this.laje.fase !== "caindo" && Math.abs(k.x - this.laje.x) < LAJE.meiaLargura + KAIDA.meiaLargura
      && de >= this.laje.y - 1e-6 && ate <= this.laje.y) {
      if (this.laje.fase === "parada") this.laje.fase = "andando";
      melhor = Math.max(melhor ?? 0, this.laje.y);
    }
    return melhor;
  }

  private golpear(): void {
    this.acertou = true;
    const k = this.kaida;
    for (const javali of this.javalis) {
      const perto = Math.abs(javali.x - (k.x + GOLPE.frente * k.lado)) < GOLPE.largura / 2 + JAVALI.meiaLargura;
      const naAltura = k.y + GOLPE.meio - GOLPE.altura / 2 < PISO + JAVALI.altura;
      if (!perto || !naAltura || javali.vida <= 0) continue;
      javali.vida -= 1;
      javali.ferido = 0.3;
      this.eventos.push(javali.vida > 0 ? "acertou" : "derrotou");
      if (javali.fase === "investindo" || javali.vida <= 0) {
        javali.fase = "tonto";
        javali.tempo = JAVALI.tonto;
        javali.vx = 0;
      }
    }
  }

  private ferir(origemX: number): void {
    const k = this.kaida;
    if (k.invulneravel > 0 || k.estado === "impulso" || k.estado === "ferida" || k.estado === "morta") return;
    k.vida -= 1;
    k.vx = (Math.sign(k.x - origemX) || -k.lado) * EMPURRAO;
    k.vy = EMPURRAO / 2;
    this.trocar(k.vida > 0 ? "ferida" : "morta");
    this.eventos.push(k.vida > 0 ? "ferida" : "morreu");
  }

  // ------------------------------------------------------------ cenário
  private moverJavali(j: Javali): void {
    const k = this.kaida;
    j.ferido = Math.max(0, j.ferido - PASSO);
    if (j.vida <= 0) return;
    j.ataque = Math.max(0, j.ataque - PASSO);
    j.tempo = Math.max(0, j.tempo - PASSO);
    const distancia = Math.hypot(k.x - j.x, k.y - PISO);
    const noFim = (lado: number) => j.x + lado * 1.05 < 0 || j.x + lado * 1.05 > LARGURA;

    if (j.fase === "rondando") {
      if (distancia < JAVALI.visao && k.estado !== "morta") {
        j.lado = k.x > j.x ? 1 : -1;
        j.fase = "avisando";
        j.tempo = JAVALI.aviso;
      } else {
        if (noFim(j.lado)) j.lado = j.lado === 1 ? -1 : 1;
        j.vx = j.lado * JAVALI.passo * 0.6;
      }
    } else if (j.fase === "avisando") {
      j.vx = -j.lado * JAVALI.passo * 0.4;
      if (j.tempo === 0) {
        j.fase = "investindo";
        j.tempo = JAVALI.duracao;
      }
    } else if (j.fase === "investindo") {
      j.vx = j.lado * JAVALI.investida;
      const encostou = Math.abs(k.x - j.x) < JAVALI.alcance && k.y < PISO + JAVALI.altura;
      if (encostou && j.ataque === 0) {
        this.ferir(j.x);
        j.ataque = JAVALI.espera;
      }
      if (encostou || noFim(j.lado) || j.tempo === 0) {
        j.fase = "tonto";
        j.tempo = JAVALI.tonto;
      }
    } else {
      j.vx = aproxima(j.vx, 0, 20 * PASSO);
      if (j.tempo === 0) j.fase = "rondando";
    }
    j.x += j.vx * PASSO;
  }

  private moverLaje(): void {
    const laje = this.laje;
    if (laje.fase === "parada") return;
    laje.tempo += PASSO;
    if (laje.fase === "andando") {
      const emCima = this.kaida.noChao && Math.abs(this.kaida.y - laje.y) < 1e-6
        && Math.abs(this.kaida.x - laje.x) < LAJE.meiaLargura + KAIDA.meiaLargura;
      laje.x += LAJE.velocidade * PASSO;
      if (emCima) this.kaida.x += LAJE.velocidade * PASSO;
      if (laje.tempo < LAJE.duracao) return;
      laje.fase = "caindo";
      laje.tempo = 0;
      return;
    }
    laje.vy -= LAJE.gravidade * PASSO;
    laje.y = Math.max(PISO + 1, laje.y + laje.vy * PASSO);
    if (laje.tempo > LAJE.volta) Object.assign(laje, this.origemDaLaje, { fase: "parada", tempo: 0, vy: 0 });
  }

  private pegarItens(): void {
    const k = this.kaida;
    for (const item of this.itens) {
      if (item.pego || Math.abs(item.x - k.x) > 0.9 || item.y < k.y - 0.5 || item.y > k.y + KAIDA.altura + 0.3) continue;
      item.pego = true;
      this.eventos.push(item.tipo);
      if (item.tipo === "moeda") this.moedas += 1;
      if (item.tipo === "impulso") k.temImpulso = true;
      if (item.tipo === "vida") k.vida = k.vidaMaxima += 1;
    }
    const descanso = this.descansos.find((x) => Math.abs(x - k.x) < 1 && k.y < PISO + 1);
    if (descanso !== undefined && descanso !== this.retorno && k.estado !== "morta") {
      this.retorno = descanso;
      k.vida = k.vidaMaxima;
      this.eventos.push("descanso");
    }
    if (!this.venceu && this.moedas === this.totalDeMoedas) {
      this.venceu = true;
      this.eventos.push("venceu");
    }
    // A beirada só avisa: quem ainda não pegou tudo pode voltar e continuar.
    const naBeirada = k.x > this.fimDoCaminho;
    if (naBeirada && !this.naBeirada && !this.venceu) this.eventos.push("beirada");
    this.naBeirada = naBeirada;
  }
}
