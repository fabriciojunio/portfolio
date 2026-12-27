// Cartão que aparece quando alguém cola o link do portfólio. Usa a própria capa do site.
// Rode com a prévia no ar: npm run build && npm run preview, e em outro terminal: node scripts/gerar-cartao-og.mjs
import { chromium } from "@playwright/test";

const ENDERECO = process.argv[2] ?? "http://localhost:4173";

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await pagina.goto(ENDERECO, { waitUntil: "networkidle" });
await pagina.addStyleTag({
  content: `
    .topo, .fatos, .ident .passos, .ident > p:not(.cargo) { display: none !important }
    .capa { --nome: 300px; min-height: 630px; height: 630px; padding: 0 }
    #nome { top: 44px }
    .capa-pe { top: 370px }
    .figura { width: 450px; right: 40px; bottom: 6px }
    .ident { max-width: 460px }
    .ident .sob { font-size: 132px }
    .ident .cargo { font-size: 30px }
    .capa-pe { padding-bottom: 44px }`,
});
await pagina.waitForTimeout(600);
await pagina.screenshot({ path: "public/og.png" });
await navegador.close();
