export type Language =
  | "typescript"
  | "javascript"
  | "python"
  | "java"
  | "php"
  | "csharp"
  | "go"
  | "json"
  | "markdown"
  | "yaml"
  | "shell"
  | "sql"
  | "plaintext";

export interface VFile {
  path: string;
  name: string;
  language: Language;
  content: string;
  runnable?: RunKind;
  meta?: {
    project?: string;
    source?: string;
    page?: string;
    github?: string;
    demo?: string;
    demoNote?: string;
    stack?: string[];
    role?: string;
  };
}

export type RunKind =
  | "rppg"
  | "jogo";

export interface DirNode {
  type: "dir";
  name: string;
  path: string;
  children: TreeNode[];
}

export interface FileNode {
  type: "file";
  name: string;
  path: string;
  language: Language;
}

export type TreeNode = DirNode | FileNode;

export interface TerminalEntry {
  id: number;
  kind: "input" | "output" | "system";
  text: string;
}

export interface CommandDescriptor {
  id: string;
  label: string;
  hint?: string;
  shortcut?: string;
  group: "Arquivo" | "Visualizar" | "Navegar" | "Sistema" | "Projeto";
  run: () => void;
}
