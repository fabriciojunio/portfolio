// Monaco servido pelo próprio site, sem CDN, para a CSP continuar estrita.
//
// Entra só o que a IDE usa: o núcleo do editor, a busca, dobrar blocos e a
// coloração das linguagens dos projetos. O pacote inteiro tem mais de oitenta
// linguagens e os serviços de TypeScript, JSON, CSS e HTML, que servem para
// escrever código. Aqui ele só é lido.

import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import "monaco-editor/esm/vs/editor/contrib/find/browser/findController";
import "monaco-editor/esm/vs/editor/contrib/folding/browser/folding";
import "monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching";
import "monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution";
import "monaco-editor/esm/vs/basic-languages/go/go.contribution";
import "monaco-editor/esm/vs/basic-languages/java/java.contribution";
import "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";
import "monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution";
import "monaco-editor/esm/vs/basic-languages/yaml/yaml.contribution";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";

const ambiente: monaco.Environment = { getWorker: () => new editorWorker() };
Object.assign(self, { MonacoEnvironment: ambiente });

loader.config({ monaco: monaco as unknown as Parameters<typeof loader.config>[0]["monaco"] });
