import { cor, porId, semMovimento } from "./comum";
import { desenharResultados, ligarBanco, ligarCorte, ligarFilaDeVisitas, ligarPedidos, ligarPrioridade, ligarPulso } from "./demonstracoes";
import { frasesDoIdioma } from "./frases";
import { insistir, ligarNotebook, montarFatias } from "./imagens";
import { iniciarJogo } from "./kaida/jogo";
import { ligarContador } from "../visitas/contar";
import { Letreiro } from "./letreiro";

const EMAIL = "junioad555@gmail.com";
const AVISO_MS = 2200;
const DESISTENCIA_DO_JOGO_MS = 60_000;
const f = frasesDoIdioma(document.documentElement.lang);

function ligarVale(): void {
  const vale = porId("vale");
  const janelas = [...vale.querySelectorAll<HTMLElement>(".jan")];
  const correr = () => {
    if (semMovimento.matches) return;
    for (const janela of janelas) {
      const b = janela.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerWidth - b.left) / (innerWidth + b.width)));
      (janela.firstElementChild as HTMLElement).style.transform = `translate3d(${(-26.6 * p).toFixed(2)}%,0,0)`;
    }
  };
  const andar = (lado: number) => vale.scrollBy({ left: lado * janelas[0].clientWidth, behavior: semMovimento.matches ? "auto" : "smooth" });
  vale.addEventListener("scroll", () => requestAnimationFrame(correr), { passive: true });
  addEventListener("resize", correr);
  vale.addEventListener("keydown", (e) => {
    const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!lado) return;
    e.preventDefault();
    andar(lado);
  });
  porId("va").addEventListener("click", () => andar(-1));
  porId("vp").addEventListener("click", () => andar(1));
  correr();
}

/** O código do jogo já vem com a página. A arte chega quando a seção se aproxima da tela. */
function ligarJogo(): void {
  const botao = porId<HTMLButtonElement>("jogar");
  const area = porId("jogo");
  const arte = new Image();
  const aviso = area.querySelector<HTMLElement>("[data-aviso]")!;
  const ajuda = [...aviso.childNodes];
  const original = botao.textContent;
  let pronta = false;
  let pedido = false;
  const abrir = () => {
    area.classList.add("jogando");
    iniciarJogo(area, arte, { mensagens: f.jogo, vida: f.jogoVida, moedas: f.jogoMoedas }, () => {
      area.classList.remove("jogando");
      aviso.replaceChildren(...ajuda);
      botao.disabled = false;
      botao.textContent = f.jogarDeNovo;
    });
    if (matchMedia("(pointer: coarse)").matches) area.scrollIntoView({ block: "start" });
  };
  const baixar = () => {
    if (arte.src) return;
    arte.src = "/img/kaida-folha.webp";
    insistir(arte, () => {
      pronta = true;
      if (pedido) abrir();
    });
  };
  new IntersectionObserver(([e], vista) => {
    if (!e.isIntersecting) return;
    vista.disconnect();
    baixar();
  }, { rootMargin: "1500px" }).observe(area);
  botao.addEventListener("click", () => {
    if (pronta) return abrir();
    pedido = true;
    botao.disabled = true;
    botao.textContent = f.jogoCarregando;
    baixar();
    // Se a arte não chegar nem depois das novas tentativas, o botão volta para a pessoa tentar.
    setTimeout(() => {
      if (pronta) return;
      pedido = false;
      botao.disabled = false;
      botao.textContent = original;
    }, DESISTENCIA_DO_JOGO_MS);
  });
}

/** Baixa a IDE assim que alguém encosta num link para ela, e o clique abre na hora. */
function adiantarIde(): void {
  const baixar = async () => {
    const html = await fetch("/lab").then((r) => r.text()).catch(() => "");
    const pagina = new DOMParser().parseFromString(html, "text/html");
    for (const e of pagina.querySelectorAll<HTMLScriptElement | HTMLLinkElement>("script[src], link[rel=modulepreload], link[rel=stylesheet]")) {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = e.getAttribute("src") ?? e.getAttribute("href")!;
      document.head.append(link);
    }
  };
  let feito = false;
  const aoEncostar = ({ target }: Event) => {
    if (feito || !(target as Element).closest?.('a[href^="/lab"]')) return;
    feito = true;
    void baixar();
  };
  for (const evento of ["pointerover", "touchstart", "focusin"]) addEventListener(evento, aoEncostar, { passive: true });
}

function ligarEmail(): void {
  const botao = porId("copiar");
  const original = botao.textContent;
  botao.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      botao.textContent = f.copiado;
    } catch {
      botao.textContent = f.copieAcima;
    }
    setTimeout(() => (botao.textContent = original), AVISO_MS);
  });
}

async function pintarLetreiros(): Promise<void> {
  const media = porId("nota").dataset.texto!;
  await document.fonts.load('900 200px "FJ Poster"', `FABRÍCIO${media}`).catch(() => undefined);
  const [verde, vermelho] = [cor("--verde"), cor("--vermelho")];
  new Letreiro(porId<HTMLCanvasElement>("nome"), { texto: "FABRÍCIO", cor: verde, quebrada: vermelho, consertada: "#fff", altura: 20, margem: true, noTopo: true, ritmo: 1300 });
  new Letreiro(porId<HTMLCanvasElement>("nota"), { texto: media, cor: "#000", quebrada: "#fff", consertada: "#fff", altura: 22, estica: 1, ritmo: 1700 });
}

ligarNotebook();
montarFatias();
ligarFilaDeVisitas(f);
ligarPulso(f);
ligarPedidos(f);
ligarBanco(f);
ligarPrioridade(f);
desenharResultados(f);
ligarCorte(f);
ligarVale();
ligarJogo();
ligarEmail();
adiantarIde();
ligarContador();
void pintarLetreiros();
