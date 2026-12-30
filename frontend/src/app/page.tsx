"use client";
import { sourceLabel } from "@/lib/api";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Layers3,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  LockKeyhole,
  GitFork,
  Network,
  Waypoints,
  Route,
  FlipHorizontal2,
  Share2,
  Blocks,
  Columns3,
  Binary,
  Workflow,
  CalendarClock,
  Activity,
  Zap,
  CheckCircle2,
  CircleDashed,
  BookOpen,
  Play,
  X,
  RefreshCw,
} from "lucide-react";
import TreeArt, { RecallArt } from "@/components/TreeArt";
import { useNav } from "@/components/Navbar";
import {
  countVisibleProblems,
  formatDashboardSearch,
  filterPatterns,
  getDashboardInsights,
  getDashboardMatchSummary,
  getNextProblem,
  getProblemProgressLabel,
  parseDashboardSearch,
  sortPatterns,
  type DashboardFilters,
  type PatternSort,
} from "@/lib/dashboardModel";
const icons = [
  GitFork,
  Network,
  Waypoints,
  Route,
  FlipHorizontal2,
  Share2,
  Blocks,
  Columns3,
  Binary,
  Workflow,
];
const colors = [
  "#ac8aff",
  "#60a5ff",
  "#3dd7ae",
  "#ffab57",
  "#ed78ad",
  "#67d5ed",
  "#f4cd62",
  "#858bff",
  "#5ad698",
  "#c77eff",
];
export default function Dashboard() {
  const { stats: s, preview, error, load } = useNav();
  const [q, query] = useState(""),
    [filters, show] = useState(false),
    [f, filter] = useState(["", "", "", ""]),
    [sort, setSort] = useState<PatternSort>("course"),
    [dueOnly, setDueOnly] = useState(false),
    [hideMastered, setHideMastered] = useState(false),
    [hideLocked, setHideLocked] = useState(false),
    [opened, toggle] = useState<number[]>([]),
    searchRef = useRef<HTMLInputElement>(null),
    [urlReady, setUrlReady] = useState(false);
  useEffect(() => {
    const state = parseDashboardSearch(window.location.search);
    query(state.query);
    filter(state.filters);
    setSort(state.sort);
    setDueOnly(state.dueOnly);
    setHideMastered(state.hideMastered);
    setHideLocked(state.hideLocked);
    setUrlReady(true);
  }, []);
  useEffect(() => {
    if (!urlReady) return;
    const search = formatDashboardSearch(
      q,
      f,
      sort,
      dueOnly,
      hideMastered,
      hideLocked,
    );
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
  }, [dueOnly, f, hideLocked, hideMastered, q, sort, urlReady]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        if (e.key === "Escape" && target === searchRef.current && q) {
          query("");
        }
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape") {
        if (filters) show(false);
        else if (q) query("");
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [filters, q]);
  if (!s)
    return (
      <main className="centered">
        {error ? (
          <button className="outline" onClick={load}>
            {error} · Retry
          </button>
        ) : (
          <RefreshCw className="spin" />
        )}
      </main>
    );
  const next = getNextProblem(s),
    due = s.reviews.filter((r) => r.due),
    insights = getDashboardInsights(s);
  const count = f.filter(Boolean).length;
  const active = !!q.trim() || !!count || dueOnly || hideMastered || hideLocked;
  const groups = sortPatterns(
    filterPatterns(s.patterns, q, {
      pattern: f[0],
      difficulty: f[1],
      platform: f[2],
      status: f[3],
      dueIds: dueOnly ? due.map((review) => review.id) : undefined,
      hideMastered,
      hideLocked,
    } satisfies DashboardFilters),
    sort,
  );
  const matchingProblems = countVisibleProblems(groups);
  const allExpanded =
    groups.length > 0 &&
    groups.every((group) =>
      active ? !opened.includes(group.id) : opened.includes(group.id),
    );
  function reset() {
    query("");
    filter(["", "", "", ""]);
    setDueOnly(false);
    setHideMastered(false);
    setHideLocked(false);
    toggle([]);
  }
  function toggleAll() {
    toggle(
      allExpanded
        ? active
          ? groups.map((group) => group.id)
          : []
        : active
          ? []
          : groups.map((group) => group.id),
    );
  }
  return (
    <main className="wrap dashboard">
      <section className="hero">
        <TreeArt />
        <div className="herocontent">
          <div className="eyebrow">
            <Layers3 size={15} />
            LEARNING PATH
          </div>
          <h1>Tree Mastery</h1>
          <div className="progressInfo">
            <span>
              <b>{s.mastered}</b> / {s.total} problems mastered
            </span>
            <span>{s.percent}%</span>
          </div>
          <div
            className="bar"
            role="progressbar"
            aria-label="Overall mastery"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={s.percent}
            aria-valuetext={`${s.mastered} of ${s.total} problems mastered`}
          >
            <i style={{ width: s.percent + "%" }} />
          </div>
          {next ? (
            <Link href={"/practice/" + next.id} className="primary">
              {s.last?.problem_id === next.id
                ? "Continue practice"
                : next.status === "NEEDS_REVIEW"
                  ? "Review due problem"
                  : "Start practicing"}
              <ArrowRight size={17} />
            </Link>
          ) : (
            <p className="hero-empty">No practice problems available yet.</p>
          )}
        </div>
      </section>
      <section className="insights" aria-label="Learning overview">
        {[
          ["In progress", insights.inProgress],
          ["Reviews due", insights.dueReviews],
          ["Patterns complete", `${insights.completedPatterns}/${s.patterns.length}`],
          ["Locked problems", insights.locked],
        ].map(([label, value]) => (
          <div className="insight" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>
      <div className="dashbody">
        <section className="roadmap">
          <div className="between roadhead">
            <h2>
              Pattern roadmap <span>{s.patterns.length}</span>
            </h2>
            <div className="roadactions">
              <button className="plain" onClick={toggleAll}>
                {allExpanded ? "Collapse all" : "Expand all"}
              </button>
              <div className="tools">
                <button
                  className={"outline " + (dueOnly ? "tinted" : "")}
                  aria-pressed={dueOnly}
                  onClick={() => setDueOnly((value) => !value)}
                >
                  Due reviews
                </button>
                <button
                  className={"outline " + (hideMastered ? "tinted" : "")}
                  aria-pressed={hideMastered}
                  onClick={() => setHideMastered((value) => !value)}
                >
                  Hide mastered
                </button>
                <button
                  className={"outline " + (hideLocked ? "tinted" : "")}
                  aria-pressed={hideLocked}
                  onClick={() => setHideLocked((value) => !value)}
                >
                  Hide locked
                </button>
                <select
                  aria-label="Sort patterns"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as PatternSort)}
                >
                  <option value="course">Course order</option>
                  <option value="alphabetical">A–Z</option>
                  <option value="progress">Least mastered</option>
                  <option value="review">Most review-needed</option>
                  <option value="mastery">Most mastered</option>
                </select>
                <label className="search">
                  <Search size={17} />
                  <input
                    ref={searchRef}
                    value={q}
                    placeholder="Search patterns or problems..."
                    aria-label="Search patterns or problems"
                    aria-keyshortcuts="/"
                    title="Search patterns or problems (press /)"
                    onChange={(e) => {
                      query(e.target.value);
                      toggle([]);
                    }}
                  />
                  {q && (
                    <button onClick={() => query("")} aria-label="Clear search">
                      <X size={15} />
                    </button>
                  )}
                </label>
                <button
                  className={"outline " + (count ? "tinted" : "")}
                  aria-expanded={filters}
                  aria-controls="dashboard-filters"
                  onClick={() => show(!filters)}
                >
                  <SlidersHorizontal size={16} />
                  Filters{count ? ` (${count})` : ""}
                </button>
                {filters && (
                  <div className="pop filters" id="dashboard-filters">
                    <div className="between">
                      <strong>Filter problems</strong>
                      <button
                        aria-label="Close filters"
                        onClick={() => show(false)}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    {["Pattern", "Difficulty", "Platform", "Mastery status"].map(
                      (name, i) => (
                        <label key={name}>
                          {name}
                          <select
                            value={f[i]}
                            onChange={(e) => {
                              toggle([]);
                              filter(
                                f.map((x, j) => (i === j ? e.target.value : x)),
                              );
                            }}
                          >
                            <option value="">All</option>
                            {[
                              s.patterns.map((p) => p.name),
                              ["Easy", "Medium", "Hard"],
                              ["LeetCode", "GFG"],
                              [
                                "locked",
                                "learning",
                                "practicing",
                                "mastered",
                                "needs review",
                              ],
                            ][i].map((x) => (
                              <option key={x} value={x}>
                                {x}
                              </option>
                            ))}
                          </select>
                        </label>
                      ),
                    )}
                    <div className="between">
                      <button onClick={reset}>Reset</button>
                      <button className="primary" onClick={() => show(false)}>
                        Show results
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {active && (
            <div className="between matches" role="status" aria-live="polite">
              <span>
                {getDashboardMatchSummary(matchingProblems, groups.length)}
              </span>
              <button onClick={reset}>Clear all</button>
            </div>
          )}
          {active && groups.length === 0 ? (
            <div className="panel no-results" role="status">
              <Search size={20} />
              <strong>No matching problems</strong>
              <p>Try a different search or clear the selected filters.</p>
              <button className="outline" onClick={reset}>
                Clear search and filters
              </button>
            </div>
          ) : groups.map((g) => {
            const Icon = icons[g.id - 1],
              color = colors[g.id - 1],
              open = active ? !opened.includes(g.id) : opened.includes(g.id),
              locked =
                !preview &&
                g.variations.every((v) =>
                  v.problems.every((p) => p.status === "LOCKED"),
                );
            return (
              <article
                className={"pattern " + (open ? "expanded" : "")}
                key={g.id}
              >
                <button
                  className="patternhead"
                  aria-expanded={open}
                  onClick={() =>
                    toggle(
                      opened.includes(g.id)
                        ? opened.filter((i) => i !== g.id)
                        : [...opened, g.id],
                    )
                  }
                >
                  <span
                    className="tile"
                    style={{
                      color,
                      background: color + "1b",
                      borderColor: color + "24",
                    }}
                  >
                    <Icon size={23} strokeWidth={2} />
                  </span>
                  <span className="ptitle">
                    <strong>{g.name}</strong>
                    <small>
                      {g.variations.length} variations<span>•</span>
                      {g.total} problems
                    </small>
                  </span>
                  <span
                    className="patternprogress"
                    role="progressbar"
                    aria-label={`${g.name} mastery`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={g.percent}
                    aria-valuetext={`${g.mastered} of ${g.total} problems mastered`}
                  >
                    <small>
                      {g.mastered} / {g.total}
                    </small>
                    <span className="bar">
                      <i
                        style={{ width: g.percent + "%", background: color }}
                      />
                    </span>
                  </span>
                  <span className="status">
                    {locked ? (
                      <LockKeyhole size={16} />
                    ) : g.percent === 100 ? (
                      <CheckCircle2 className="green" size={18} />
                    ) : (
                      <CircleDashed size={17} className="purple" />
                    )}
                  </span>
                  <ChevronDown className="chev" size={18} />
                </button>
                {open && (
                  <div className="details">
                    {g.variations.map((v) => (
                      <div key={v.id}>
                        <h4>{v.name}</h4>
                        {v.problems.map((p) => {
                          const lock = p.status === "LOCKED" && !preview;
                          const inner = (
                            <>
                              <span className="pid">
                                {String(p.id).padStart(2, "0")}
                              </span>
                              <span>
                                {p.title}
                                <small>
                                  {sourceLabel(p)} ·{" "}
                                  {getProblemProgressLabel(
                                    p.status,
                                    p.stage,
                                    preview,
                                  )}
                                </small>
                              </span>
                              <em className={p.difficulty}>{p.difficulty}</em>
                              {lock ? (
                                <LockKeyhole size={14} />
                              ) : (
                                <ChevronRight size={17} />
                              )}
                            </>
                          );
                          return lock ? (
                            <div
                              key={p.id}
                              className="problem muted"
                              title="Master the previous problem or enable Unlock all"
                            >
                              {inner}
                            </div>
                          ) : (
                            <Link
                              className="problem"
                              key={p.id}
                              href={"/practice/" + p.id}
                            >
                              {inner}
                            </Link>
                          );
                        })}
                      </div>
                    ))}
                    {!preview && g.percent < 100 && (
                      <small className="locknote">
                        Master the previous problem or turn on <b>Unlock all</b>{" "}
                        to preview.
                      </small>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
        <aside className="side">
          <section className="panel recall">
            <div className="between">
              <h3>
                <CalendarClock />
                Daily recall
              </h3>
              <span className="badge">{due.length} due</span>
            </div>
            {due.length ? (
              due.map((r) => (
                <Link className="due" key={r.id} href={"/practice/" + r.id}>
                  {r.title}
                  <Play size={15} />
                </Link>
              ))
            ) : (
              <div className="empty">
                <RecallArt />
                <strong>You're all caught up!</strong>
                <p>
                  {s.reviews.length
                    ? "Next recall: " +
                      new Date(s.reviews[0].date + "Z").toLocaleString()
                    : "Master problems to add them to your spaced repetition queue."}
                </p>
              </div>
            )}
          </section>
          <section className="panel weaknesses">
            <h3>
              <Activity />
              Syntax weaknesses
            </h3>
            {s.weaknesses.length ? (
              s.weaknesses.map((w) => (
                <Link
                  key={w.category}
                  className="due"
                  href={"/drills?category=" + encodeURIComponent(w.category)}
                >
                  {w.category}
                  <small>{w.count}×</small>
                </Link>
              ))
            ) : (
              <p>Common syntax mistakes will appear here as you practice.</p>
            )}
            <Link className="drillbtn" href="/drills">
              <Zap size={16} />
              Practice syntax drills
              <ArrowRight size={16} />
            </Link>
          </section>
          <section className="panel guide">
            <h3>
              <BookOpen />
              Mastery stages
            </h3>
            {["Ghost & guided", "Guardrail", "Blind mastery"].map((t, i) => (
              <div className="row" key={i}>
                <span>{i + 1}</span>
                {t}
              </div>
            ))}
            <p>
              Pass every test in stage 3 with zero hints and zero syntax errors
              to master a problem.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
