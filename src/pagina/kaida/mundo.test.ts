import { describe, expect, it } from "vitest";
import { MAPA, Mundo, PASSO, PISO, type Comandos, type Evento } from "./mundo";

const NADA: Comandos = { x: 0, pular: false, descer: false, golpear: false, impulso: false };

function rodar(mundo: Mundo, segundos: number, comandos: Partial<Comandos> = {}): Evento[] {
  const eventos: Evento[] = [];
  for (let t = 0; t < segundos; t += PASSO) eventos.push(...mundo.passo({ ...NADA, ...comandos }));
  return eventos;
}

const semJavalis = () => Object.assign(new Mundo(), { javalis: [] });

describe("mapa da Orla da Vila", () => {
  it("tem todas as linhas do mesmo tamanho e uma única saída", () => {
    expect(new Set(MAPA.map((linha) => linha.length)).size).toBe(1);
    expect(MAPA.join("").split(">")).toHaveLength(2);
  });
});

describe("física", () => {
  it("o pulo sobe quatro tiles, como no jogo", () => {
    const mundo = semJavalis();
    let topo = 0;
    for (let i = 0; i < 40; i++) {
      mundo.passo({ ...NADA, pular: true });
      topo = Math.max(topo, mundo.kaida.y - PISO);
    }
    expect(topo).toBeGreaterThan(3.7);
    expect(topo).toBeLessThan(4.1);
    expect(mundo.kaida.noChao).toBe(true);
  });

  it("soltar a tecla cedo encurta o pulo", () => {
    const mundo = semJavalis();
    rodar(mundo, 0.06, { pular: true });
    let topo = 0;
    for (let i = 0; i < 40; i++) {
      mundo.passo(NADA);
      topo = Math.max(topo, mundo.kaida.y - PISO);
    }
    expect(topo).toBeLessThan(2.5);
  });

  it("corre a 7,5 tiles por segundo e para nas bordas do mapa", () => {
    const mundo = semJavalis();
    rodar(mundo, 0.5, { x: -1 });
    expect(mundo.kaida.vx).toBeCloseTo(-7.5);
    rodar(mundo, 4, { x: -1 });
    expect(mundo.kaida.x).toBeGreaterThan(0);
  });

  it("a plataforma segura quem cai e deixa descer com a seta para baixo", () => {
    const mundo = semJavalis();
    Object.assign(mundo.kaida, { x: 13, y: 9, noChao: false });
    rodar(mundo, 0.6);
    expect(mundo.kaida.y).toBe(6);
    rodar(mundo, 0.8, { descer: true });
    expect(mundo.kaida.y).toBe(PISO);
  });

  it("a laje anda com a Kaida em cima, cai depois de cinco segundos e volta", () => {
    const mundo = semJavalis();
    const { x, y } = mundo.laje;
    Object.assign(mundo.kaida, { x, y: y + 0.5, noChao: false });
    rodar(mundo, 2);
    expect(mundo.laje.fase).toBe("andando");
    expect(mundo.kaida.x).toBeGreaterThan(x + 3);
    rodar(mundo, 3.5);
    expect(mundo.laje.fase).toBe("caindo");
    rodar(mundo, 3);
    expect(mundo.laje).toMatchObject({ x, y, fase: "parada" });
  });
});

describe("javali", () => {
  const frente = () => {
    const mundo = new Mundo();
    mundo.javalis = mundo.javalis.slice(0, 1);
    mundo.kaida.x = mundo.javalis[0].x - 5;
    return mundo;
  };

  it("avisa antes de investir e tira uma vida de quem fica parado", () => {
    const mundo = frente();
    rodar(mundo, 0.1);
    expect(mundo.javalis[0].fase).toBe("avisando");
    expect(rodar(mundo, 1.5)).toContain("ferida");
    expect(mundo.kaida.vida).toBe(4);
  });

  it("cai com três golpes", () => {
    const mundo = frente();
    mundo.kaida.vida = mundo.kaida.vidaMaxima = 99;
    mundo.kaida.x = mundo.javalis[0].x - 2;
    for (let i = 0; i < 40 && mundo.javalis.length; i++) {
      if (mundo.javalis[0].x < mundo.kaida.x) rodar(mundo, 0.04, { x: -1 });
      else rodar(mundo, 0.04, { x: 1 });
      rodar(mundo, 0.3, { golpear: true });
      rodar(mundo, 0.04);
    }
    expect(mundo.javalis).toHaveLength(0);
  });

  it("avisa quando o golpe pega e quando derrota", () => {
    const mundo = frente();
    mundo.kaida.x = mundo.javalis[0].x - 2;
    expect(rodar(mundo, 0.2, { golpear: true })).toContain("acertou");
    mundo.javalis[0].vida = 1;
    mundo.kaida.invulneravel = 9;
    mundo.kaida.x = mundo.javalis[0].x - 2;
    rodar(mundo, 0.2);
    expect(rodar(mundo, 0.2, { golpear: true })).toContain("derrotou");
  });

  it("guarda o golpe pedido no meio de outro e solta logo depois", () => {
    const mundo = semJavalis();
    rodar(mundo, 0.1, { golpear: true });
    rodar(mundo, 0.04);
    expect(rodar(mundo, PASSO, { golpear: true })).not.toContain("golpe");
    expect(rodar(mundo, 0.3)).toContain("golpe");
  });

  it("sem vida, a Kaida cai e recomeça no último descanso", () => {
    const mundo = frente();
    mundo.kaida.vida = 1;
    expect(rodar(mundo, 1.5)).toContain("morreu");
    mundo.recomecar();
    expect(mundo.kaida).toMatchObject({ vida: 5, estado: "parada", y: PISO });
  });
});

describe("percurso", () => {
  it("o impulso só funciona depois de encontrado", () => {
    const mundo = semJavalis();
    rodar(mundo, 0.05, { impulso: true });
    expect(mundo.kaida.estado).not.toBe("impulso");
    mundo.kaida.x = 26;
    expect(rodar(mundo, 0.1)).toContain("impulso");
    rodar(mundo, 0.05, { impulso: true });
    expect(mundo.kaida.estado).toBe("impulso");
  });

  it("dá para atravessar a região com os javalis no caminho, e a beirada não encerra nem reinicia", () => {
    const mundo = new Mundo();
    const eventos: Evento[] = [];
    for (let i = 0; i < 90 / PASSO && !eventos.includes("beirada"); i++) {
      const k = mundo.kaida;
      const perto = mundo.javalis.find((j) => j.vida > 0 && Math.abs(j.x - k.x) < 4);
      eventos.push(...mundo.passo({
        ...NADA,
        x: perto ? (perto.x > k.x ? 1 : -1) : 1,
        golpear: Boolean(perto) && i % 16 < 8,
      }));
      if (k.estado === "morta" && k.tempo > 1) mundo.recomecar();
    }
    expect(eventos).toContain("beirada");
    const { moedas } = mundo;
    expect(moedas).toBeGreaterThan(0);
    const x = mundo.kaida.x;
    rodar(mundo, 0.5, { golpear: true });
    rodar(mundo, 1, { x: -1 });
    expect(mundo.kaida.x).toBeLessThan(x - 3);
    expect(mundo.moedas).toBeGreaterThanOrEqual(moedas);
  });

  it("vence quem pega todas as moedas, uma vez só, e continua jogando", () => {
    const mundo = semJavalis();
    const eventos: Evento[] = [];
    for (const item of mundo.itens.filter((i) => i.tipo === "moeda")) {
      expect(mundo.venceu).toBe(false);
      Object.assign(mundo.kaida, { x: item.x, y: item.y - 0.6, vy: 0 });
      eventos.push(...mundo.passo(NADA));
    }
    eventos.push(...rodar(mundo, 1, { x: 1 }));
    expect(mundo.moedas).toBe(mundo.totalDeMoedas);
    expect(eventos.filter((e) => e === "venceu")).toHaveLength(1);
  });

  it("toda moeda fica sobre um piso que o pulo alcança", () => {
    const pisos = MAPA.flatMap((texto, linha) =>
      [...texto.matchAll(/=+/g)].map((m) => ({ de: m.index, ate: m.index + m[0].length, y: MAPA.length - linha })));
    const alcancados = [{ de: 0, ate: MAPA[0].length, y: PISO }];
    for (let mudou = true; mudou;) {
      mudou = false;
      for (const p of pisos.filter((q) => !alcancados.includes(q))) {
        const vem = alcancados.some((a) => p.y - a.y <= 3.7 && p.de - a.ate < 3 && a.de - p.ate < 3);
        if (vem) mudou = alcancados.push(p) > 0;
      }
    }
    expect(alcancados).toHaveLength(pisos.length + 1);
  });
});
