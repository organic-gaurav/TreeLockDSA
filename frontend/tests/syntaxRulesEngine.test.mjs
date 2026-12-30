import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const { analyze } = require("../.cache/ui/syntaxRulesEngine.js");

function assertCategory(code, language, category, complete = false) {
  const issues = analyze(code, language, complete);
  assert(
    issues.some((issue) => issue.category === category),
    `Expected ${category} in ${JSON.stringify(code)}; got ${JSON.stringify(issues)}`,
  );
}

test("detects unmatched Python delimiters", () => {
  assertCategory("value = (1", "py", "Brackets");
});

test("detects Python assignment in a condition", () => {
  assertCategory("if node = None:", "py", "Comparison");
});

test("detects C++ assignment in a condition", () => {
  assertCategory("if (node = other) {}", "cpp", "Equality");
});

test("detects a missing Python block colon", () => {
  assertCategory("if node", "py", "Colon");
});

test("detects helper calls without the instance qualifier", () => {
  assertCategory(
    "class Solution:\n    def solve(self, root):\n        return solve(root)",
    "py",
    "Helper call",
  );
});

test("detects stack removal where a BFS queue is required", () => {
  assertCategory(
    "from collections import deque\nq = deque()\nq.pop()",
    "py",
    "FIFO",
  );
});

test("detects mutable Python default arguments", () => {
  assertCategory("def solve(self, values=[]):", "py", "Mutable default");
});

test("detects tree access without a Python null guard", () => {
  assertCategory("answer = root.val", "py", "Python guard");
});

test("detects inconsistent Python indentation", () => {
  assertCategory("def solve(self):\n  return 1", "py", "Indentation");
});

test("detects Python functions that fall through without returning", () => {
  assertCategory(
    "def solve(self, root):\n    value = root.val",
    "py",
    "Python return",
    true,
  );
});

test("detects member access that uses dot instead of pointer arrow", () => {
  assertCategory("return root.left;", "cpp", "Pointer access");
});

test("detects C++ pointer access without a null guard", () => {
  assertCategory("return root->val;", "cpp", "Null guard");
});

test("detects a changing queue size in a level traversal loop", () => {
  assertCategory("for (int i = 0; i < q.size(); ++i) {}", "cpp", "Level size");
});

test("detects missing C++ statement terminators", () => {
  assertCategory("return 1", "cpp", "Semicolon");
});

test("detects accumulators that should be passed by reference", () => {
  assertCategory(
    "int solve(TreeNode* root, int maxi) { return 1; }",
    "cpp",
    "Reference",
  );
});

test("detects unbalanced STL template brackets", () => {
  assertCategory("vector<int value;", "cpp", "STL type");
});

test("detects non-void C++ functions without a return", () => {
  assertCategory(
    "int solve(TreeNode* root) { int count = 0; }",
    "cpp",
    "Return",
    true,
  );
});

test("detects queue reads that are never consumed", () => {
  assertCategory("int value = q.front();", "cpp", "Queue removal");
});

test("ignores syntax-like text inside strings and comments", () => {
  assert.deepEqual(
    analyze('message = "if node = None:" # root.val', "py", true),
    [],
  );
});
