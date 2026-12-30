export type Lang = "cpp" | "py";
export type Item = {
  id: number;
  title: string;
  difficulty: string;
  platform: string;
  status: string;
  stage: number;
};
export type Pattern = {
  id: number;
  name: string;
  description: string;
  mastered: number;
  total: number;
  percent: number;
  variations: { id: number; name: string; problems: Item[] }[];
};
export type Stats = {
  total: number;
  mastered: number;
  percent: number;
  patterns: Pattern[];
  streak: number;
  days: boolean[];
  reviews: { id: number; title: string; due: boolean; date: string }[];
  weaknesses: { category: string; count: number; language: Lang }[];
  last: { problem_id: number; stage: number } | null;
};
export type Step = {
  step_number: number;
  line_py: number;
  line_cpp: number;
  code_line_cpp: string;
  code_line_py: string;
  concept_tag: string;
  kyu_likhni_hai: string;
  agar_na_likhe_toh: string;
  template_diff_hinglish: string;
};
export type Detail = {
  problem: Item & {
    external_url: string;
    description: string;
    sample_tree_array_json: (number | null)[];
    starter_code_py: string;
    starter_code_cpp: string;
    ghost_template_py: string;
    ghost_template_cpp: string;
    line_explanations_hinglish_json: Step[];
    test_cases_json: { input: unknown[]; expected: unknown }[];
  };
  variation: { name: string; template_diff_hinglish: string };
  pattern: Pattern & {
    core_template_cpp: string;
    core_template_py: string;
    core_template_hinglish_summary: string;
  };
  progress: { current_stage: number };
  status: string;
};
export type Verdict = {
  passed: boolean;
  mastered: boolean;
  next_stage: number;
  interval_days: number;
  status: string;
};
export type Run = {
  results: { actual: unknown; passed: boolean }[];
  passed: boolean;
  error: string;
  hint: string;
  runner: string;
  run_id: string;
};
export type Drill = {
  category: string;
  language: Lang;
  bad: string;
  good: string;
  tip: string;
};
export async function api<T>(url: string, data?: unknown): Promise<T> {
  const res = await fetch(
    "/api/" + url,
    data !== undefined
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw Error(
      typeof e.detail === "string"
        ? e.detail
        : "Service unavailable. Check the TreeLock backend.",
    );
  }
  return res.json();
}
export function clock(t: number) {
  const seconds = Number.isFinite(t) ? Math.max(0, Math.floor(t)) : 0;
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

const lcIds = [
  0, 144, 94, 145, 0, 94, 144, 102, 107, 103, 199, 0, 637, 513, 662, 116, 104,
  111, 110, 543, 124, 222, 337, 968, 112, 113, 437, 129, 257, 1448, 1026, 988,
  100, 101, 226, 572, 617, 951, 114, 0, 236, 863, 2385, 2096, 105, 106, 889,
  297, 652, 545, 0, 0, 987, 0, 700, 701, 450, 0, 98, 235, 230, 285, 1008, 108,
  1382, 173, 653, 99, 333, 669,
];
export function sourceLabel(p: Item) {
  if (p.platform !== "LeetCode") return p.platform;
  const problemId = lcIds[p.id];
  return problemId ? `LeetCode ${problemId}` : "LeetCode";
}
