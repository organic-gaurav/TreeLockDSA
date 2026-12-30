import { sourceLabel, type Pattern, type Stats, type Item } from "./api";

export type DashboardFilters = {
  pattern: string;
  difficulty: string;
  platform: string;
  status: string;
  dueIds?: readonly number[];
  hideMastered?: boolean;
  hideLocked?: boolean;
};

export type DashboardSearchState = {
  query: string;
  filters: string[];
  sort: PatternSort;
  dueOnly: boolean;
  hideMastered: boolean;
  hideLocked: boolean;
};

export type PatternSort =
  | "course"
  | "alphabetical"
  | "progress"
  | "review"
  | "mastery";

export type DashboardInsights = {
  inProgress: number;
  dueReviews: number;
  completedPatterns: number;
  locked: number;
};

export function getProblemProgressLabel(
  status: string,
  stage: number,
  preview: boolean,
): string {
  if (status === "LOCKED" && preview) return "Preview";
  if (status === "MASTERED") return "Mastered";
  if (status === "NEEDS_REVIEW") return "Review due";
  return `Stage ${stage}`;
}

const filterKeys = ["pattern", "difficulty", "platform", "status"] as const;

const noFilters: DashboardFilters = {
  pattern: "",
  difficulty: "",
  platform: "",
  status: "",
};

export function parseDashboardSearch(search: string): DashboardSearchState {
  const params = new URLSearchParams(search),
    sort = params.get("sort");
  return {
    query: params.get("q") || "",
    filters: filterKeys.map((key) => params.get(key) || ""),
    sort:
      sort === "alphabetical" ||
      sort === "progress" ||
      sort === "review" ||
      sort === "mastery"
        ? sort
        : "course",
    dueOnly: params.get("due") === "1",
    hideMastered: params.get("hideMastered") === "1",
    hideLocked: params.get("hideLocked") === "1",
  };
}

export function formatDashboardSearch(
  query: string,
  filters: readonly string[],
  sort: PatternSort = "course",
  dueOnly = false,
  hideMastered = false,
  hideLocked = false,
): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  filterKeys.forEach((key, index) => {
    if (filters[index]) params.set(key, filters[index]);
  });
  if (sort !== "course") params.set("sort", sort);
  if (dueOnly) params.set("due", "1");
  if (hideMastered) params.set("hideMastered", "1");
  if (hideLocked) params.set("hideLocked", "1");
  const search = params.toString();
  return search ? `?${search}` : "";
}

export function filterPatterns(
  patterns: Pattern[],
  query: string,
  filters: DashboardFilters = noFilters,
): Pattern[] {
  const rawSearch = query.trim().toLowerCase();
  const idSearch = rawSearch.match(/^#(\d+)$/)?.[1]?.replace(/^0+(?=\d)/, "");
  const search = idSearch ? "" : rawSearch;
  return patterns
    .map((pattern) => ({
      ...pattern,
      variations: pattern.variations
        .map((variation) => ({
          ...variation,
          problems: variation.problems.filter((problem) => {
            const searchable = [
              pattern.name,
              problem.title,
              variation.name,
              problem.id,
              problem.difficulty,
              problem.platform,
              problem.status.replace("_", " "),
              sourceLabel(problem),
              sourceLabel(problem).replace("LeetCode", "LC"),
            ]
              .join(" ")
              .toLowerCase();
            const status = problem.status.replace("_", " ").toLowerCase();
            return (
              searchable.includes(search) &&
              (!idSearch || String(problem.id) === idSearch) &&
              (!filters.pattern || pattern.name === filters.pattern) &&
              (!filters.difficulty ||
                problem.difficulty === filters.difficulty) &&
              (!filters.platform || problem.platform === filters.platform) &&
              (!filters.status || status === filters.status) &&
              (!filters.dueIds || filters.dueIds.includes(problem.id)) &&
              (!filters.hideMastered || problem.status !== "MASTERED") &&
              (!filters.hideLocked || problem.status !== "LOCKED")
            );
          }),
        }))
        .filter((variation) => variation.problems.length > 0),
    }))
    .filter((pattern) => pattern.variations.length > 0);
}

export function countVisibleProblems(patterns: Pattern[]): number {
  return patterns.reduce(
    (total, pattern) =>
      total +
      pattern.variations.reduce(
        (variationTotal, variation) =>
          variationTotal + variation.problems.length,
        0,
      ),
    0,
  );
}

export function getDashboardMatchSummary(
  problemCount: number,
  patternCount: number,
): string {
  const problems = problemCount === 1 ? "problem" : "problems";
  const patterns = patternCount === 1 ? "pattern" : "patterns";
  return `${problemCount} matching ${problems} across ${patternCount} ${patterns}`;
}

export function sortPatterns(
  patterns: Pattern[],
  order: PatternSort,
): Pattern[] {
  return [...patterns].sort((a, b) => {
    if (order === "alphabetical") return a.name.localeCompare(b.name);
    if (order === "progress") return a.percent - b.percent || a.id - b.id;
    if (order === "mastery") return b.percent - a.percent || a.id - b.id;
    if (order === "review") {
      const reviewCount = (pattern: Pattern) =>
        pattern.variations.reduce(
          (total, variation) =>
            total +
            variation.problems.filter(
              (problem) => problem.status === "NEEDS_REVIEW",
            ).length,
          0,
        );
      return reviewCount(b) - reviewCount(a) || a.id - b.id;
    }
    return a.id - b.id;
  });
}

export function getDashboardInsights(stats: Stats): DashboardInsights {
  const problems = stats.patterns.flatMap((pattern) =>
    pattern.variations.flatMap((variation) => variation.problems),
  );
  return {
    inProgress: problems.filter(
      (problem) =>
        problem.status === "LEARNING" || problem.status === "PRACTICING",
    ).length,
    dueReviews: stats.reviews.filter((review) => review.due).length,
    completedPatterns: stats.patterns.filter(
      (pattern) => pattern.percent === 100,
    ).length,
    locked: problems.filter((problem) => problem.status === "LOCKED").length,
  };
}

export function getNextProblem(
  stats: Pick<Stats, "patterns" | "last">,
): Item | undefined {
  const problems = stats.patterns.flatMap((pattern) =>
    pattern.variations.flatMap((variation) => variation.problems),
  );
  return (
    problems.find((problem) => problem.status === "NEEDS_REVIEW") ||
    problems.find(
      (problem) =>
        problem.id === stats.last?.problem_id &&
        problem.status !== "MASTERED",
    ) ||
    problems.find((problem) => problem.status !== "MASTERED") ||
    problems[0]
  );
}
