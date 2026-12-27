import { describe, expect, it } from "vitest";
import { aberturaPedida } from "./aberturaPelaUrl";

describe("abertura da IDE pela URL", () => {
  it("abre o arquivo pedido e liga o painel quando run=1", () => {
    const pedido = aberturaPedida("?arquivo=/projetos/kaida.cs&run=1");
    expect(pedido).toEqual({ caminho: "/projetos/kaida.cs", rodar: true });
  });

  it("sem run=1 o arquivo abre, mas o painel fica fechado", () => {
    expect(aberturaPedida("?arquivo=/projetos/cardiocam.py")).toEqual({
      caminho: "/projetos/cardiocam.py",
      rodar: false,
    });
  });

  it("aceita o caminho codificado, que é como o link é gerado", () => {
    const busca = `?arquivo=${encodeURIComponent("/projetos/kaida.cs")}&run=1`;
    expect(aberturaPedida(busca)?.caminho).toBe("/projetos/kaida.cs");
  });

  it("sem parâmetro nenhum, a IDE abre como sempre", () => {
    expect(aberturaPedida("")).toBeNull();
  });

  it("caminho que não existe não abre aba nenhuma", () => {
    expect(aberturaPedida("?arquivo=/projetos/inventado.py&run=1")).toBeNull();
  });

  it("run=1 em arquivo sem demo não abre painel vazio", () => {
    expect(aberturaPedida("?arquivo=/sobre.md&run=1")).toEqual({
      caminho: "/sobre.md",
      rodar: false,
    });
  });
});
