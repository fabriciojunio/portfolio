import { porId, semMovimento, sorteio } from "./comum";

const LARGURA_DA_TELA = 1264;
const ALTURA_DA_TELA = 800;
const TROCA_DE_TELA_MS = 2800;
const ESPERA_DA_IMAGEM_MS = 5000;
const PAUSA_APOS_ERRO_MS = 800;
const TENTATIVAS_DE_IMAGEM = 4;
/** Uma tela de cada projeto da página, na ordem em que eles aparecem nela. */
export const TELAS = [
  "vitrine", "conectagente", "cardiocam", "feira", "authcore", "brecha", "crivo", "kaida-menu",
  "rastro", "caete", "aurora", "tentos", "atlas", "guarita", "alicerce",
];
/** Cantos do vidro na foto do notebook, em fração da largura e da altura. */
const VIDRO = [[0.3458, 0.02838], [0.9708, 0.07178], [0.91696, 0.64382], [0.29763, 0.53809]];

/** Imagens que chegam cortadas em faixas e se encaixam no centro da tela. */
export function montarFatias(): void {
  const quadros = [...document.querySelectorAll<HTMLElement>(".fatias")];
  for (const quadro of quadros) {
    const quantas = innerWidth < 700 ? 9 : 14;
    quadro.style.aspectRatio = quadro.dataset.r!;
    const faixas = Array.from({ length: quantas }, () => document.createElement("i"));
    quadro.append(...faixas);
    const cortar = () => {
      const [W, H] = [quadro.clientWidth, quadro.clientHeight];
      faixas.forEach((f, i) => {
        const topo = Math.round((i * H) / quantas);
        const fim = Math.round(((i + 1) * H) / quantas);
        f.style.top = `${topo}px`;
        f.style.height = `${fim - topo + (i < quantas - 1 ? 1 : 0)}px`;
        f.style.backgroundSize = `${W}px ${H}px`;
        f.style.backgroundPosition = `0 ${-topo}px`;
      });
    };
    new ResizeObserver(cortar).observe(quadro);
  }

  const carregar = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      carregar.unobserve(target);
      const imagem = `url(${(target as HTMLElement).dataset.img})`;
      for (const f of target.children) (f as HTMLElement).style.backgroundImage = imagem;
    }
  }, { rootMargin: "600px" });
  quadros.forEach((q) => carregar.observe(q));

  const nomes = [...document.querySelectorAll<HTMLElement>(".auto summary")];
  aoRolar(() => {
    for (const quadro of quadros) {
      const b = quadro.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) continue;
      const longe = (b.top + b.height / 2 - innerHeight / 2) / innerHeight;
      const p = semMovimento.matches ? 0 : Math.sign(longe) * Math.max(0, Math.abs(longe) - 0.24);
      [...quadro.children].forEach((f, i) => {
        (f as HTMLElement).style.transform = `translate3d(${(p * sorteio(i * 3 + quadro.dataset.img!.length) * b.width * 0.5).toFixed(1)}px,0,0)`;
      });
    }
    const maximo = innerWidth < 700 ? 100 : 125;
    for (const nome of nomes) {
      const b = nome.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) continue;
      const longe = Math.abs(b.top + b.height / 2 - innerHeight / 2) / (innerHeight / 2);
      const largura = semMovimento.matches ? 62 : 62 + (maximo - 62) * Math.max(0, 1 - longe * 1.5);
      nome.style.setProperty("--w", `${largura.toFixed(1)}%`);
    }
  });
}

function aoRolar(acao: () => void): void {
  let marcado = false;
  const pedir = () => {
    if (marcado) return;
    marcado = true;
    requestAnimationFrame(() => { marcado = false; acao(); });
  };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  pedir();
}

/** Encaixa um retângulo de W por H nos quatro cantos dados (homografia). */
export function matrizDeEncaixe(cantos: number[][], W: number, H: number): number[] {
  const [a, b, c, d] = cantos;
  const [dx1, dx2, sx] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]];
  const [dy1, dy2, sy] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]];
  const q = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / q;
  const k = (dx1 * sy - sx * dy1) / q;
  return [
    (b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W,
    (d[0] - a[0] + k * d[0]) / H, (d[1] - a[1] + k * d[1]) / H, 0, k / H,
    0, 0, 1, 0,
    a[0], a[1], 0, 1,
  ];
}

/**
 * Pede a imagem de novo quando ela falha ou trava no meio do caminho, o que acontece em rede ruim.
 * O endereço ganha um número para o navegador não esperar pelo pedido que travou.
 */
export function insistir(imagem: HTMLImageElement, aoChegar: () => void = () => undefined): void {
  const endereco = imagem.src;
  const chegou = () => imagem.complete && imagem.naturalWidth > 0;
  let tentativa = 0;
  let espera = 0;
  const vigiar = () => {
    clearTimeout(espera);
    if (tentativa < TENTATIVAS_DE_IMAGEM) espera = window.setTimeout(pedirDeNovo, ESPERA_DA_IMAGEM_MS * (tentativa + 1));
  };
  const pedirDeNovo = () => {
    if (chegou() || tentativa >= TENTATIVAS_DE_IMAGEM) return;
    tentativa += 1;
    imagem.src = `${endereco}?t=${tentativa}`;
    vigiar();
  };
  imagem.addEventListener("load", () => {
    clearTimeout(espera);
    imagem.style.visibility = "";
    aoChegar();
  });
  imagem.addEventListener("error", () => {
    imagem.style.visibility = "hidden";
    clearTimeout(espera);
    espera = window.setTimeout(pedirDeNovo, PAUSA_APOS_ERRO_MS);
  });
  if (chegou()) aoChegar();
  else if (imagem.complete) pedirDeNovo();
  else vigiar();
}

/** Notebook da capa, com as telas dos projetos passando dentro do vidro. */
export function ligarNotebook(): void {
  const figura = porId("figura");
  const visor = porId("visor");
  visor.hidden = true;
  insistir(figura.querySelector("img")!, () => (visor.hidden = false));
  new ResizeObserver(() => {
    const cantos = VIDRO.map(([x, y]) => [x * figura.clientWidth, y * figura.clientHeight]);
    visor.style.transform = `matrix3d(${matrizDeEncaixe(cantos, LARGURA_DA_TELA, ALTURA_DA_TELA).join(",")})`;
  }).observe(figura);

  const telas = TELAS.map(() => {
    const imagem = new Image(LARGURA_DA_TELA, ALTURA_DA_TELA);
    imagem.alt = "";
    return imagem;
  });
  // São quinze imagens: cada uma só é baixada quando a anterior entra na tela.
  const carregar = (i: number) => {
    if (telas[i].src) return;
    telas[i].src = `/img/${TELAS[i]}.webp`;
    insistir(telas[i]);
  };
  carregar(0);
  telas[0].className = "on";
  visor.append(...telas);

  let atual = 0;
  let visivel = true;
  new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(figura);
  setInterval(() => {
    if (!visivel || document.hidden) return;
    const proxima = (atual + 1) % telas.length;
    carregar(proxima);
    if (!telas[proxima].naturalWidth || !telas[proxima].complete) return;
    telas.forEach((t) => t.classList.remove("era"));
    telas[atual].className = "era";
    telas[proxima].className = "on";
    atual = proxima;
    carregar((atual + 1) % telas.length);
  }, TROCA_DE_TELA_MS);
}
