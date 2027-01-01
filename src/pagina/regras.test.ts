import { describe, expect, it } from "vitest";
import { frasesDoIdioma } from "./frases";
import { FilaDeVisitas, lerPulso, priorizar, recusar } from "./regras";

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

describe("corte de crédito do Anteparo", () => {
  const porcento = (valor: number) => Number((valor * 100).toFixed(1));
  it("sem recusar ninguém, sobra o calote da base inteira", () => {
    expect(recusar(0)).toMatchObject({ recusados: 0, calotesEvitados: 0, bonsRecusados: 0 });
    expect(porcento(recusar(0).caloteQueSobra)).toBe(22.1);
  });
  it("as duas piores faixas têm metade dos calotes, e isso custa bons pagadores", () => {
    const r = recusar(2);
    expect([r.recusados, r.calotesEvitados, r.bonsRecusados, r.caloteQueSobra].map(porcento)).toEqual([20.1, 51.3, 11.2, 13.5]);
  });
  it("cada faixa a mais evita calote e recusa mais gente boa", () => {
    for (let i = 1; i < 10; i++) {
      expect(recusar(i).calotesEvitados).toBeGreaterThan(recusar(i - 1).calotesEvitados);
      expect(recusar(i).bonsRecusados).toBeGreaterThan(recusar(i - 1).bonsRecusados);
      expect(recusar(i).caloteQueSobra).toBeLessThan(recusar(i - 1).caloteQueSobra);
    }
  });
});
