import { SOBRE } from "../dados/sobre";
import type { VFile } from "../types";

export const aboutMd: VFile = {
  path: "/sobre.md",
  name: "sobre.md",
  language: "markdown",
  content: [
    `# ${SOBRE.nome}`,
    `> ${SOBRE.cargo}`,
    ...SOBRE.longBio,
    "## Como eu trabalho",
    "Antes do código, desenho quem usa, o que pode dar errado e o que não pode vazar. Entrego em partes pequenas, com teste. Depois ataco o que eu mesmo fiz, e cada falha encontrada vira um teste.",
  ].join("\n\n") + "\n",
};
