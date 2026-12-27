import { Suspense, lazy, useEffect } from "react";
import { useIDE } from "../state/useIDE";
import MarkdownView from "./MarkdownView";
import ProjectMeta from "./ProjectMeta";
import { THEME_NAME, defineTheme } from "./theme";

const MonacoEditor = lazy(async () => {
  await import("./monaco-setup");
  const m = await import("@monaco-editor/react");
  return { default: m.default };
});

/** O código em texto simples, no mesmo lugar e tamanho, enquanto o editor é baixado. */
function CodigoSimples({ codigo }: { codigo: string }) {
  return (
    <pre className="h-full overflow-auto m-0 pt-4 pl-13 pr-4 font-mono text-[12px] md:text-[13px] leading-[21px] text-[#c4c4c4] whitespace-pre-wrap">
      {codigo}
    </pre>
  );
}

export default function Editor() {
  const { activeFile } = useIDE();

  // Baixa o editor logo depois da primeira pintura, antes de alguém abrir um arquivo.
  useEffect(() => {
    void import("./monaco-setup");
    void import("@monaco-editor/react");
  }, []);

  if (!activeFile) {
    return (
      <div className="flex-1 flex items-center justify-center text-[#6b6b6b] font-mono text-[12px] bg-[#0c0c0c]">
        nenhum arquivo aberto. abra um pela sidebar ou Ctrl/⌘+P.
      </div>
    );
  }

  // Markdown não precisa do Monaco — renderiza limpo e leve.
  if (activeFile.language === "markdown") {
    return (
      <div className="flex-1 overflow-y-auto bg-[#0c0c0c]">
        {activeFile.meta && <ProjectMeta file={activeFile} />}
        <MarkdownView source={activeFile.content} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#0c0c0c]">
      {activeFile.meta && <ProjectMeta file={activeFile} />}
      <div className="flex-1 min-h-0">
        <Suspense
          fallback={
            <CodigoSimples codigo={activeFile.content} />
          }
        >
          <MonacoEditor
            key={activeFile.path}
            height="100%"
            theme={THEME_NAME}
            language={activeFile.language === "json" ? "javascript" : activeFile.language}
            value={activeFile.content}
            path={activeFile.path}
            loading={<CodigoSimples codigo={activeFile.content} />}
            beforeMount={(monaco) => defineTheme(monaco)}
            options={{
              readOnly: true,
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              fontSize: window.innerWidth < 768 ? 12 : 13,
              lineNumbersMinChars: 3,
              lineHeight: 21,
              fontLigatures: true,
              minimap: {
                enabled: window.innerWidth >= 768,
                renderCharacters: false,
                side: "right",
                scale: 1,
              },
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              cursorBlinking: "phase",
              cursorSmoothCaretAnimation: "on",
              renderLineHighlight: "line",
              padding: { top: 16, bottom: 24 },
              wordWrap: "on",
              wrappingIndent: "indent",
              guides: {
                indentation: true,
                highlightActiveIndentation: true,
              },
              bracketPairColorization: {
                enabled: true,
                independentColorPoolPerBracketType: false,
              },
              scrollbar: {
                vertical: "auto",
                horizontal: "auto",
                useShadows: false,
                verticalScrollbarSize: 10,
                horizontalScrollbarSize: 10,
              },
              overviewRulerLanes: 0,
              overviewRulerBorder: false,
              hideCursorInOverviewRuler: true,
              renderWhitespace: "none",
              folding: true,
              contextmenu: false,
              quickSuggestions: false,
              hover: { enabled: false },
              suggestOnTriggerCharacters: false,
              automaticLayout: true,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
