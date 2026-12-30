import { sourceLabel, type Pattern, type Stats, type Item } from "./api";

export type DashboardFilters = {
  pattern: string;
  difficulty: string;
  platform: string;
  status: string;
};

const noFilters: DashboardFilters = {
  pattern: "",
  difficulty: "",
  platform: "",
  status: "",
};

export function filterPatterns(
  patterns: Pattern[],
  query: string,
  filters: DashboardFilters = noFilters,
): Pattern[] {
  const search = query.trim().toLowerCase();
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
              sourceLabel(problem),
              sourceLabel(problem).replace("LeetCode", "LC"),
            ]
              .join(" ")
              .toLowerCase();
            const status = problem.status.replace("_", " ").toLowerCase();
            return (
              searchable.includes(search) &&
              (!filters.pattern || pattern.name === filters.pattern) &&
              (!filters.difficulty ||
                problem.difficulty === filters.difficulty) &&
              (!filters.platform || problem.platform === filters.platform) &&
              (!filters.status || status === filters.status)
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
