# Portfólio de Fabrício Júnio

*[Read this in English](README.en.md)*

Desenvolvedor back-end Java e full stack.

[Portfólio](https://portfolio-a3qn.vercel.app) · [IDE no navegador](https://portfolio-a3qn.vercel.app/lab) · [English](https://portfolio-a3qn.vercel.app/en) · [Español](https://portfolio-a3qn.vercel.app/es)

## O que tem aqui

- **Página inicial** em português, inglês e espanhol, em HTML puro e TypeScript, sem framework. As demonstrações rodam na própria página: a fila sem internet do ConectAgente, o pedido desfeito da Feira do Comando, a invasão do brecha, a prioridade do crivo e o pulso simulado do CardioCam.
- **Kaida jogável.** A primeira região do jogo, com o mapa e as medidas do original em Unity, reescrita para o navegador. Só é baixada quando alguém aperta Jogar.
- **IDE em `/lab`**, em React e Monaco, com um trecho real de cada projeto e link para a linha de origem.

As demonstrações são simulações e estão identificadas como tal. O gráfico do CardioCam não é medição clínica.

## Como rodar

```bash
npm ci
npm run dev
```

O servidor local abre em `http://localhost:5173`.

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

## Como está organizado

| Pasta | O que guarda |
|---|---|
| `paginas/modelo.html` | o HTML da página inicial, com `{{chaves}}` no lugar dos textos |
| `paginas/textos/` | os textos de cada idioma |
| `scripts/gerar-paginas.mjs` | monta as três páginas antes do build |
| `src/pagina/` | estilo e demonstrações da página inicial |
| `src/pagina/kaida/` | regras, desenho e controles do jogo |
| `src/dados/` | projetos e trechos de código da IDE |
| `src/ide/`, `src/vfs/`, `src/commands/` | a IDE, os arquivos virtuais e o terminal |

Para mudar um texto, edite `paginas/textos/pt.json` e os outros dois idiomas. Um teste reprova se faltar chave em algum deles.

## Testes e segurança

Os testes cobrem as regras do jogo e das demonstrações, os três idiomas, os links entre a página e a IDE, o terminal e os cabeçalhos de segurança. No navegador, no computador e no celular, conferem também acessibilidade (WCAG 2.2 AA), telas de 320 px e a página sem JavaScript.

O CI roda auditoria de dependências, lint, testes e build. O fluxo de segurança roda CodeQL, gitleaks e OSV-Scanner a cada push, e o OWASP ZAP varre o site publicado toda semana. Detalhes em [SECURITY.md](SECURITY.md) e as decisões visuais em [DESIGN.md](DESIGN.md).

## Créditos

A arte do Kaida é do pacote Legacy Fantasy, de Anokolisa. As capturas usam também o Stringstar Fields.

Autor: [Fabrício Júnio](https://github.com/fabriciojunio).

## Contador de visitas

`api/visita.ts` conta quem entrou, de onde veio e o que clicou, sem cookie e sem guardar IP ou nome. O código
que separa um visitante do outro usa um sal aleatório que vale um dia e é apagado. A regra está em
`src/visitas/regras.ts` e a tabela em `db/visitas.sql`. Para ver o resumo:

```bash
npx vercel env run -e production -- node scripts/visitas.mjs 7
```
