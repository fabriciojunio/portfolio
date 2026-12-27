# Fabrício Júnio's portfolio

*[Leia em português](README.md)*

Java back-end and full stack developer.

[Portfolio](https://portfolio-a3qn.vercel.app/en) · [In-browser IDE](https://portfolio-a3qn.vercel.app/lab)

## What is here

- **Home page** in Portuguese, English and Spanish, in plain HTML and TypeScript, with no framework. The demos run on the page itself: ConectAgente's offline queue, Feira do Comando's undone order, the brecha break-in, crivo's priority rule and CardioCam's simulated pulse.
- **Playable Kaida.** The first region of the game, with the map and measurements of the Unity original, rewritten for the browser. It is only downloaded when someone presses Play.
- **IDE at `/lab`**, in React and Monaco, with a real excerpt from each project and a link to its source.

The demos are simulations and are labelled as such. The CardioCam chart is not a clinical measurement.

## Running it

```bash
npm ci
npm run dev
```

The local server opens at `http://localhost:5173`.

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

## Layout

| Folder | What it holds |
|---|---|
| `paginas/modelo.html` | the home page HTML, with `{{keys}}` in place of the texts |
| `paginas/textos/` | the texts in each language |
| `scripts/gerar-paginas.mjs` | builds the three pages before the build |
| `src/pagina/` | styles and demos of the home page |
| `src/pagina/kaida/` | rules, drawing and controls of the game |
| `src/dados/` | projects and code excerpts shown in the IDE |
| `src/ide/`, `src/vfs/`, `src/commands/` | the IDE, its virtual files and the terminal |

## Tests and security

The tests cover the rules of the game and the demos, the three languages, the links between the page and the IDE, the terminal and the security headers. In the browser, on desktop and mobile, they also check accessibility (WCAG 2.2 AA), 320 px screens and the page without JavaScript.

CI runs a dependency audit, lint, tests and build. The security workflow runs CodeQL, gitleaks and OSV-Scanner on every push, and OWASP ZAP scans the published site every week. Details in [SECURITY.en.md](SECURITY.en.md).

## Credits

Kaida's art comes from the Legacy Fantasy pack, by Anokolisa. The screenshots also use Stringstar Fields.

Author: [Fabrício Júnio](https://github.com/fabriciojunio).
