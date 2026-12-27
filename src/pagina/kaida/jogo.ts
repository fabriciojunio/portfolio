import { Desenho } from "./desenho";
import { Mundo, PASSO, type Comandos, type Evento } from "./mundo";

export type Acao = "esquerda" | "direita" | "descer" | "pular" | "golpear" | "impulso";

const TECLAS: Record<string, Acao> = {
  ArrowLeft: "esquerda", KeyA: "esquerda", ArrowRight: "direita", KeyD: "direita",
  ArrowDown: "descer", KeyS: "descer", ArrowUp: "pular", KeyW: "pular", Space: "pular",
  KeyJ: "golpear", KeyX: "golpear", KeyF: "golpear", Enter: "golpear", KeyK: "impulso", ShiftLeft: "impulso", ShiftRight: "impulso",
};
const PAUSA_DA_QUEDA_S = 1.2;
/** Com menos que isto na tela o jogo termina e o botão de jogar volta. */
const PARTE_VISIVEL = 0.35;

export interface TextosDoJogo {
  mensagens: Partial<Record<Evento, string>>;
  vida: string;
  moedas: string;
}

/**
 * Liga o mundo ao teclado, aos botões de toque e à tela. Quando a pessoa rola a página e o jogo
 * sai de vista, desliga tudo e chama `aoSair`. Devolve a função que desliga antes disso.
 */
export function iniciarJogo(area: HTMLElement, arte: HTMLImageElement, textos: TextosDoJogo, aoSair: () => void): () => void {
  const tela = area.querySelector("canvas")!;
  const placar = area.querySelector<HTMLElement>("[data-placar]")!;
  const aviso = area.querySelector<HTMLElement>("[data-aviso]")!;
  const desenho = new Desenho(tela, arte);
  const apertadas = new Set<Acao>();
  /** Toques desde o último passo: um toque mais curto que um quadro também vale. */
  const toques = new Set<Acao>();
  const fim = new AbortController();
  const { signal } = fim;
  let mundo = new Mundo();
  let anterior = 0;
  let sobra = 0;
  let visto = false;
  let pedido = 0;

  const pedida = (acao: Acao) => apertadas.has(acao) || toques.has(acao);
  const comandos = (): Comandos => ({
    x: (Number(apertadas.has("direita")) - Number(apertadas.has("esquerda"))) as Comandos["x"],
    pular: pedida("pular"),
    descer: pedida("descer"),
    golpear: pedida("golpear"),
    impulso: pedida("impulso"),
  });

  const mostrar = () => {
    const texto = `${textos.vida} ${mundo.kaida.vida}/${mundo.kaida.vidaMaxima}   ${textos.moedas} ${mundo.moedas}/${mundo.totalDeMoedas}`;
    if (placar.textContent !== texto) placar.textContent = texto;
  };

  const quadro = (agora: number) => {
    pedido = 0;
    const dt = Math.min(0.1, (agora - anterior) / 1000);
    anterior = agora;
    sobra += dt;
    while (sobra >= PASSO) {
      sobra -= PASSO;
      for (const evento of mundo.passo(comandos())) {
        const mensagem = textos.mensagens[evento];
        if (mensagem) aviso.textContent = mensagem;
      }
      toques.clear();
      if (mundo.kaida.estado === "morta" && mundo.kaida.tempo > PAUSA_DA_QUEDA_S) mundo.recomecar();
    }
    desenho.quadro(mundo, dt);
    mostrar();
    rodar();
  };
  const rodar = () => {
    if (pedido || document.hidden || signal.aborted) return;
    pedido = requestAnimationFrame(quadro);
  };
  const apertar = (acao: Acao) => {
    apertadas.add(acao);
    toques.add(acao);
  };
  const retomar = () => {
    anterior = performance.now();
    rodar();
  };

  area.addEventListener("keydown", (evento) => {
    if (evento.code === "Escape") {
      apertadas.clear();
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }
    if (evento.code === "KeyR" && mundo.venceu && evento.target === tela) {
      mundo = new Mundo();
      aviso.textContent = "";
      return;
    }
    const acao = TECLAS[evento.code];
    if (!acao || evento.target !== tela) return;
    evento.preventDefault();
    // A repetição só conta se a tecla já vinha apertada de antes de o jogo carregar.
    if (!apertadas.has(acao)) apertar(acao);
  }, { signal });
  area.addEventListener("keyup", (evento) => {
    const acao = TECLAS[evento.code];
    if (acao) apertadas.delete(acao);
  }, { signal });
  tela.addEventListener("blur", () => apertadas.clear(), { signal });
  // Com mouse, clicar na tela golpeia. No toque isso fica com os botões, para não atrapalhar a rolagem.
  tela.addEventListener("pointerdown", (evento) => {
    if (evento.pointerType !== "mouse" || evento.button !== 0) return;
    apertar("golpear");
    apertadas.delete("golpear");
  }, { signal });
  for (const botao of area.querySelectorAll<HTMLElement>("[data-acao]")) {
    const acao = botao.dataset.acao as Acao;
    const soltar = () => apertadas.delete(acao);
    botao.addEventListener("pointerdown", (evento) => {
      evento.preventDefault();
      apertar(acao);
    }, { signal });
    for (const evento of ["pointerup", "pointercancel", "pointerleave"]) botao.addEventListener(evento, soltar, { signal });
    botao.addEventListener("contextmenu", (evento) => evento.preventDefault(), { signal });
  }

  const tamanho = new ResizeObserver(() => desenho.ajustar());
  tamanho.observe(tela);
  const vista = new IntersectionObserver(([entrada]) => {
    if (entrada.intersectionRatio >= PARTE_VISIVEL) {
      visto = true;
    } else if (visto) {
      desligar();
      aoSair();
    }
  }, { threshold: PARTE_VISIVEL });
  vista.observe(tela);
  document.addEventListener("visibilitychange", retomar, { signal });
  const desligar = () => {
    fim.abort();
    tamanho.disconnect();
    vista.disconnect();
    cancelAnimationFrame(pedido);
  };
  desenho.ajustar();
  tela.focus({ preventScroll: true });
  retomar();

  return desligar;
}
