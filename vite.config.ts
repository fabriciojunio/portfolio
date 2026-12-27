import { resolve } from "node:path";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const raiz = import.meta.dirname;

/** Repete em desenvolvimento e na prévia as rotas que o vercel.json define em produção. */
function rotasDeProducao(): Plugin {
  const redirecionar: Connect.NextHandleFunction = (req, _res, next) => {
    const [caminho, busca = ""] = (req.url ?? "/").split("?");
    if (caminho === "/lab") req.url = `/lab.html${busca && `?${busca}`}`;
    if (/^\/(en|es)$/.test(caminho)) req.url = `${caminho}/index.html`;
    next();
  };
  return {
    name: "rotas-de-producao",
    configureServer: (servidor) => { servidor.middlewares.use(redirecionar); },
    configurePreviewServer: (servidor) => { servidor.middlewares.use(redirecionar); },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [react(), rotasDeProducao()],
  esbuild: {
    drop: ["console", "debugger"],
    target: "es2022",
  },
  build: {
    sourcemap: false,
    target: "es2022",
    rollupOptions: {
      input: ["index.html", "en/index.html", "es/index.html", "lab.html"].map((pagina) => resolve(raiz, pagina)),
      output: {
        manualChunks(id) {
          if (id.includes("react-dom")) return "vendor-react";
          if (id.includes("node_modules/react/")) return "vendor-react";
        },
      },
    },
    chunkSizeWarningLimit: 1200,
  },
  worker: {
    format: "es",
  },
});
