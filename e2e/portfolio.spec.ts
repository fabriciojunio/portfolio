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
  await expect(naTela).toHaveAttribute("src", "/img/conectagente.webp", { timeout: 8000 });
  await expect(naTela).toHaveAttribute("src", "/img/cardiocam.webp", { timeout: 8000 });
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
});

test("o Kaida só é baixado ao apertar Jogar, e anda com o teclado", async ({ page }) => {
  const erros = errosDaPagina(page);
  const pedidos: string[] = [];
  page.on("request", (r) => pedidos.push(r.url()));
  await page.goto("/");
  await rolarTudo(page);
  expect(pedidos.filter((u) => u.includes("kaida-folha"))).toEqual([]);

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

test("página e IDE levam uma à outra", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[href*="brecha.java"]').click();
  await expect(page).toHaveURL(/\/lab\?arquivo=/);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.getByRole("status", { name: "Inicializando IDE" })).toBeHidden();
  const detalhes = page.getByRole("button", { name: "Detalhes do projeto" });
  if (await detalhes.isVisible()) await detalhes.click();
  await page.getByRole("link", { name: "ver no portfólio" }).click();
  await expect(page).toHaveURL(/\/#brecha$/);
  await expect(page.locator("#brecha")).toBeInViewport();
});

test("a IDE mostra só os projetos principais", async ({ page, isMobile }) => {
  const erros = errosDaPagina(page);
  await page.goto("/lab?arquivo=%2Fprojetos%2Fcardiocam.py");
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.getByRole("status", { name: "Inicializando IDE" })).toBeHidden();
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
