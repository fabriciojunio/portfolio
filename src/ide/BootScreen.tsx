import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { PROJETOS } from "../dados/projetos";

const STEPS = [
  { delay: 0,    text: "fabricio-shell v1.0  copyright (c) 2026 Fabrício Júnio",        tone: "dim" },
  { delay: 220,  text: "▸ verificando ambiente...",                                       tone: "muted" },
  { delay: 360,  text: "  interface React · TypeScript · Monaco",                   tone: "good" },
  { delay: 520,  text: "▸ inicializando workspace fabricio-junio/portfolio",              tone: "muted" },
  { delay: 700,  text: `  ${PROJETOS.length} projetos selecionados`,                               tone: "dim" },
  { delay: 860,  text: "  terminal virtual · digite ajuda",                             tone: "dim" },
  { delay: 1020, text: "  montando virtual file system",                                  tone: "dim" },
  { delay: 1180, text: "▸ subindo Monaco Editor",                                         tone: "muted" },
  { delay: 1340, text: "  tema 'fabricio-mono' aplicado",                                 tone: "dim" },
  { delay: 1500, text: "▸ exemplos selecionados e simulações no navegador",         tone: "good" },
  { delay: 1700, text: "▸ portfólio pronto · bem-vindo",                                    tone: "accent" },
];

const TONE = {
  dim:    "#6b6b6b",
  muted:  "#9a9a9a",
  good:   "#ededed",
  accent: "#ffffff",
} as const;

interface Props {
  onDone: () => void;
}

export default function BootScreen({ onDone }: Props) {
  const [step, setStep] = useState(0);
  const skippedRef = useRef(false);

  useEffect(() => {
    const timers = STEPS.map((s, i) =>
      setTimeout(() => {
        if (skippedRef.current) return;
        setStep(i + 1);
      }, s.delay),
    );
    const done = setTimeout(() => {
      if (!skippedRef.current) onDone();
    }, STEPS[STEPS.length - 1].delay + 600);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [onDone]);

  const skip = () => {
    skippedRef.current = true;
    onDone();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <m.div
      role="status"
      aria-label="Inicializando IDE"
      onClick={skip}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
      className="fixed inset-0 z-60 bg-[#0c0c0c] text-[#ededed] font-mono flex flex-col cursor-pointer"
    >
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-2xl px-6">
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-[#ffffff] text-[22px] leading-none">▮</span>
            <span className="text-[18px]">fabricio-junio</span>
            <span className="text-[12px] text-[#6b6b6b]">/ portfolio</span>
          </div>
          <div className="text-[13px] leading-[1.7]">
            {STEPS.slice(0, step).map((s, i) => (
              <m.div
                key={i}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
                style={{ color: TONE[s.tone as keyof typeof TONE] }}
              >
                {s.text}
              </m.div>
            ))}
            {step < STEPS.length && (
              <div className="text-[#6b6b6b]">
                <span className="inline-block w-2 h-[14px] bg-[#ffffff] align-middle animate-blink" />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="text-center pb-6 text-[11px] text-[#6b6b6b]">
        clique, enter ou esc para pular
      </div>
    </m.div>
  );
}
