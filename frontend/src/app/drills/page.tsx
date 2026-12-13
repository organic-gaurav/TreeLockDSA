"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Zap,
  Timer,
  ArrowRight,
  Check,
  ChevronLeft,
  Lightbulb,
} from "lucide-react";
import { api, clock, type Drill } from "@/lib/api";
const normal = (s: string, py: boolean) =>
  s
    .trimEnd()
    .split("\n")
    .map(
      (l) =>
        (py ? " ".repeat(l.length - l.trimStart().length) : "") +
        l.replace(/\s+/g, ""),
    )
    .join(py ? "\n" : "");
export default function Drills() {
  const [bank, load] = useState<Drill[]>([]),
    [i, idx] = useState(0),
    [left, tick] = useState(120),
    [running, start] = useState(false),
    [code, edit] = useState(""),
    [msg, set] = useState(""),
    [score, points] = useState(0),
    [help, reveal] = useState(false);
  useEffect(() => {
    const cat = new URLSearchParams(location.search).get("category");
    api<Drill[]>("drills/syntax-weaknesses")
      .then((d) => {
        const a = d.sort(
          (x, y) => Number(y.category === cat) - Number(x.category === cat),
        );
        load(a);
        edit(a[0].bad);
      })
      .catch((e) => set(e.message));
  }, []);
  useEffect(() => {
    if (!running) return;
    const until = Date.now() + 120000,
      t = setInterval(() => {
        const n = Math.max(0, Math.ceil((until - Date.now()) / 1000));
        tick(n);
        if (!n) start(false);
      }, 300);
    return () => clearInterval(t);
  }, [running]);
  const d = bank[i],
    done = left === 0 || !d,
    valid = msg === "Correct!";
  function next(n: number) {
    idx(n);
    edit(bank[n]?.bad || "");
    set("");
    reveal(false);
    if (n === bank.length) start(false);
  }
  if (!bank.length)
    return <div className="centered">{msg || "Loading drills…"}</div>;
  return (
    <main className="drills wrap">
      <Link className="row" href="/">
        <ChevronLeft size={16} /> Dashboard
      </Link>
      <div className="between">
        <h1>Syntax drills</h1>
        <span className="row">
          <Timer size={18} />
          {clock(left)}
        </span>
      </div>
      <p>
        Two minutes to fix as many snippets as you can. Your most frequent
        mistakes come first.
      </p>
      {done ? (
        <section className="panel centered">
          <Zap className="purple" />
          <h2>{score} clean fixes</h2>
          <p>
            {i + (valid ? 1 : 0)} snippets completed · {clock(120 - left)}{" "}
            elapsed
          </p>
          <button
            className="primary"
            onClick={() => {
              points(0);
              tick(120);
              next(0);
              start(false);
            }}
          >
            Practice again
          </button>
          <Link href="/">Back to roadmap</Link>
        </section>
      ) : (
        <section className="panel">
          <div className="between">
            <span className="eyebrow">
              <Zap size={15} />
              DRILL {String(i + 1).padStart(2, "0")} / {bank.length}
            </span>
            <span className="badge">
              {d.language === "cpp" ? "C++" : "Python"}
            </span>
          </div>
          <h2>{d.category}</h2>
          <p>
            <Lightbulb size={16} />
            {d.tip}
          </p>
          <textarea
            spellCheck="false"
            aria-label="Fix the snippet"
            readOnly={valid}
            value={code}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                const t = e.currentTarget;
                t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end");
                edit(t.value);
                start(true);
              }
            }}
            onChange={(e) => {
              start(true);
              edit(e.target.value);
              set("");
            }}
          />
          {msg && <p className={valid ? "green" : "danger"}>{msg}</p>}
          {help && <pre>{d.good}</pre>}
          <div className="between">
            <small>
              {running ? `${score} clean fixes` : "Timer starts when you type"}
            </small>
            <div className="row">
              {!valid && (
                <button
                  className="plain"
                  onClick={() => {
                    start(true);
                    reveal(true);
                  }}
                >
                  Show fix
                </button>
              )}
              {valid || help ? (
                <button className="primary" onClick={() => next(i + 1)}>
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  className="primary"
                  onClick={() => {
                    start(true);
                    if (
                      normal(code, d.language === "py") ===
                      normal(d.good, d.language === "py")
                    ) {
                      points(score + 1);
                      set("Correct!");
                    } else
                      set(
                        "Not quite. Keep the same names and change only the syntax.",
                      );
                  }}
                >
                  <Check size={16} />
                  Check fix
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
