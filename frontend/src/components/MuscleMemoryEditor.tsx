"use client";
import Editor, { loader, type OnMount } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import type { editor } from "monaco-editor";
import type { Lang } from "@/lib/api";
import type { Issue } from "@/lib/syntaxRulesEngine";
import type { EditorWordWrap } from "@/lib/practiceModel";
loader.config({ paths: { vs: "/vs" } });
type Props = {
  value: string;
  lang: Lang;
  ghost: string;
  stage: number;
  issues: Issue[];
  onChange: (v: string) => void;
  onLine: (l: number) => void;
  readOnly: boolean;
  jump: { line: number };
  initial: number;
  fontSize: number;
  wordWrap: EditorWordWrap;
};
export default function MemoryEditor(p: Props) {
  const ref = useRef<editor.IStandaloneCodeEditor | null>(null),
    api = useRef<Parameters<OnMount>[1] | null>(null),
    [ready, set] = useState(false);
  const decorations = useRef<editor.IEditorDecorationsCollection | null>(null);
  const mount: OnMount = (ed, m) => {
    ref.current = ed;
    api.current = m;
    if (p.stage === 3)
      ed.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Space, () => {});
    m.editor.defineTheme("lock", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "C69BFF" },
        { token: "number", foreground: "FFBA80" },
        { token: "string", foreground: "86EACA" },
      ],
      colors: {
        "editor.background": "#101118",
        "editor.lineHighlightBackground": "#1b1c29",
        "editorLineNumber.foreground": "#626477",
        "editorLineNumber.activeForeground": "#cdbee9",
      },
    });
    m.editor.setTheme("lock");
    ed.onDidChangeCursorPosition((e) => p.onLine(e.position.lineNumber));
    decorations.current = ed.createDecorationsCollection();
    ed.setPosition({ lineNumber: p.initial, column: 9 });
    ed.focus();
    p.onLine(p.initial);
    set(true);
  };
  useEffect(() => {
    const ed = ref.current,
      m = api.current,
      model = ed?.getModel();
    if (!ed || !m || !model) return;
    const errors = p.stage === 3 ? [] : p.issues;
    m.editor.setModelMarkers(
      model,
      "coach",
      errors.map((e) => ({
        startLineNumber: e.line,
        endLineNumber: e.line,
        startColumn: 1,
        endColumn: model.getLineMaxColumn(e.line),
        message: e.message,
        severity: m.MarkerSeverity.Error,
      })),
    );
  }, [p.issues, p.stage, ready]);
  useEffect(() => {
    const ed = ref.current,
      m = api.current,
      model = ed?.getModel();
    if (!ed || !m || !model || !ready) return;
    const lines = p.ghost.split("\n"),
      data: editor.IModelDeltaDecoration[] = [];
    if (p.stage === 1) {
      const l =
        p.lang === "cpp"
          ? Math.max(0, model.getLineCount() - 2)
          : model.getLineCount();
      for (let i = 1; i <= l; i++) {
        const actual = model.getLineContent(i),
          want = lines[i - 1];
        if (!want || actual.trim() === want.trim()) continue;
        const content = want.startsWith(actual)
          ? want.slice(actual.length)
          : actual.trim()
            ? ""
            : want.trimStart();
        if (content)
          data.push({
            range: new m.Range(i, actual.length + 1, i, actual.length + 1),
            options: {
              after: { content, inlineClassName: "ghostText" },
              showIfCollapsed: true,
            },
          });
      }
    }
    decorations.current?.set(data);
    let id = "";
    const end =
      p.lang === "cpp"
        ? Math.max(0, model.getLineCount() - 2)
        : model.getLineCount();
    const rest = lines.slice(end, p.lang === "cpp" ? -2 : undefined);
    if (p.stage === 1 && rest.length) {
      const el = document.createElement("div");
      el.className = "ghostRest";
      el.textContent = rest.join("\n");
      ed.changeViewZones((z) => {
        id = z.addZone({
          afterLineNumber: end,
          heightInLines: rest.length,
          domNode: el,
        });
      });
    }
    return () => {
      if (id && ed.getModel()) ed.changeViewZones((z) => z.removeZone(id));
    };
  }, [p.value, p.stage, p.ghost, p.lang, ready]);
  useEffect(() => {
    if (!p.jump.line) return;
    ref.current?.setPosition({ lineNumber: p.jump.line, column: 1 });
    ref.current?.revealLineInCenter(p.jump.line);
    ref.current?.focus();
  }, [p.jump]);
  return (
    <Editor
      language={p.lang === "py" ? "python" : "cpp"}
      theme="vs-dark"
      loading="Loading editor…"
      value={p.value}
      onMount={mount}
      onChange={(v) => p.onChange(v || "")}
      options={{
        readOnly: p.readOnly,
        fontFamily: "JetBrains Mono, monospace",
        fontLigatures: false,
        fontSize: p.fontSize,
        lineHeight: 25,
        tabSize: 4,
        autoIndent: "full",
        autoClosingBrackets: p.stage === 3 ? "never" : "always",
        autoClosingQuotes: p.stage === 3 ? "never" : "always",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        wordWrap: p.wordWrap,
        lineNumbersMinChars: 3,
        glyphMargin: false,
        folding: false,
        padding: { top: 16 },
        automaticLayout: true,
        quickSuggestions: false,
        suggestOnTriggerCharacters: false,
        wordBasedSuggestions: "off",
        snippetSuggestions: "none",
        inlineSuggest: { enabled: false },
        parameterHints: { enabled: false },
        acceptSuggestionOnEnter: "off",
        contextmenu: p.stage !== 3,
        hover: { enabled: p.stage !== 3 },
        suggest: { showWords: false, showSnippets: false },
      }}
    />
  );
}
