import { cor, criar, porId, semMovimento, sorteio } from "./comum";
import type { Frases } from "./frases";
import { FilaDeVisitas, lerPulso, priorizar, recusar } from "./regras";

const ENVIO_MS = 320;
const EVENTO_DA_SAGA_MS = 620;
const BPM = 72;
const SEGUNDOS_NA_TELA = 5;

export function ligarFilaDeVisitas(f: Frases): void {
  const fila = new FilaDeVisitas();
  const rede = porId("rede");
  let espera = 0;
  const pintar = (id: string, visitas: number[]) => {
    const caixa = porId(id);
    for (const b of [...caixa.children]) if (!visitas.includes(Number(b.textContent))) b.remove();
    const naTela = new Set([...caixa.children].map((b) => Number(b.textContent)));
    caixa.append(...visitas.filter((n) => !naTela.has(n)).map((n) => criar("b", String(n))));
  };
  const mostrar = () => {
    pintar("pa", fila.aparelho);
    pintar("ps", fila.servidor);
    porId("qa").textContent = String(fila.aparelho.length);
    porId("qs").textContent = String(fila.servidor.length);
  };
  const escoar = () => {
    clearTimeout(espera);
    if (!fila.rede || !fila.aparelho.length) return;
    espera = window.setTimeout(() => { fila.enviar(); mostrar(); escoar(); }, ENVIO_MS);
  };
  rede.addEventListener("click", () => {
    fila.rede = !fila.rede;
    rede.setAttribute("aria-pressed", String(fila.rede));
    rede.textContent = fila.rede ? f.comSinal : f.semSinal;
    escoar();
  });
  porId("visita").addEventListener("click", () => { fila.registrar(); mostrar(); escoar(); });
  mostrar();
}

export function ligarBanco(f: Frases): void {
  const secao = porId("brecha");
  const resposta = porId("resp");
  const responder = (segurou: boolean) => {
    secao.classList.toggle("caiu", !segurou);
    secao.classList.toggle("segurou", segurou);
    const [forte, texto] = segurou ? f.bancoSegurou : f.bancoVazou;
    const corpo = segurou
      ? `GET /v2/contas/200\n${f.sessao}`
      : 'GET /v1/contas/200\n{ "id": 200, "clienteId": 2, "saldo": … }';
    const explicacao = criar("p");
    explicacao.append(criar("b", forte), ` ${texto}`);
    resposta.replaceChildren(criar("strong", segurou ? "404" : "200"), criar("pre", corpo), explicacao);
  };
  porId("b1").addEventListener("click", () => responder(false));
  porId("b2").addEventListener("click", () => responder(true));
}

export function ligarPedidos({ saga }: Frases): void {
  type Passo = [coluna: number, texto: string, classe?: "v" | "r"];
  const comeco: Passo[] = [[1, saga.criado], [2, saga.reserva]];
  const roteiros: Record<"cafe" | "oleo", Passo[]> = {
    cafe: [...comeco, [3, saga.aprova, "v"], [2, saga.baixa], [1, saga.confirmado, "v"]],
    oleo: [...comeco, [3, saga.recusa, "r"], [2, saga.devolve, "v"], [1, saga.cancelado, "r"]],
  };
  const trilhos = porId("trilhos");
  let agendados: number[] = [];
  const pedir = (produto: "cafe" | "oleo") => {
    agendados.forEach(clearTimeout);
    trilhos.querySelectorAll(".ev").forEach((e) => e.remove());
    agendados = roteiros[produto].map(([coluna, texto, classe = ""], i) => window.setTimeout(() => {
      const evento = criar("div", texto, `ev ${classe}`);
      evento.style.setProperty("--c", String(coluna));
      evento.style.gridRow = String(i + 2);
      trilhos.append(evento);
    }, semMovimento.matches ? 0 : i * EVENTO_DA_SAGA_MS));
    porId("cafe").classList.toggle("contorno", produto !== "cafe");
    porId("oleo").classList.toggle("contorno", produto !== "oleo");
  };
  porId("cafe").addEventListener("click", () => pedir("cafe"));
  porId("oleo").addEventListener("click", () => pedir("oleo"));
  pedir("oleo");
}

export function ligarPrioridade(f: Frases): void {
  const botoes = [...porId("sev").querySelectorAll<HTMLButtonElement>("button")];
  const epss = porId<HTMLInputElement>("epss");
  const kev = porId<HTMLInputElement>("kev");
  const caixa = porId("nivel");
  let severidade = 1;
  const cores = { 1: "var(--vermelho)", 2: "#fff", 3: "#fff", 4: "var(--verde)" };
  const decidir = () => {
    porId("ev").textContent = epss.value;
    const p = priorizar(severidade, Number(epss.value), kev.checked, f.motivos);
    caixa.style.setProperty("--n", cores[p.nivel]);
    caixa.querySelector("b")!.textContent = `P${p.nivel}`;
    caixa.querySelector("p")!.textContent = f.prazo(p.dias, p.motivo);
  };
  for (const botao of botoes) {
    botao.addEventListener("click", () => {
      severidade = Number(botao.dataset.s);
      botoes.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      decidir();
    });
  }
  epss.addEventListener("input", decidir);
  kev.addEventListener("change", decidir);
  decidir();
}

/** Precisão média publicada em docs/resultados.md do rastro. */
const RESULTADOS_DO_RASTRO = [0.748, 0.556, 0.454, 0.413, 0.16];

export function desenharResultados(f: Frases): void {
  porId("barras").append(...RESULTADOS_DO_RASTRO.map((valor, i) => {
    const linha = criar("div", "", i === 0 ? "meu" : "");
    const barra = criar("i");
    barra.style.setProperty("--w", `${valor * 100}%`);
    linha.append(criar("span", f.modelos[i]), criar("span", valor.toFixed(3).replace(".", f.decimal)), barra);
    return linha;
  }));
}

export function ligarCorte(f: Frases): void {
  const corte = porId<HTMLInputElement>("corte");
  const tipos = ["meu", "perda", ""];
  const linhas = f.efeitoDoCorte.map((nome, i) => {
    const linha = criar("div", "", tipos[i]);
    const [valor, barra] = [criar("span"), criar("i")];
    linha.append(criar("span", nome), valor, barra);
    return { linha, valor, barra };
  });
  porId("efeito").append(...linhas.map((l) => l.linha));
  const decidir = () => {
    const r = recusar(Number(corte.value));
    porId("recusados").textContent = String(Math.round(r.recusados * 100));
    [r.calotesEvitados, r.bonsRecusados, r.caloteQueSobra].forEach((parte, i) => {
      linhas[i].valor.textContent = `${(parte * 100).toFixed(1).replace(".", f.decimal)}%`;
      linhas[i].barra.style.setProperty("--w", `${parte * 100}%`);
    });
    corte.setAttribute("aria-valuetext", `${porId("recusados").textContent}%`);
  };
  corte.addEventListener("input", decidir);
  decidir();
}

export function ligarPulso(f: Frases): void {
  const tela = porId<HTMLCanvasElement>("pulso");
  const luz = porId<HTMLInputElement>("luz");
  const ctx = tela.getContext("2d")!;
  const [verde, vermelho] = [cor("--verde"), cor("--vermelho")];
  let visivel = false;
  let pedido = 0;
  const desenhar = (agora: number) => {
    pedido = 0;
    const leitura = lerPulso(Number(luz.value));
    const { width: W, height: H } = tela;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = leitura.confiavel ? verde : vermelho;
    ctx.lineWidth = Math.max(2, H / 90);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) {
      const t = agora / 1000 - SEGUNDOS_NA_TELA * (1 - x / W);
      const fase = 2 * Math.PI * (BPM / 60) * t;
      const onda = 0.75 * Math.sin(fase) + 0.25 * Math.sin(2 * fase + 0.9);
      const y = H / 2 - (onda * leitura.pulso + sorteio(Math.round(t * 60)) * leitura.ruido) * H * 0.36;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (visivel && !semMovimento.matches) pedir();
  };
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(desenhar); };
  const mostrar = () => {
    const { confiavel } = lerPulso(Number(luz.value));
    porId("bpm").textContent = confiavel ? String(BPM) : "--";
    porId("veredito").textContent = confiavel ? f.pulsoFirme : f.pulsoFraco;
    pedir();
  };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    tela.width = tela.clientWidth * d;
    tela.height = tela.clientHeight * d;
    pedir();
  }).observe(tela);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; pedir(); }).observe(tela);
  luz.addEventListener("input", mostrar);
  mostrar();
}
