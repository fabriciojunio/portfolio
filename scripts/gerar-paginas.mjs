// Monta as três versões da página inicial a partir de um modelo e de um arquivo de textos por idioma.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SAIDAS = { pt: "index.html", en: "en/index.html", es: "es/index.html" };

const escapar = (texto) =>
  texto.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function montarPagina(modelo, textos, idioma) {
  const atual = { atualPt: "pt", atualEn: "en", atualEs: "es" };
  // Projeto, demonstração e código abrem em outra aba, e a pessoa não perde o lugar na página.
  const comAbas = modelo.replace(/<a (?=href="(?:https:|\/lab\?))/g, '<a target="_blank" rel="noopener" ');
  return comAbas.replace(/\{\{(\w+)\}\}/g, (_, chave) => {
    if (chave in atual) return atual[chave] === idioma ? ' aria-current="true"' : "";
    if (!(chave in textos)) throw new Error(`Falta o texto "${chave}" em ${idioma}.json`);
    return escapar(textos[chave]);
  });
}

export function paginas() {
  const modelo = readFileSync(join(RAIZ, "paginas/modelo.html"), "utf-8");
  return Object.fromEntries(Object.keys(SAIDAS).map((idioma) => {
    const textos = JSON.parse(readFileSync(join(RAIZ, `paginas/textos/${idioma}.json`), "utf-8"));
    return [idioma, montarPagina(modelo, textos, idioma)];
  }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [idioma, html] of Object.entries(paginas())) {
    const destino = join(RAIZ, SAIDAS[idioma]);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, html);
  }
}
