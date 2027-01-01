import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

function errosDaPagina(page: Page): string[] {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  return erros;
}

async function rolarTudo(page: Page): Promise<void> {
  const altura = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < altura; y += 700) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(40);
  }
}

for (const [caminho, cargo] of [
  ["/", "Desenvolvedor back-end Java e full stack"],
  ["/en", "Java back-end and full stack developer"],
  ["/es", "Desarrollador back-end Java y full stack"],
]) {
  test(`a página ${caminho} abre inteira, sem erro e acessível`, async ({ page }) => {
    const erros = errosDaPagina(page);
    await page.goto(caminho);
    await expect(page.locator(".cargo")).toHaveText(cargo);
    await rolarTudo(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(erros).toEqual([]);
    await page.screenshot({ path: test.info().outputPath("pagina.png"), fullPage: true });
  });
}

test("o notebook troca de projeto mesmo com os efeitos do sistema desligados", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const naTela = page.locator("#visor img.on");
  await expect(naTela).toHaveAttribute("src", "/img/vitrine.webp");
  await expect(naTela).toHaveAttribute("src", "/img/brecha.webp", { timeout: 8000 });
  await expect(naTela).toHaveAttribute("src", "/img/conectagente.webp", { timeout: 8000 });
});

test("o notebook aparece mesmo quando a imagem trava ou falha no caminho", async ({ page }) => {
  let pedidos = 0;
  await page.route(/\/img\/notebook\.webp/, async (rota) => {
    pedidos += 1;
    if (pedidos === 1) return; // trava: o pedido nunca responde
    if (pedidos === 2) return rota.abort();
    await rota.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("#visor")).toBeHidden();
  await expect(page.locator("#visor")).toBeVisible({ timeout: 15000 });
  expect(await page.locator("#figura > img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
});

test("cabe em telas de 320 px sem rolar para o lado", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const caminho of ["/", "/en", "/es"]) {
    await page.goto(caminho);
    await rolarTudo(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), caminho).toBeLessThanOrEqual(0);
  }
});

test("a página continua legível sem JavaScript", async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await contexto.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "AuthCore" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Escrever para mim" })).toHaveAttribute("href", "mailto:junioad555@gmail.com");
  await contexto.close();
});

test("as demonstrações respondem", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Sem sinal" }).click();
  await expect(page.locator("#qs")).toHaveText("3");
  await expect(page.locator("#qa")).toHaveText("0");

  await expect(page.locator("#bpm")).toHaveText("72");
  await page.getByLabel("Luz no rosto").fill("10");
  await expect(page.locator("#bpm")).toHaveText("--");

  await page.getByRole("button", { name: "Pedir na v1" }).click();
  await expect(page.locator("#resp strong")).toHaveText("200");
  await page.getByRole("button", { name: "Pedir na v2" }).click();
  await expect(page.locator("#resp strong")).toHaveText("404");

  await page.getByRole("button", { name: "Pedir café" }).click();
  await expect(page.locator("#trilhos")).toContainText("Pedido confirmado");

  await page.getByRole("checkbox", { name: /KEV/ }).check();
  await expect(page.locator("#nivel")).toContainText("Corrigir em 7 dias");

  await expect(page.locator("#efeito")).toContainText("51,3%");
  await page.getByLabel("Recusar os clientes de maior risco").fill("0");
  await expect(page.locator("#recusados")).toHaveText("0");
  await expect(page.locator("#efeito")).toContainText("22,1%");
});

test("o Kaida abre na hora ao apertar Jogar, e anda com o teclado", async ({ page }) => {
  const erros = errosDaPagina(page);
  await page.goto("/");
  await rolarTudo(page);
  await page.getByRole("button", { name: "Jogar" }).click();
  const jogo = page.locator("#jogo");
  await expect(jogo.locator("[data-placar]")).toHaveText(/Vida 5\/5\s+Moedas 0\/54/);
  await expect(jogo.locator("canvas")).toBeFocused();
  await page.keyboard.down("ArrowRight");
  await expect(jogo.locator("[data-aviso]")).toHaveText(/Você lembrou do impulso/, { timeout: 8000 });
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(jogo.locator("canvas")).not.toBeFocused();
  expect(erros).toEqual([]);
});

test("com a rede travada, Jogar avisa que está carregando e o jogo abre depois", async ({ page }) => {
  let pedidos = 0;
  await page.route(/kaida-folha/, async (rota) => {
    pedidos += 1;
    if (pedidos > 1) await rota.continue(); // o primeiro pedido nunca responde
  });
  await page.goto("/");
  await page.locator("#jogar").click();
  await expect(page.locator("#jogar")).toHaveText("Carregando o jogo");
  await expect(page.locator("#jogo canvas")).toBeFocused({ timeout: 15000 });
});

test("no celular os botões ficam parados e na tela, em pé e deitado", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no toque");
  await page.goto("/");
  await page.locator("#jogar").tap();
  const andar = page.locator("[data-acao=direita]");
  await expect(andar).toBeInViewport({ ratio: 1 });
  const antes = await andar.boundingBox();
  await andar.dispatchEvent("pointerdown", { pointerType: "touch" });
  await expect(page.locator("[data-aviso]")).toHaveText(/botão Impulso no celular/, { timeout: 15000 });
  await andar.dispatchEvent("pointerup", { pointerType: "touch" });
  expect(await andar.boundingBox()).toEqual(antes);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator("#jogo").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  for (const acao of ["esquerda", "direita", "golpear", "impulso", "pular"]) await expect(page.locator(`[data-acao=${acao}]`)).toBeInViewport({ ratio: 1 });
});

test("o jogo termina quando sai da tela, e o botão começa outro", async ({ page }) => {
  await page.goto("/");
  const jogar = page.locator("#jogar");
  const tela = page.locator("#jogo canvas");
  await jogar.click();
  await expect(tela).toBeVisible();
  await expect(jogar).toBeHidden();
  await page.waitForTimeout(400);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(tela).toBeHidden();
  await expect(jogar).toHaveText("Jogar novamente");
  await jogar.click();
  await expect(tela).toBeVisible();
  await expect(page.locator("[data-placar]")).toContainText("0/54");
});

test("a Kaida golpeia com J e com o clique do mouse, e o javali cai", async ({ page, isMobile }) => {
  test.slow();
  test.skip(isMobile, "no celular o golpe é pelo botão");
  await page.goto("/");
  await page.getByRole("button", { name: "Jogar" }).click();
  const tela = page.locator("#jogo canvas");
  const aviso = page.locator("#jogo [data-aviso]");
  await expect(tela).toBeFocused();
  // Anda golpeando até acertar: contar segundos falharia em máquina lenta.
  await page.keyboard.down("ArrowRight");
  await expect(async () => {
    await tela.click();
    await expect(aviso).toHaveText(/Acertou o javali|Javali derrotado/, { timeout: 100 });
  }).toPass({ timeout: 60_000, intervals: [500] });
  await page.keyboard.up("ArrowRight");
  await expect(async () => {
    await page.keyboard.press("KeyJ");
    await expect(aviso).toHaveText(/Javali derrotado/, { timeout: 100 });
  }).toPass({ timeout: 20_000, intervals: [50] });
});

test("página e IDE levam uma à outra", async ({ page, context }) => {
  await page.goto("/");
  const nova = context.waitForEvent("page");
  await page.locator('a[href*="brecha.java"]').click();
  const ide = await nova;
  await expect(ide).toHaveURL(/\/lab\?arquivo=/);
  await expect(ide.locator(".monaco-editor")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  const detalhes = ide.getByRole("button", { name: "Detalhes do projeto" });
  if (await detalhes.isVisible()) await detalhes.click();
  await ide.getByRole("link", { name: "ver no portfólio" }).click();
  await expect(ide).toHaveURL(/\/#brecha$/);
  await expect(ide.locator("#brecha")).toBeInViewport();
});

test("a IDE mostra só os projetos principais", async ({ page, isMobile }) => {
  const erros = errosDaPagina(page);
  await page.goto("/lab?arquivo=%2Fprojetos%2Fcardiocam.py");
  await expect(page.locator(".monaco-editor")).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Arquivos", exact: true }).click();
  const arvore = page.getByRole("navigation", { name: "Estrutura de arquivos" });
  await expect(arvore.getByRole("button", { name: /\.(java|py|ts|go|cs)$/ })).toHaveCount(13);
  await expect(arvore.getByText("bicudo")).toHaveCount(0);
  expect(erros).toEqual([]);
});

test("o Kaida também roda dentro da IDE", async ({ page }) => {
  await page.goto("/lab?arquivo=%2Fprojetos%2Fkaida.cs&run=1");
  const painel = page.getByRole("complementary", { name: "Painel de execução" });
  await expect(painel.locator("[data-placar]")).toHaveText(/Vida 5\/5/);
  await page.getByRole("button", { name: "Fechar painel run" }).click();
  await expect(painel).toHaveCount(0);
});
