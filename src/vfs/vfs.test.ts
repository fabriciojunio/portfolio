import { describe, expect, it } from "vitest";
import { PROJETOS } from "../dados/projetos";
import { ALL_FILES, TREE, filesByPath } from "./index";

describe("virtual file system", () => {
  it("ships pelo menos 12 arquivos (1 por projeto + meta)", () => {
    expect(ALL_FILES.length).toBeGreaterThanOrEqual(12);
  });

  it("inclui sobre.md, perfil.json, README.md e contato", () => {
    const names = ALL_FILES.map((f) => f.name);
    expect(names).toContain("sobre.md");
    expect(names).toContain("perfil.json");
    expect(names).toContain("README.md");
    expect(names).toContain("contato.ts");
  });

  it("todo projeto tem um trecho de código e um link para a origem", () => {
    const projetos = ALL_FILES.filter((f) => f.meta);
    expect(projetos).toHaveLength(PROJETOS.length);
    for (const f of projetos) {
      expect(f.content?.length, f.path).toBeGreaterThan(100);
      expect(f.meta!.source, f.path).toMatch(/^https:\/\/github\.com\/fabriciojunio\/[\w-]+\/blob\/.+\.\w+$/);
    }
  });

  it("filesByPath está consistente com ALL_FILES", () => {
    expect(filesByPath.size).toBe(ALL_FILES.length);
    for (const f of ALL_FILES) {
      expect(filesByPath.get(f.path)).toBe(f);
    }
  });

  it("abre o código do AuthCore na branch publicada produção", () => {
    expect(filesByPath.get("/projetos/authcore.ts")?.meta?.source)
      .toBe("https://github.com/fabriciojunio/authcore/blob/produ%C3%A7%C3%A3o/backend/src/services/token.service.ts");
  });

  it("TREE tem nó raiz fabricio-junio", () => {
    expect(TREE.name).toBe("fabricio-junio");
    expect(TREE.children.length).toBeGreaterThan(0);
  });
});
