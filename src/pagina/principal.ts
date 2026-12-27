import { cor, porId, semMovimento } from "./comum";
import { desenharResultados, ligarBanco, ligarFilaDeVisitas, ligarPedidos, ligarPrioridade, ligarPulso } from "./demonstracoes";
import { frasesDoIdioma } from "./frases";
import { ligarNotebook, montarFatias } from "./imagens";
import { Letreiro } from "./letreiro";

const EMAIL = "junioad555@gmail.com";
const AVISO_MS = 2200;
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

/** O jogo só é baixado quando alguém aperta Jogar. */
function ligarJogo(): void {
  const botao = porId<HTMLButtonElement>("jogar");
  botao.addEventListener("click", async () => {
    botao.disabled = true;
    const arte = new Image();
    arte.src = "/img/kaida-folha.webp";
    try {
      const [{ iniciarJogo }] = await Promise.all([import("./kaida/jogo"), arte.decode()]);
      porId("jogo").classList.add("jogando");
      iniciarJogo(porId("jogo"), arte, { mensagens: f.jogo, vida: f.jogoVida, moedas: f.jogoMoedas });
      botao.remove();
    } catch {
      botao.disabled = false;
    }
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
  new Letreiro(porId<HTMLCanvasElement>("nota"), { texto: media, cor: "#000", quebrada: "#fff", consertada: "#fff", altura: 22, ritmo: 1700 });
}

ligarNotebook();
montarFatias();
ligarFilaDeVisitas(f);
ligarPulso(f);
ligarPedidos(f);
ligarBanco(f);
ligarPrioridade(f);
desenharResultados(f);
ligarVale();
ligarJogo();
ligarEmail();
adiantarIde();
void pintarLetreiros();
