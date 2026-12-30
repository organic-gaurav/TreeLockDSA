"use client";
import { sourceLabel } from "@/lib/api";
import { useState, useEffect, useRef, useCallback, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Timer,
  RotateCcw,
  Play,
  Send,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  WrapText,
  BookOpen,
  LockKeyhole,
  AlertCircle,
  ExternalLink,
  Lightbulb,
  Code2,
  ListChecks,
  RefreshCw,
} from "lucide-react";
import {
  api,
  clock,
  type Run,
  type Lang,
  type Detail,
  type Verdict,
} from "@/lib/api";
import { analyze, type Issue } from "@/lib/syntaxRulesEngine";
import {
  DEFAULT_EDITOR_FONT_SIZE,
  MAX_EDITOR_FONT_SIZE,
  MIN_EDITOR_FONT_SIZE,
  getElapsedSeconds,
  getTestCaseLabel,
  getNextPracticeHref,
  getStartedAtForElapsed,
  getAdjacentCaseIndex,
  getPracticeShortcut,
  normalizeEditorFontSize,
  parseEditorFontSize,
  parseEditorWordWrap,
  summarizeTestResults,
} from "@/lib/practiceModel";
import {
  clearPracticeDraft,
  getPracticeDraftKey,
  loadPracticeDraft,
  savePracticeDraft,
} from "@/lib/practiceDraft";
import { useWorkspaceStore as useSession } from "@/store/useWorkspaceStore";
import { useNav } from "@/components/Navbar";
import MemoryEditor from "@/components/MuscleMemoryEditor";
import Coach from "@/components/LiveSyntaxCoachStrip";
import LogicLog from "@/components/HinglishLogicLog";
import Visualizer from "@/components/TreeVisualizer";
import Modal from "@/components/MasteryVerdictModal";
export default function Page({
  params,
}: {
  params: Promise<{ problemId: string }>;
}) {
  const { problemId } = use(params);
  const [loaded, setLoaded] = useState<{
      problemId: string;
      detail: Detail;
    }>(),
    [failure, setFailure] = useState<{ problemId: string; message: string }>(),
    [retry, attempt] = useState(0);
  const preview = useNav((s) => s.preview);
  useEffect(() => {
    let current = true;
    setFailure(undefined);
    api<Detail>("problems/" + problemId)
      .then((detail) => {
        if (current) setLoaded({ problemId, detail });
      })
      .catch((e) => {
        if (current) setFailure({ problemId, message: e.message });
      });
    return () => {
      current = false;
    };
  }, [problemId, retry]);
  const d = loaded?.problemId === problemId ? loaded.detail : undefined,
    err = failure?.problemId === problemId ? failure.message : "";
  if (!d)
    return (
      <main className="centered" aria-live="polite">
        {err ? (
          <>
            <p role="alert">{err}</p>
            <button className="primary" onClick={() => attempt((n) => n + 1)}>
              Retry
            </button>
            <Link href="/" className="outline">
              Back to dashboard
            </Link>
          </>
        ) : (
          <>
            <RefreshCw className="spin" aria-hidden="true" />
            <span>Loading problem…</span>
          </>
        )}
      </main>
    );
  if (!preview && d.status === "LOCKED")
    return (
      <div className="centered">
        <LockKeyhole />
        <h2>Problem locked</h2>
        <p>Master the previous problem or switch on Unlock all to preview.</p>
        <Link href="/" className="outline">
          Back to dashboard
        </Link>
      </div>
    );
  return <Workspace key={problemId} data={d} />;
}
const stages = ["Ghost & guided", "Guardrail", "Blind mastery"];
function Workspace({ data: d }: { data: Detail }) {
  const p = d.problem,
    id = p.id;
  const totalProblems = useNav((state) => state.stats?.total ?? 0);
  const {
    stage,
    language: lang,
    timer,
    paused,
    errors,
    hints,
    set,
    reset,
    active,
    started,
  } = useSession();
  const router = useRouter();
  const [code, edit] = useState(""),
    [line, move] = useState(1),
    [version, bump] = useState(0),
    [issues, mark] = useState<Issue[]>([]),
    [jump, to] = useState({ line: 0 }),
    [result, results] = useState<Run>(),
    [verdict, judge] = useState<Verdict>(),
    [modal, show] = useState(false),
    [err, error] = useState(""),
    [busy, wait] = useState(false),
    [idx, pick] = useState(0),
    [log, expand] = useState(true),
    [mobile, tab] = useState(0),
    [confirming, confirm] = useState<null | (() => void)>(null),
    [tested, tests] = useState(false),
    [draftRestored, setDraftRestored] = useState(false),
    [fontSize, setFontSize] = useState(DEFAULT_EDITOR_FONT_SIZE),
    [wordWrap, setWordWrap] = useState<"on" | "off">("off");
  const seen = useRef(new Set<string>()),
    testRef = useRef<HTMLDivElement>(null),
    caseRefs = useRef<Array<HTMLButtonElement | null>>([]),
    mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]),
    cancelConfirmRef = useRef<HTMLButtonElement>(null),
    acceptConfirmRef = useRef<HTMLButtonElement>(null);
  const blind = stage === 3 && !verdict;
  const begin = useCallback(
    (level: number, l: Lang, restore = false) => {
      localStorage.lang = l;
      const key = getPracticeDraftKey(id, level, l),
        saved = restore
          ? loadPracticeDraft(sessionStorage, key)
          : { code: null, error: clearPracticeDraft(sessionStorage, key) };
      setDraftRestored(saved.code !== null);
      reset(level, l);
      edit(saved.code ?? p[`starter_code_${l}`]);
      move(l === "py" ? 3 : 4);
      bump((v) => v + 1);
      pick(0);
      show(false);
      mark([]);
      results(undefined);
      judge(undefined);
      error("");
      tests(false);
      error(saved.error);
      seen.current.clear();
      to({ line: 0 });
      tab(1);
    },
    [p, reset],
  );
  useEffect(() => {
    begin(
      d.progress.current_stage,
      localStorage.lang === "py" ? "py" : "cpp",
      true,
    );
  }, [begin, d.progress.current_stage]);
  useEffect(() => {
    if (confirming) cancelConfirmRef.current?.focus();
  }, [confirming]);
  useEffect(() => {
    setFontSize(
      parseEditorFontSize(localStorage.getItem("treelock:editor-font-size")),
    );
    setWordWrap(
      parseEditorWordWrap(localStorage.getItem("treelock:editor-word-wrap")),
    );
  }, []);
  useEffect(() => {
    if (!active || paused) return;
    const t = setInterval(
      () => set({ timer: getElapsedSeconds(started, Date.now()) }),
      500,
    );
    return () => clearInterval(t);
  }, [active, paused, set, started]);
  const hint = useCallback(() => {
    if (useSession.getState().active)
      set({ hints: useSession.getState().hints + 1 });
  }, [set]);
  const closeVerdict = useCallback(() => show(false), []);
  const check = useCallback(
    (final = false) => {
      const found = analyze(code, lang, final);
      mark(found);
      for (const i of found) {
        const key = i.line + i.category;
        if (seen.current.has(key)) continue;
        seen.current.add(key);
        api("mistakes", {
          problem_id: id,
          language: lang,
          error_category: i.category,
          error_message_hinglish: i.message,
          code_snippet: code.split("\n")[i.line - 1]?.slice(0, 480) || "",
        }).catch(() => error("Could not save syntax history."));
      }
      set({ errors: seen.current.size });
      return seen.current.size;
    },
    [code, lang, set, id],
  );
  useEffect(() => {
    if (!version || !active || busy) return;
    if (code === p[`starter_code_${lang}`]) {
      mark([]);
      return;
    }
    const t = setTimeout(() => check(), 300);
    return () => clearTimeout(t);
  }, [check, version, active, busy, lang, code, p]);
  function change(level: number, l: Lang) {
    const go = () => begin(level, l);
    if (active && code !== p[`starter_code_${lang}`]) confirm(() => go);
    else go();
  }
  async function execute(submit: boolean) {
    if (busy) return;
    wait(true);
    error("");
    const count = check(true);
    try {
      const run = await api<Run>("execute", {
        problem_id: id,
        code,
        language: lang,
        stage,
      });
      results(run);
      pick(
        Math.max(
          0,
          run.results.findIndex((r) => !r.passed),
        ),
      );
      tests(true);
      if (run.error && /error|invalid syntax/i.test(run.error)) {
        seen.current.add("compiler");
        set({ errors: seen.current.size });
      }
      if (submit) {
        const v = await api<Verdict>("attempts", {
          run_id: run.run_id,
          syntax_error_count: Math.max(count, seen.current.size),
          hint_count: useSession.getState().hints,
          time_taken_sec: timer,
        });
        if (v.mastered) {
          const draftError = clearPracticeDraft(
            sessionStorage,
            getPracticeDraftKey(id, stage, lang),
          );
          if (draftError) error(draftError);
        }
        set({ active: false });
        judge(v);
        show(true);
        expand(true);
        useNav.getState().load();
      } else tab(0);
      setTimeout(
        () => testRef.current?.scrollIntoView({ block: "nearest" }),
        100,
      );
    } catch (e) {
      error((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const c = p.test_cases_json[idx],
    actual = result?.results[idx],
    runSummary = result ? summarizeTestResults(result.results) : null,
    tree = (
      [44, 45, 46, 63, 62].includes(id)
        ? idx === 0
          ? p.sample_tree_array_json
          : c.expected
        : c.input[0]
    ) as (number | null)[];
  if (!version) return null;
  return (
    <main
      className="workspace"
      onKeyDown={(e) => {
        const action = getPracticeShortcut(e.key, e);
        if (
          !action ||
          e.repeat ||
          busy ||
          verdict ||
          modal ||
          confirming ||
          (action === "run" && stage === 3)
        ) {
          return;
        }
        e.preventDefault();
        void execute(action === "submit");
      }}
    >
      <div className="wsbar">
        <Link className="row" href="/">
          <ChevronLeft size={16} />
          Roadmap
        </Link>
        <ChevronRight size={14} />
        <span>{d.pattern.name}</span>
        <span className="wscount">
          {id}
          {totalProblems ? ` / ${totalProblems}` : ""}
        </span>
        <div className="wsstages">
          {stages.map((name, i) => (
            <button
              key={name}
              disabled={busy}
              aria-current={stage === i + 1 ? "step" : undefined}
              onClick={() => stage !== i + 1 && change(i + 1, lang)}
              className={stage === i + 1 ? "chosen" : ""}
            >
              <span>{i + 1}</span>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="mobiletabs" role="tablist" aria-label="Practice workspace">
        {["Problem", "Code", "Logic log"].map((x, i) => (
          <button
            key={x}
            ref={(element) => {
              mobileTabRefs.current[i] = element;
            }}
            id={`workspace-tab-${i}`}
            role="tab"
            aria-selected={mobile === i}
            aria-controls={i === 2 && !log ? undefined : `workspace-panel-${i}`}
            tabIndex={mobile === i ? 0 : -1}
            onClick={() => {
              expand(true);
              tab(i);
            }}
            className={mobile === i ? "chosen" : ""}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const next = getAdjacentCaseIndex(
                i,
                3,
                e.key === "ArrowRight" ? 1 : -1,
              );
              expand(true);
              tab(next);
              mobileTabRefs.current[next]?.focus();
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className={"ide " + (log ? "" : "collapsed")}>
        <aside
          id="workspace-panel-0"
          role="tabpanel"
          aria-labelledby="workspace-tab-0"
          tabIndex={0}
          className={"pane leftpane " + (mobile === 0 ? "mobile" : "")}
        >
          <div className="panehead">
            <BookOpen />
            Problem{" "}
            <a
              className="row"
              href={p.external_url}
              target="_blank"
              rel="noreferrer"
            >
              {sourceLabel(p)}
              <ExternalLink size={13} />
            </a>
          </div>
          <div className="scroll description">
            <div className="between">
              <em className={p.difficulty}>{p.difficulty}</em>
              <small>{d.variation.name}</small>
            </div>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            <small>
              Implement <code>Solution.solve</code>. TreeNode provides val,
              left, right and next. Standard libraries are included.
            </small>
            {!blind && (
              <div className="diff">
                <b>
                  <Lightbulb size={15} />
                  Core template se kya badla?
                </b>
                <p>
                  {p.line_explanations_hinglish_json[0].template_diff_hinglish}
                </p>
                {stage === 1 && (
                  <details>
                    <summary>Core pattern</summary>
                    <p>{d.pattern.core_template_hinglish_summary}</p>
                    <pre>{d.pattern[`core_template_${lang}`]}</pre>
                  </details>
                )}
              </div>
            )}
            <Visualizer key={idx} tree={tree} />
            <div ref={testRef} className="testbox">
              <h3>
                <ListChecks />
                Test cases
              </h3>
              <div className="casebtns" role="group" aria-label="Test cases">
                {p.test_cases_json.map((_, i) => (
                  <button
                    key={i}
                    ref={(element) => {
                      caseRefs.current[i] = element;
                    }}
                    aria-pressed={idx === i}
                    aria-label={getTestCaseLabel(i, result?.results[i])}
                    className={
                      (idx === i ? "chosen " : "") +
                      (result
                        ? result.results[i].passed
                          ? "green"
                          : "danger"
                        : "")
                    }
                    onClick={() => pick(i)}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") {
                        return;
                      }
                      e.preventDefault();
                      const next = getAdjacentCaseIndex(
                        i,
                        p.test_cases_json.length,
                        e.key === "ArrowRight" ? 1 : -1,
                      );
                      pick(next);
                      caseRefs.current[next]?.focus();
                    }}
                  >
                    Case {i + 1}
                  </button>
                ))}
              </div>
              <div
                className="case-results"
                role="region"
                aria-label={`${getTestCaseLabel(idx)} details`}
                aria-live="polite"
              >
                <small>Input arguments</small>
                <pre>{JSON.stringify(c.input)}</pre>
                <small>Expected</small>
                <pre>{JSON.stringify(c.expected)}</pre>
                {actual && (
                  <>
                    <small>Actual</small>
                    <pre className={actual.passed ? "green" : "danger"}>
                      {JSON.stringify(actual.actual)}
                    </pre>
                  </>
                )}
              </div>
              {result?.error && (!blind || verdict) && (
                <pre className="danger">
                  {result.hint + "\n" + result.error}
                </pre>
              )}
            </div>
          </div>
        </aside>
        <section
          id="workspace-panel-1"
          role="tabpanel"
          aria-labelledby="workspace-tab-1"
          tabIndex={0}
          className={"pane codepane " + (mobile === 1 ? "mobile" : "")}
        >
          <div className="panehead">
            <Code2 />
            <select
              aria-label="Language"
              disabled={busy}
              value={lang}
              onChange={(e) => change(stage, e.target.value as Lang)}
            >
              <option value="cpp">C++</option>
              <option value="py">Python</option>
            </select>
            <button
              aria-label="Decrease editor text size"
              title="Decrease editor text size"
              disabled={fontSize <= MIN_EDITOR_FONT_SIZE}
              onClick={() => {
                const next = normalizeEditorFontSize(fontSize - 1);
                setFontSize(next);
                localStorage.setItem("treelock:editor-font-size", String(next));
              }}
            >
              A−
            </button>
            <span aria-live="polite">{fontSize}px</span>
            <button
              aria-label="Increase editor text size"
              title="Increase editor text size"
              disabled={fontSize >= MAX_EDITOR_FONT_SIZE}
              onClick={() => {
                const next = normalizeEditorFontSize(fontSize + 1);
                setFontSize(next);
                localStorage.setItem("treelock:editor-font-size", String(next));
              }}
            >
              A+
            </button>
            <button
              aria-label={wordWrap === "on" ? "Disable word wrap" : "Enable word wrap"}
              aria-pressed={wordWrap === "on"}
              title={wordWrap === "on" ? "Disable word wrap" : "Enable word wrap"}
              onClick={() => {
                const next = wordWrap === "on" ? "off" : "on";
                setWordWrap(next);
                localStorage.setItem("treelock:editor-word-wrap", next);
              }}
            >
              <WrapText size={15} />
            </button>
            <span className="spacer" />
            <span className="row">
              <Timer size={15} />
              {clock(timer)}
            </span>
            {paused && (
              <small className="badge" role="status">
                Paused
              </small>
            )}
            <button
              aria-label={paused ? "Resume practice timer" : "Pause practice timer"}
              title={paused ? "Resume timer" : "Pause timer"}
              disabled={!active || busy || !!verdict}
              onClick={() =>
                paused
                  ? set({
                      paused: false,
                      started: getStartedAtForElapsed(Date.now(), timer),
                    })
                  : set({
                      paused: true,
                      timer: getElapsedSeconds(started, Date.now()),
                    })
              }
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <span className="row danger" title="Unique syntax errors">
              <AlertCircle size={15} />
              {blind ? "–" : errors}
            </span>
            <button
              aria-label="Reset attempt"
              disabled={busy}
              onClick={() => change(stage, lang)}
            >
              <RotateCcw size={15} />
            </button>
            {!log && (
              <button aria-label="Open logic log" onClick={() => expand(true)}>
                <PanelRightOpen size={17} />
              </button>
            )}
          </div>
          <div className="editorwrap">
            <MemoryEditor
              key={version}
              lang={lang}
              value={code}
              stage={verdict ? 2 : stage}
              initial={lang === "cpp" ? 4 : 3}
              fontSize={fontSize}
              wordWrap={wordWrap}
              readOnly={busy || !!verdict}
              jump={jump}
              ghost={p[`ghost_template_${lang}`]}
              issues={issues}
              onChange={(v) => {
                edit(v);
                setDraftRestored(false);
                const draftError = savePracticeDraft(
                  sessionStorage,
                  getPracticeDraftKey(id, stage, lang),
                  v,
                );
                if (draftError) error(draftError);
                results(undefined);
                if (!draftError) error("");
                tests(false);
              }}
              onLine={move}
            />
          </div>
          {err && (
            <div className="notice danger" role="alert">
              {err}
            </div>
          )}
          {draftRestored && !err && (
            <div className="notice" role="status">
              Your saved draft has been restored for this problem and stage.
            </div>
          )}
          {tested && result && runSummary && (
            <div className="notice" role="status" aria-live="polite">
              <span className={result.passed ? "green" : "danger"}>
                {`${runSummary.passed}/${runSummary.total} tests passed${
                  runSummary.failed ? ` · ${runSummary.failed} failed` : ""
                }`}
              </span>{" "}
              ·{" "}
              {result.runner === "reference"
                ? "Verified reference match"
                : result.runner}
            </div>
          )}
          <Coach issues={issues} blind={blind} jump={(line) => to({ line })} />
          <div className="codeactions">
            <small>
              {stage === 2
                ? `${hints} hint${hints === 1 ? "" : "s"}`
                : stage === 1
                  ? "Guided mode"
                  : "Blind mode"}
            </small>
            {verdict ? (
              <>
                <button className="outline" onClick={() => show(true)}>
                  Verdict
                </button>
                <button className="primary" onClick={() => begin(stage, lang)}>
                  New attempt
                </button>
              </>
            ) : (
              <>
                {!blind && (
                  <button
                    disabled={busy}
                    className="outline"
                    title="Run tests (Ctrl/Cmd+Enter)"
                    aria-keyshortcuts="Control+Enter Meta+Enter"
                    onClick={() => execute(false)}
                  >
                    <Play size={14} />
                    Run
                  </button>
                )}
                <button
                  disabled={busy}
                  className="primary"
                  title="Submit attempt (Ctrl/Cmd+Shift+Enter)"
                  aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter"
                  onClick={() => execute(true)}
                >
                  <Send size={15} />
                  {busy ? "Checking…" : "Submit"}
                </button>
              </>
            )}
          </div>
        </section>
        {log && (
          <aside
            id="workspace-panel-2"
            role="tabpanel"
            aria-labelledby="workspace-tab-2"
            tabIndex={0}
            className={"pane rightpane " + (mobile === 2 ? "mobile" : "")}
          >
            <div className="panehead">
              <Lightbulb />
              Logic log <span className="badge">Hinglish</span>
              <button
                aria-label="Collapse logic log"
                className="ml-auto"
                onClick={() => {
                  expand(false);
                  if (mobile === 2) tab(1);
                }}
              >
                <PanelRightClose size={17} />
              </button>
            </div>
            <div className="scroll logbody">
              <LogicLog
                key={version}
                steps={p.line_explanations_hinglish_json}
                lang={lang}
                stage={stage}
                value={code}
                line={line}
                hint={hint}
                review={!!verdict}
              />
            </div>
          </aside>
        )}
      </div>
      {modal && verdict && result && (
        <Modal
          run={result}
          verdict={verdict}
          close={closeVerdict}
          again={() => begin(stage, lang)}
          next={() =>
            verdict.mastered
              ? router.push(getNextPracticeHref(id, totalProblems))
              : begin(stage + 1, lang)
          }
        />
      )}
      {confirming && (
        <div className="overlay">
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
            aria-describedby="reset-confirm-description"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                confirm(null);
              } else if (
                e.key === "Tab" &&
                e.shiftKey &&
                document.activeElement === cancelConfirmRef.current
              ) {
                e.preventDefault();
                acceptConfirmRef.current?.focus();
              } else if (
                e.key === "Tab" &&
                !e.shiftKey &&
                document.activeElement === acceptConfirmRef.current
              ) {
                e.preventDefault();
                cancelConfirmRef.current?.focus();
              }
            }}
          >
            <h2 id="reset-confirm-title">Start a new attempt?</h2>
            <p id="reset-confirm-description">
              Your current code and timer will reset. Logged mistakes stay in
              your practice history.
            </p>
            <div className="row">
              <button
                ref={cancelConfirmRef}
                className="outline"
                onClick={() => confirm(null)}
              >
                Cancel
              </button>
              <button
                ref={acceptConfirmRef}
                className="primary"
                onClick={() => {
                  confirming();
                  confirm(null);
                }}
              >
                Start fresh
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
