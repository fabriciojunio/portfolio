/** O que o contador de visitas aceita. Vale para o navegador e para o servidor. */
export const EVENTOS = ["entrou", "viu", "clicou", "jogou"] as const;
export type Evento = (typeof EVENTOS)[number];
export interface Visita { evento: Evento; alvo: string }

export const TAMANHO_MAXIMO = 300;
const ALVO = /^[\p{L}\p{N} .:/#_=?&%-]{1,100}$/u;
const ROBO = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|facebookexternalhit|embed/i;

export function lerVisita(texto: string): Visita | null {
  if (!texto || texto.length > TAMANHO_MAXIMO) return null;
  try {
    const { evento, alvo } = JSON.parse(texto) as Record<string, unknown>;
    if (!EVENTOS.includes(evento as Evento) || typeof alvo !== "string" || !ALVO.test(alvo)) return null;
    return { evento: evento as Evento, alvo };
  } catch {
    return null;
  }
}

export const ehRobo = (agente: string) => !agente || ROBO.test(agente);
export const aparelhoDe = (agente: string) => (/android|iphone|ipad|mobile/i.test(agente) ? "celular" : "computador");

/** Só o site de origem, sem o endereço completo. "?de=linkedin" serve para links que eu mesmo divulgo. */
export function origemDe(referencia: string, busca: string, proprio: string): string {
  const marcada = new URLSearchParams(busca).get("de");
  if (marcada && /^[a-z0-9-]{1,30}$/.test(marcada)) return marcada;
  try {
    const { host } = new URL(referencia);
    return host === proprio ? "direto" : host.replace(/^www\./, "").slice(0, 100);
  } catch {
    return "direto";
  }
}
