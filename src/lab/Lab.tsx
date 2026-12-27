import { useEffect, type MouseEvent } from "react";
import { MotionProvider } from "../motion/provider";
import Layout from "../ide/Layout";
import { useIDE } from "../state/useIDE";
import { aberturaPedida } from "./aberturaPelaUrl";

/**
 * Abre o arquivo pedido na URL e, se for o caso, já liga o painel de execução.
 *
 * É o que faz o botão "Rodar a demo interativa" da vitrine cair direto na
 * demo, em vez de largar a pessoa na IDE para procurar o arquivo na árvore.
 */
function useAberturaPelaUrl(): void {
  const { open, setRunPanel } = useIDE();

  useEffect(() => {
    const pedido = aberturaPedida(window.location.search);
    if (!pedido) return;

    open(pedido.caminho);
    if (pedido.rodar) setRunPanel(true);
  }, [open, setRunPanel]);
}

/**
 * Quem veio da página inicial volta para ela do jeito que a deixou, na mesma
 * altura e sem baixar nada de novo. Quem abriu a IDE direto segue o link.
 */
function voltar(evento: MouseEvent): void {
  const veioDaPagina = document.referrer && new URL(document.referrer).origin === location.origin
    && !new URL(document.referrer).pathname.startsWith("/lab");
  if (!veioDaPagina || history.length < 2) return;
  evento.preventDefault();
  history.back();
}

export default function Lab() {
  useAberturaPelaUrl();

  return (
    <MotionProvider>
      <a
        href="/"
        onClick={voltar}
        className="fixed top-1.5 right-4 z-70 text-[11px] font-mono font-semibold text-black bg-[#0fb457] hover:bg-white px-2.5 py-1.5"
      >
        ← voltar ao portfólio
      </a>
      <Layout />
    </MotionProvider>
  );
}
