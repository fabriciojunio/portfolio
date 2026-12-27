import { describe, expect, it } from "vitest";
import { frasesDoIdioma } from "./frases";
import { FilaDeVisitas, lerPulso, priorizar } from "./regras";

const { motivos } = frasesDoIdioma("pt-BR");
const nivel = (severidade: number, epss = 0, explorada = false) => priorizar(severidade, epss, explorada, motivos).nivel;

describe("prioridade do crivo", () => {
  it("falha já explorada vai para o topo, mesmo com severidade baixa", () => {
    expect(priorizar(0, 0, true, motivos)).toMatchObject({ nivel: 1, dias: 7, motivo: motivos.kev });
  });
  it("sem exploração, vale a severidade", () => {
    expect([nivel(3), nivel(2), nivel(1), nivel(0)]).toEqual([1, 2, 3, 4]);
  });
  it("EPSS alto sobe uma falha que parecia pequena", () => {
    expect([nivel(0, 9), nivel(0, 10), nivel(0, 49), nivel(0, 50)]).toEqual([4, 2, 2, 1]);
  });
});

describe("fila de visitas do ConectAgente", () => {
  it("sem rede, nada sai do aparelho", () => {
    const fila = new FilaDeVisitas();
    fila.registrar();
    expect(fila.enviar()).toBe(false);
    expect(fila.aparelho).toEqual([1, 2, 3, 4]);
  });
  it("com rede, sai na ordem em que entrou e nada se perde", () => {
    const fila = new FilaDeVisitas();
    fila.registrar();
    fila.rede = true;
    while (fila.enviar());
    expect(fila.servidor).toEqual([1, 2, 3, 4]);
    expect(fila.aparelho).toEqual([]);
  });
  it("recomeça quando a tela enche", () => {
    const fila = new FilaDeVisitas();
    for (let i = 0; i < 22; i++) fila.registrar();
    expect(fila.aparelho).toEqual([1]);
  });
});

describe("leitura do pulso simulado", () => {
  it("com pouca luz não mostra número", () => {
    expect(lerPulso(39).confiavel).toBe(false);
    expect(lerPulso(40).confiavel).toBe(true);
  });
  it("menos luz sempre significa menos pulso e mais ruído", () => {
    for (let luz = 0; luz < 100; luz++) {
      expect(lerPulso(luz).pulso).toBeLessThan(lerPulso(luz + 1).pulso);
      expect(lerPulso(luz).ruido).toBeGreaterThan(lerPulso(luz + 1).ruido);
    }
  });
});
