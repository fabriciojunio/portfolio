import { PROJETOS } from "../dados/projetos";
import { SOBRE, STACK } from "../dados/sobre";
import type { VFile } from "../types";

export const profileJson: VFile = {
  path: "/perfil.json",
  name: "perfil.json",
  language: "json",
  content: JSON.stringify({
    nome: SOBRE.nome,
    cargo: SOBRE.cargo,
    cidade: SOBRE.cidade,
    cargoAtual: "Desenvolvedor de Software | Consultor BPMS, DIGIHUB",
    formacao: "Ciência da Computação, UNISAGRADO (dezembro de 2027)",
    media: 8.7,
    tecnologias: Object.fromEntries(STACK.map((s) => [s.grupo, s.itens])),
    projetos: PROJETOS.map((p) => p.nome),
    idiomas: ["Português nativo", "Inglês básico", "Espanhol básico"],
    contato: SOBRE.contato,
  }, null, 2) + "\n",
};
