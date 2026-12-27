export const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

export function porId<T extends HTMLElement = HTMLElement>(id: string): T {
  const elemento = document.getElementById(id);
  if (!elemento) throw new Error(`Falta #${id} na página`);
  return elemento as T;
}

export const cor = (nome: string): string => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();

/** Número entre -1 e 1, sempre o mesmo para a mesma entrada. */
export function sorteio(i: number): number {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export function criar<K extends keyof HTMLElementTagNameMap>(tag: K, texto = "", classe = ""): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  if (classe) elemento.className = classe;
  return elemento;
}
