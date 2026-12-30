import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const {
  countVisibleProblems,
  filterPatterns,
  formatDashboardSearch,
  getDashboardInsights,
  getDashboardMatchSummary,
  getNextProblem,
  getProblemProgressLabel,
  parseDashboardSearch,
  sortPatterns,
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

test("searches for an exact roadmap problem id with a hash prefix", () => {
  const result = filterPatterns(patterns, "#2");
  assert.deepEqual(
    result.flatMap((pattern) =>
      pattern.variations.flatMap((variation) =>
        variation.problems.map((problem) => problem.id),
      ),
    ),
    [2],
  );
  assert.deepEqual(filterPatterns(patterns, "#02"), result);
  assert.deepEqual(filterPatterns(patterns, "#22"), []);
});

test("search matches difficulty and readable mastery status", () => {
  assert.equal(countVisibleProblems(filterPatterns(patterns, "easy")), 3);
  assert.deepEqual(
    filterPatterns(patterns, "needs review")[0].variations[0].problems.map(
      (problem) => problem.id,
    ),
    [2],
  );
  assert.equal(countVisibleProblems(filterPatterns(patterns, "mastered")), 1);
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

test("restricts roadmap results to selected due-review problem ids", () => {
  const result = filterPatterns(patterns, "", {
    pattern: "",
    difficulty: "",
    platform: "",
    status: "",
    dueIds: [2],
  });
  assert.deepEqual(result[0].variations[0].problems.map((problem) => problem.id), [
    2,
  ]);
});

test("shows no roadmap problems when the due-review list is empty", () => {
  assert.deepEqual(
    filterPatterns(patterns, "", { ...emptyFilters, dueIds: [] }),
    [],
  );
});

test("can hide mastered problems without removing other roadmap states", () => {
  const result = filterPatterns(patterns, "", {
    pattern: "",
    difficulty: "",
    platform: "",
    status: "",
    hideMastered: true,
  });
  assert.deepEqual(
    result.flatMap((pattern) =>
      pattern.variations.flatMap((variation) =>
        variation.problems.map((problem) => problem.id),
      ),
    ),
    [1, 2],
  );
});

test("can hide locked problems without removing available roadmap states", () => {
  const result = filterPatterns(
    [
      ...patterns,
      patternWith({ ...problems[0], id: 4, status: "LOCKED" }),
    ],
    "",
    { ...emptyFilters, hideLocked: true },
  );
  assert.deepEqual(
    result.flatMap((pattern) =>
      pattern.variations.flatMap((variation) =>
        variation.problems.map((problem) => problem.id),
      ),
    ),
    [1, 2, 3],
  );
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

test("summarizes matching roadmap problem and pattern counts", () => {
  assert.equal(getDashboardMatchSummary(3, 2), "3 matching problems across 2 patterns");
  assert.equal(getDashboardMatchSummary(1, 1), "1 matching problem across 1 pattern");
});

test("serializes active search, filters, sorting, and roadmap toggles", () => {
  assert.equal(
    formatDashboardSearch(
      "  tree & graph ",
      ["DFS", "Easy", "", ""],
      "progress",
      true,
      true,
      true,
    ),
    "?q=tree+%26+graph&pattern=DFS&difficulty=Easy&sort=progress&due=1&hideMastered=1&hideLocked=1",
  );
});

test("omits empty dashboard search parameters", () => {
  assert.equal(formatDashboardSearch("", ["", "", "", ""]), "");
});

test("restores dashboard search and filter parameters", () => {
  assert.deepEqual(
    parseDashboardSearch(
      "?q=tree+%26+graph&pattern=DFS&status=needs+review&sort=alphabetical",
    ),
    {
      query: "tree & graph",
      filters: ["DFS", "", "", "needs review"],
      sort: "alphabetical",
      dueOnly: false,
      hideMastered: false,
      hideLocked: false,
    },
  );
});

test("returns empty values for missing dashboard search parameters", () => {
  assert.deepEqual(parseDashboardSearch(""), {
    query: "",
    filters: ["", "", "", ""],
    sort: "course",
    dueOnly: false,
    hideMastered: false,
    hideLocked: false,
  });
});

test("ignores unsupported sort parameters and uses course order", () => {
  assert.equal(parseDashboardSearch("?sort=unexpected").sort, "course");
  assert.equal(parseDashboardSearch("?sort=review").sort, "review");
  assert.equal(parseDashboardSearch("?sort=mastery").sort, "mastery");
});

test("restores due-only roadmap searches from the URL", () => {
  assert.equal(parseDashboardSearch("?due=1").dueOnly, true);
  assert.equal(parseDashboardSearch("?due=true").dueOnly, false);
});

test("restores hide-mastered roadmap searches from the URL", () => {
  assert.equal(parseDashboardSearch("?hideMastered=1").hideMastered, true);
  assert.equal(parseDashboardSearch("?hideMastered=true").hideMastered, false);
});

test("restores hide-locked roadmap searches from the URL", () => {
  assert.equal(parseDashboardSearch("?hideLocked=1").hideLocked, true);
  assert.equal(parseDashboardSearch("?hideLocked=true").hideLocked, false);
});

test("sorts patterns alphabetically without mutating the source array", () => {
  const input = [
    { ...patterns[0], id: 2, name: "Zigzag" },
    { ...patterns[0], id: 1, name: "Balanced" },
  ];
  assert.deepEqual(
    sortPatterns(input, "alphabetical").map((pattern) => pattern.name),
    ["Balanced", "Zigzag"],
  );
  assert.equal(input[0].name, "Zigzag");
});

test("sorts patterns by mastery, using course order as a stable tie breaker", () => {
  const input = [
    { ...patterns[0], id: 3, percent: 40 },
    { ...patterns[0], id: 2, percent: 0 },
    { ...patterns[0], id: 1, percent: 0 },
  ];
  assert.deepEqual(
    sortPatterns(input, "progress").map((pattern) => pattern.id),
    [1, 2, 3],
  );
});

test("keeps course order as the default roadmap sort", () => {
  const input = [
    { ...patterns[0], id: 3 },
    { ...patterns[0], id: 1 },
  ];
  assert.deepEqual(
    sortPatterns(input, "course").map((pattern) => pattern.id),
    [1, 3],
  );
});

test("sorts patterns by review-needed problems with stable course order", () => {
  const second = {
    ...patterns[0],
    id: 2,
    name: "BFS",
    variations: [
      {
        id: 21,
        name: "Level order",
        problems: [
          { ...problems[0], id: 4, status: "NEEDS_REVIEW" },
          { ...problems[0], id: 5, status: "NEEDS_REVIEW" },
        ],
      },
    ],
  };
  assert.deepEqual(
    sortPatterns([patterns[0], second], "review").map((pattern) => pattern.id),
    [2, 1],
  );
  assert.deepEqual(
    sortPatterns([second, patterns[0]], "review").map((pattern) => pattern.id),
    [2, 1],
  );
  const tied = {
    ...second,
    variations: [
      {
        ...second.variations[0],
        problems: [{ ...problems[0], id: 4, status: "NEEDS_REVIEW" }],
      },
    ],
  };
  assert.deepEqual(
    sortPatterns([tied, patterns[0]], "review").map((pattern) => pattern.id),
    [1, 2],
  );
});

test("sorts patterns by mastery with course order as a tie breaker", () => {
  const input = [
    { ...patterns[0], id: 2, percent: 75 },
    { ...patterns[0], id: 3, percent: 100 },
    { ...patterns[0], id: 1, percent: 75 },
  ];
  assert.deepEqual(
    sortPatterns(input, "mastery").map((pattern) => pattern.id),
    [3, 1, 2],
  );
});

test("summarizes in-progress, due, completed, and locked learning counts", () => {
  const stats = {
    patterns: [
      patterns[0],
      {
        ...patterns[0],
        id: 2,
        percent: 100,
        variations: [
          {
            id: 21,
            name: "Locked practice",
            problems: [
              { ...problems[0], id: 4, status: "LOCKED" },
              { ...problems[0], id: 5, status: "PRACTICING" },
            ],
          },
        ],
      },
    ],
    reviews: [
      { id: 1, title: "Due", date: "2025-01-01", due: true },
      { id: 2, title: "Later", date: "2025-02-01", due: false },
    ],
  };
  assert.deepEqual(getDashboardInsights(stats), {
    inProgress: 2,
    dueReviews: 1,
    completedPatterns: 1,
    locked: 1,
  });
});

test("labels roadmap problem progress and review states", () => {
  assert.equal(getProblemProgressLabel("LEARNING", 2, false), "Stage 2");
  assert.equal(getProblemProgressLabel("NEEDS_REVIEW", 3, false), "Review due");
  assert.equal(getProblemProgressLabel("MASTERED", 3, false), "Mastered");
  assert.equal(getProblemProgressLabel("LOCKED", 1, true), "Preview");
  assert.equal(getProblemProgressLabel("LOCKED", 1, false), "Stage 1");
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
