import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const {
  countVisibleProblems,
  filterPatterns,
  formatDashboardSearch,
  getNextProblem,
  parseDashboardSearch,
} = require("../.cache/ui/dashboardModel.js");

const problems = [
  {
    id: 1,
    title: "Binary Tree Preorder Traversal",
    difficulty: "Easy",
    platform: "LeetCode",
    status: "LEARNING",
    stage: 1,
  },
  {
    id: 2,
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    platform: "LeetCode",
    status: "NEEDS_REVIEW",
    stage: 2,
  },
  {
    id: 3,
    title: "Same Tree",
    difficulty: "Easy",
    platform: "GFG",
    status: "MASTERED",
    stage: 3,
  },
];

const patterns = [
  {
    id: 1,
    name: "DFS",
    description: "Depth first search",
    mastered: 1,
    total: 3,
    percent: 33,
    variations: [
      {
        id: 11,
        name: "Preorder",
        problems: [problems[0]],
      },
      {
        id: 12,
        name: "Tree height",
        problems: [problems[1], problems[2]],
      },
    ],
  },
];

test("keeps all non-empty groups when no filters are selected", () => {
  assert.equal(countVisibleProblems(filterPatterns(patterns, "")), 3);
});

test("search is case-insensitive and ignores surrounding whitespace", () => {
  const result = filterPatterns(patterns, "  MAXIMUM depth ");
  assert.deepEqual(result[0].variations[0].problems.map((p) => p.id), [2]);
});

test("search matches the pattern and variation names", () => {
  assert.equal(countVisibleProblems(filterPatterns(patterns, "dfs")), 3);
  assert.equal(countVisibleProblems(filterPatterns(patterns, "tree height")), 2);
});

test("search matches platform labels and their LeetCode abbreviation", () => {
  assert.deepEqual(
    filterPatterns(patterns, "LC 144")[0].variations[0].problems.map((p) => p.id),
    [1],
  );
  assert.equal(countVisibleProblems(filterPatterns(patterns, "GFG")), 1);
});

test("applies pattern, difficulty, platform, and normalized status together", () => {
  const result = filterPatterns(patterns, "", {
    pattern: "DFS",
    difficulty: "Easy",
    platform: "LeetCode",
    status: "needs review",
  });
  assert.deepEqual(result[0].variations[0].problems.map((p) => p.id), [2]);
});

test("drops variations and patterns that have no matching problems", () => {
  assert.deepEqual(filterPatterns(patterns, "does not exist"), []);
  const result = filterPatterns(patterns, "", { ...emptyFilters, status: "mastered" });
  assert.deepEqual(result.map((pattern) => pattern.variations.map((v) => v.name)), [
    ["Tree height"],
  ]);
});

test("selects recall, then last active, then first active, then first problem", () => {
  const stats = { patterns, last: { problem_id: 1, stage: 1 } };
  assert.equal(getNextProblem(stats).id, 2);
  assert.equal(
    getNextProblem({
      patterns: [patternWith(problems[0])],
      last: { problem_id: 3, stage: 3 },
    }).id,
    1,
  );
  assert.equal(
    getNextProblem({
      patterns: [patternWith(problems[0])],
      last: null,
    }).id,
    1,
  );
  assert.equal(
    getNextProblem({
      patterns: [patternWith(problems[2])],
      last: null,
    }).id,
    3,
  );
});

test("returns no next problem for an empty roadmap", () => {
  assert.equal(getNextProblem({ patterns: [], last: null }), undefined);
});

test("serializes active search and filters into shareable parameters", () => {
  assert.equal(
    formatDashboardSearch("  tree & graph ", ["DFS", "Easy", "", ""]),
    "?q=tree+%26+graph&pattern=DFS&difficulty=Easy",
  );
});

test("omits empty dashboard search parameters", () => {
  assert.equal(formatDashboardSearch("", ["", "", "", ""]), "");
});

test("restores dashboard search and filter parameters", () => {
  assert.deepEqual(
    parseDashboardSearch("?q=tree+%26+graph&pattern=DFS&status=needs+review"),
    {
      query: "tree & graph",
      filters: ["DFS", "", "", "needs review"],
    },
  );
});

test("returns empty values for missing dashboard search parameters", () => {
  assert.deepEqual(parseDashboardSearch(""), {
    query: "",
    filters: ["", "", "", ""],
  });
});

const emptyFilters = {
  pattern: "",
  difficulty: "",
  platform: "",
  status: "",
};

function patternWith(problem) {
  return {
    ...patterns[0],
    variations: [{ ...patterns[0].variations[0], problems: [problem] }],
  };
}
