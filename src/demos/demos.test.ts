import { describe, expect, it } from "vitest";
import { estimarBpm, gerar, green, pos } from "./logica/rppg";

describe("CardioCam: GREEN e POS", () => {
  it("com luz estável os dois acham o batimento", () => {
    const serie = gerar(72, 0.002, 0);
    expect(estimarBpm(green(serie)).bpm).toBeCloseTo(72, -0.5);
    expect(estimarBpm(pos(serie)).bpm).toBeCloseTo(72, -0.5);
  });

  it.each([54, 72, 96, 120])("acha %i bpm em cena limpa", (bpm) => {
    const serie = gerar(bpm, 0.001, 0);
    expect(Math.abs(estimarBpm(pos(serie)).bpm - bpm)).toBeLessThan(4);
  });

  it("com a luz oscilando na banda cardíaca, o POS ganha do GREEN", () => {
    // 4% de oscilação a 1,15 Hz, que é 69 bpm: bem dentro da banda e perto
    // do batimento real. É o caso que o canal verde sozinho não resolve.
    const serie = gerar(96, 0.002, 0.04);
    const erroGreen = Math.abs(estimarBpm(green(serie)).bpm - 96);
    const erroPos = Math.abs(estimarBpm(pos(serie)).bpm - 96);

    expect(erroPos).toBeLessThan(5);
    expect(erroGreen).toBeGreaterThan(erroPos);
  });

  it("a série gerada é reprodutível, senão o gráfico tremeria sozinho", () => {
    expect(gerar(72, 0.004, 0.02).g).toEqual(gerar(72, 0.004, 0.02).g);
  });
});
