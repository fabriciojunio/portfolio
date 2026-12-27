import { PROJETOS } from "../dados/projetos";
import { SOBRE } from "../dados/sobre";
import type { VFile } from "../types";

export const contactTs: VFile = {
  path: "/contato.ts",
  name: "contato.ts",
  language: "typescript",
  content: `export const contato = ${JSON.stringify(SOBRE.contato, null, 2)} as const;\n`,
};

export const readmeFile: VFile = {
  path: "/README.md",
  name: "README.md",
  language: "markdown",
  content: [
    `# ${SOBRE.nome}`,
    `${SOBRE.cargo}. ${SOBRE.bio}`,
    "## Como usar",
    "- Abra um arquivo na árvore lateral ou pela paleta (Ctrl/Cmd+K).\n- Ctrl/Cmd+P pesquisa arquivos; Ctrl/Cmd+` alterna o terminal.\n- O terminal aceita ls, cat, open, projetos, stack, whoami e ajuda.\n- O botão Run aparece no Kaida, que dá para jogar, e no CardioCam, que compara dois métodos com sinais simulados.",
    "Cada arquivo de projeto é um trecho real do repositório, com link para a origem.",
    "## Experimente",
    "```bash\nopen projetos/kaida.cs\nrun\nprojetos\nwhoami\n```",
    "## Projetos",
    PROJETOS.map((p) => `- ${p.nome}: projetos/${p.arquivo}`).join("\n"),
    "[Voltar ao portfólio](/)\n[Código do portfólio](https://github.com/fabriciojunio/portfolio)",
  ].join("\n\n") + "\n",
};
