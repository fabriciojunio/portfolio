import { useEffect, useRef, useState } from "react";
import { frasesDoIdioma } from "../pagina/frases";
import { iniciarJogo, type Acao } from "../pagina/kaida/jogo";

const f = frasesDoIdioma("pt-BR");
const BOTOES: [Acao, string][] = [["esquerda", "◀"], ["direita", "▶"], ["golpear", "Golpe"], ["impulso", "Impulso"], ["pular", "Pulo"]];

/** A mesma fase da página inicial, com o mesmo código, dentro do painel da IDE. */
export default function KaidaDemo() {
  const area = useRef<HTMLDivElement>(null);
  const [terminou, setTerminou] = useState(false);

  useEffect(() => {
    if (terminou) return;
    let parar: (() => void) | undefined;
    let desmontado = false;
    const arte = new Image();
    arte.src = "/img/kaida-folha.webp";
    void arte.decode().then(() => {
      if (desmontado || !area.current) return;
      parar = iniciarJogo(area.current, arte, { mensagens: f.jogo, vida: f.jogoVida, moedas: f.jogoMoedas }, () => setTerminou(true));
    });
    return () => {
      desmontado = true;
      parar?.();
    };
  }, [terminou]);

  return (
    <div ref={area} className="font-mono text-[12.5px] text-[#c4c4c4]">
      <div className="relative aspect-video bg-black">
        <canvas
          tabIndex={0}
          role="application"
          aria-label="Kaida, jogo de plataforma. Setas para andar, espaço para pular, J ou clique para golpear, Shift para o impulso, Esc para sair."
          className="absolute inset-0 w-full h-full [image-rendering:pixelated]"
        />
        {terminou && (
          <button type="button" onClick={() => setTerminou(false)} className="absolute inset-0 m-auto h-12 w-44 bg-[#10b35a] text-black font-semibold">
            {f.jogarDeNovo}
          </button>
        )}
        <p data-placar className="absolute left-2 top-2 whitespace-pre text-white pointer-events-none" />
      </div>
      <p data-aviso role="status" className="mt-3 min-h-10 leading-relaxed">
        Setas ou A e D andam, espaço pula, J ou clique do mouse golpeia. O Shift dá o impulso depois da primeira luz.
      </p>
      <div className="hidden pointer-coarse:flex gap-1.5 select-none" aria-hidden="true">
        {BOTOES.map(([acao, rotulo]) => (
          <button key={acao} type="button" tabIndex={-1} data-acao={acao} className="flex-1 h-12 bg-[#262626] text-white touch-none">
            {rotulo}
          </button>
        ))}
      </div>
    </div>
  );
}
