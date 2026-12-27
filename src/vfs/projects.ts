import { PROJETOS } from "../dados/projetos";
import type { RunKind, VFile } from "../types";

const GITHUB = "https://github.com/fabriciojunio";
const SIMULACOES: Partial<Record<string, RunKind>> = { cardiocam: "rppg", kaida: "jogo" };
const TRECHOS = import.meta.glob<string>("../dados/trechos/*", { query: "?raw", import: "default", eager: true });

export const projectFiles: VFile[] = PROJETOS.map((p) => ({
  path: `/projetos/${p.arquivo}`,
  name: p.arquivo,
  language: p.linguagem,
  content: TRECHOS[`../dados/trechos/${p.arquivo}`],
  runnable: SIMULACOES[p.slug],
  meta: {
    project: p.nome,
    role: p.papel,
    stack: p.tecnologias,
    page: `/#${p.slug}`,
    github: `${GITHUB}/${p.repositorio}`,
    source: `${GITHUB}/${p.repositorio}/blob/${encodeURIComponent(p.branch ?? "produção")}/${p.origem}`,
    demo: p.demo,
    demoNote: p.nota,
  },
}));
