import type { Lang } from "./api";
export type Issue = { line: number; category: string; message: string };
export function analyze(code: string, lang: Lang, complete = false): Issue[] {
  const py = lang === "py",
    lines = code.split("\n").map((l) =>
      l
        .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "0")
        .split(py ? "#" : "//")[0]
        .trimEnd(),
    ),
    text = lines.join("\n");
  const issues: Issue[] = [];
  const stack: { char: string; line: number }[] = [];
  const push = (line: number, category: string, message: string) => {
    if (!issues.some((i) => i.line === line && i.category === category))
      issues.push({ line, category, message });
  };
  const helpers = lines
    .filter((l) => /^    def /.test(l))
    .map((l) => l.match(/def (\w+)/)?.[1]);
  let prev = "";
  let indent = 0;
  lines.forEach((l, i) => {
    const s = l.trim(),
      n = i + 1;
    if (!s) return;
    const add = (c: string, m: string) => push(n, c, m);
    for (const c of l) {
      if ("({[".includes(c)) stack.push({ char: c, line: n });
      const k = ")}]".indexOf(c);
      if (k >= 0 && stack.pop()?.char !== "({["[k])
        add("Brackets", "Closing bracket ka pair check karo.");
    }
    const condition = py
      ? /^(?:if|elif|while)\s+.*?(?=:|$)/.exec(s)?.[0]
      : s.match(/\b(?:if|while)\s*\([^)]*\)/)?.[0];
    if (condition && /[^=!:<>]=[^=]/.test(condition))
      add(
        py ? "Comparison" : "Equality",
        "Compare karna hai? Single = ki jagah == lagao.",
      );
    const before = lines.slice(0, i + 1).join("\n");
    if (py) {
      if (
        /^(?:if|while|for|else|elif|def|class|try|except|with)\b/.test(s) &&
        !s.includes(":") &&
        !/[,(\\]$/.test(s)
      )
        add("Colon", "Block shuru karne ke liye : lagao.");
      if (
        ((/\b(?:dfs|helper|visit|traverse)\s*\(/.test(s) &&
          !/(?:self\.|def )(?:dfs|helper|visit|traverse)\(/.test(s) &&
          !/^\s*def (?:dfs|helper|visit|traverse)\(/m.test(text)) ||
          helpers.some(
            (h) => h && new RegExp(`(?<![.\\w])${h}\\s*\\(`).test(s),
          )) &&
        !s.startsWith("def ")
      )
        add("Helper call", "Class helper ko self. ke saath call karo.");
      if (
        /\bq\.pop\(\)/.test(s) &&
        (/deque/.test(text) || !/^\s*q\s*=\s*\[/m.test(text))
      )
        add(
          "FIFO",
          "BFS mein q.popleft() use karo, pop() last node nikaalega.",
        );
      if (/^def .*?=\s*(\[\]|\{\})/.test(s))
        add(
          "Mutable default",
          "Default list calls mein share hoti hai. None se shuru karo.",
        );
      if (
        /root\.(val|left|right)/.test(l) &&
        !/(?:if|while)\s+(?:not\s+)?root\b|root\s+(?:is|and)|not\s+root\b/.test(
          before,
        )
      )
        add("Python guard", "Pehle if not root: se None ko handle karo.");
      const spaces = l.length - s.length;
      if (
        (prev.endsWith(":") && spaces <= indent) ||
        spaces % 4 !== 0 ||
        /^\t/.test(l)
      )
        add("Indentation", "Block ke andar 4 spaces ka indent rakho.");
      indent = spaces;
      prev = s;
      if (/^def (?:solve|depth|size|height|count)\(/.test(s)) {
        let body = s.split(":").slice(1).join(":");
        let ended = false;
        for (const following of lines.slice(i + 1)) {
          if (!following) continue;
          if (following.search(/\S/) <= spaces) {
            ended = true;
            break;
          }
          body += "\n" + following;
        }
        if (
          (complete ||
            ended ||
            /^def .+:\s*\S/.test(s) ||
            /^\s*(?:\d+|None|True|False)\s*$/.test(body)) &&
          !/\breturn\s+\S/.test(body)
        )
          add(
            "Python return",
            "Function se result return karo, warna None milega.",
          );
      }
    } else {
      if (/\b(?:root|node)\s*\.\s*(?:val|left|right|next)/.test(s))
        add("Pointer access", "Pointer hai! root.left nahi, root->left likho.");
      if (
        /root\s*->/.test(s) &&
        !/(?:if|while)\s*\(\s*!?\s*root\b|!\s*root\b|root\s*(?:==|!=|&&|\?)/.test(
          before,
        )
      )
        add(
          "Null guard",
          "root-> access se pehle if (!root) se empty case sambhalo.",
        );
      if (/for\s*\(.*\bq\.size\s*\(/.test(l))
        add(
          "Level size",
          "Queue badalti hai. Loop se pehle int n = q.size(); rakho.",
        );
      if (
        /^(?:return\b|(?:int|bool|double|auto|long|Node\*|TreeNode\*)\s+\w+|[\w.>\-]+\s*(?:[+\-]?=|\.\w+\())/.test(
          s,
        ) &&
        !/[;{},:+=\-*/]$/.test(s) &&
        !/^\w+\s+\w+\(.*\)$/.test(s.replace(/^return /, "!")) &&
        !s.endsWith("(")
      )
        add("Semicolon", "Statement ke end mein ; lagao.");
      if (
        /\(.*\bint\s+(?:maxi|ans|diameter|best)\b.*\)/.test(l) &&
        /^(void|int|auto|bool) /.test(s)
      )
        add("Reference", "Shared accumulator ke liye int& use karo.");
      const decl = s.match(
        /^(?:std::)?(?:vector|queue|stack|map|unordered_map|pair|deque)\s*<[^;=({]*/,
      )?.[0];
      if (
        decl &&
        (decl.match(/</g) || []).length !== (decl.match(/>/g) || []).length
      )
        add("STL type", "STL template ka closing > check karo.");
      if (
        /^(?:int|long long|double|bool|string|vector<.+>|TreeNode\*|Node\*)\s+\w+\s*\([^)]*\)\s*\{/.test(
          s,
        )
      ) {
        let depth = 0,
          body = "";
        for (const char of lines
          .slice(i)
          .join("\n")
          .split("{")
          .slice(1)
          .join("{")) {
          if (char === "}" && depth === 0) break;
          if (char === "{") depth++;
          if (char === "}") depth--;
          body += char;
        }
        if (
          (complete ||
            s.includes("}") ||
            (/}\s*$/.test(text) && body.trim())) &&
          !/\breturn\s*[^;\s]/.test(body)
        )
          add("Return", "Non-void function ko answer return karna hai.");
      }
      if (
        /\bq\.front\(\)/.test(l) &&
        !/q\.pop(?:_front)?\s*\(/.test(text) &&
        (complete ||
          lines.length === 1 ||
          lines.slice(i + 1).some((x) => /\b(?:push|return)\b/.test(x)))
      )
        add(
          "Queue removal",
          "q.front() read karta hai. q.pop() se consume bhi karo.",
        );
    }
  });
  for (const e of stack)
    push(e.line, "Brackets", `${e.char} ka closing bracket missing hai.`);
  return issues.sort((a, b) => a.line - b.line);
}
