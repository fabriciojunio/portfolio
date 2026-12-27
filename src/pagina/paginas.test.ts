import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { montarPagina, paginas } from "../../scripts/gerar-paginas.mjs";
import { PROJETOS } from "../dados/projetos";
import { matrizDeEncaixe, TELAS } from "./imagens";
import { frasesDoIdioma } from "./frases";

const raiz = resolve(import.meta.dirname, "../..");
const textos = (idioma: string): Record<string, string> =>
  JSON.parse(readFileSync(resolve(raiz, `paginas/textos/${idioma}.json`), "utf-8"));
const html = paginas();
const documento = (idioma: "pt" | "en" | "es") => new DOMParser().parseFromString(html[idioma], "text/html");

describe("páginas nos três idiomas", () => {
  it("todos os idiomas têm os mesmos textos, e nenhum está vazio", () => {
    const chaves = Object.keys(textos("pt")).sort();
    for (const idioma of ["en", "es"]) expect(Object.keys(textos(idioma)).sort()).toEqual(chaves);
    for (const idioma of ["pt", "en", "es"]) expect(Object.values(textos(idioma)).every((t) => t.trim())).toBe(true);
  });

  it("cada página declara o próprio idioma e marca só ele no seletor", () => {
    for (const [idioma, lang] of [["pt", "pt-BR"], ["en", "en"], ["es", "es"]] as const) {
      const d = documento(idioma);
      expect(d.documentElement.lang).toBe(lang);
      expect([...d.querySelectorAll(".idiomas [aria-current]")].map((a) => a.getAttribute("lang"))).toEqual([lang]);
      expect(frasesDoIdioma(lang).decimal).toBe(idioma === "en" ? "." : ",");
    }
  });

  it("chave sem texto quebra a geração, em vez de publicar um buraco", () => {
    expect(() => montarPagina("{{naoExiste}}", {}, "pt")).toThrow(/naoExiste/);
  });

  it("o texto entra escapado", () => {
    expect(montarPagina("<p>{{a}}</p>", { a: '<img src=x onerror="x">' }, "pt")).not.toContain("<img");
  });

  it("não usa travessão", () => {
    for (const idioma of ["pt", "en", "es"] as const) expect(html[idioma]).not.toContain("\u2014");
  });
});

describe("conteúdo da página", () => {
  const d = documento("pt");

  it("o número de projetos da capa é o número de projetos na página", () => {
    expect(Number(d.getElementById("total-de-projetos")!.textContent)).toBe(d.querySelectorAll("[data-projeto]").length);
  });

  it("ids são únicos e todo link interno chega em algum lugar", () => {
    const ids = [...d.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of d.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) expect(ids, a.outerHTML).toContain(a.getAttribute("href")!.slice(1));
  });

  it("página e IDE apontam uma para a outra em todo projeto com código", () => {
    for (const p of PROJETOS) {
      expect(d.getElementById(p.slug), `âncora de ${p.nome}`).not.toBeNull();
      expect(d.querySelector(`a[href="/lab?arquivo=${encodeURIComponent(`/projetos/${p.arquivo}`)}"]`), `link da IDE para ${p.nome}`).not.toBeNull();
      expect(d.querySelector(`a[href="https://github.com/fabriciojunio/${p.repositorio}"]`), `repositório de ${p.nome}`).not.toBeNull();
    }
  });

  it("toda imagem existe e tem texto alternativo", () => {
    const caminhos = [...d.querySelectorAll("img")].map((i) => i.getAttribute("src")!)
      .concat([...d.querySelectorAll<HTMLElement>("[data-img]")].map((e) => e.dataset.img!));
    for (const c of caminhos) expect(existsSync(resolve(raiz, `public${c}`)), c).toBe(true);
    for (const i of d.querySelectorAll("img")) expect(i.hasAttribute("alt")).toBe(true);
    for (const e of d.querySelectorAll("[data-img]")) expect(e.getAttribute("aria-label")).toBeTruthy();
  });

  it("projeto, código e demonstração abrem em outra aba", () => {
    const paraFora = [...d.querySelectorAll('a[href^="https:"], a[href^="/lab?"]')];
    expect(paraFora.length).toBeGreaterThan(20);
    for (const a of paraFora) {
      expect(a.getAttribute("target")).toBe("_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    }
  });

  it("links externos usam https", () => {
    for (const a of d.querySelectorAll("a[href]")) expect(a.getAttribute("href")).toMatch(/^(https:\/\/|\/|#|mailto:)/);
  });
});

describe("tela dentro do notebook", () => {
  it("passa uma tela de cada projeto da página, e todas existem", () => {
    expect(new Set(TELAS).size).toBe(documento("pt").querySelectorAll("[data-projeto]").length);
    for (const nome of TELAS) expect(existsSync(resolve(raiz, `public/img/${nome}.webp`)), nome).toBe(true);
  });

  it("leva cada canto da tela ao canto do vidro", () => {
    const cantos = [[10, 20], [210, 40], [190, 160], [5, 140]];
    const m = matrizDeEncaixe(cantos, 100, 50);
    const ponto = (x: number, y: number) => {
      const w = m[3] * x + m[7] * y + 1;
      return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
    };
    [[0, 0], [100, 0], [100, 50], [0, 50]].forEach(([x, y], i) => {
      expect(ponto(x, y)[0]).toBeCloseTo(cantos[i][0]);
      expect(ponto(x, y)[1]).toBeCloseTo(cantos[i][1]);
    });
  });
});
