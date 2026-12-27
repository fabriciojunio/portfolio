import { origemDe, type Evento } from "./regras";

const PARTE_VISTA = 0.4;
const CHAVE = "nao-contar";

/** Quem pede para não ser rastreado não é contado. "?eu" deixa de contar este navegador, que é o meu. */
function podeContar(): boolean {
  try {
    if (new URLSearchParams(location.search).has("eu")) localStorage.setItem(CHAVE, "1");
    if (localStorage.getItem(CHAVE)) return false;
  } catch {
    // Navegador sem armazenamento: segue e conta normalmente.
  }
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
  return doNotTrack !== "1" && !globalPrivacyControl && !navigator.webdriver;
}

const limpar = (texto: string) => texto.replace(/[^\p{L}\p{N} .:/#_=?&%-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);

export function ligarContador(): void {
  if (!podeContar()) return;
  const contar = (evento: Evento, alvo: string) => {
    const nome = limpar(alvo);
    if (nome) navigator.sendBeacon("/api/visita", JSON.stringify({ evento, alvo: nome }));
  };
  contar("entrou", origemDe(document.referrer, location.search, location.host));

  document.addEventListener("click", ({ target }) => {
    const e = (target as Element).closest?.("a, button, summary");
    if (!e || e.matches("[data-acao]")) return;
    if (e.id === "jogar") return contar("jogou", "Kaida");
    const onde = e.closest("[data-projeto]")?.querySelector("h3, summary")?.textContent ?? "";
    contar("clicou", `${onde}: ${e.textContent || e.getAttribute("aria-label") || ""}`.replace(/^: /, ""));
  }, { capture: true, passive: true });

  const vista = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      vista.unobserve(target);
      contar("viu", target.textContent ?? "");
    }
  }, { threshold: PARTE_VISTA });
  document.querySelectorAll("[data-projeto] h3, #trajetoria h2, #contato h2").forEach((e) => vista.observe(e));
}
