import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const {
  getAdjacentCaseIndex,
  getPracticeShortcut,
  summarizeTestResults,
} = require("../.cache/ui/practiceModel.js");

test("Ctrl+Enter maps to running tests", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: true,
      metaKey: false,
      shiftKey: false,
    }),
    "run",
  );
});

test("Cmd+Enter maps to running tests", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: false,
      metaKey: true,
      shiftKey: false,
    }),
    "run",
  );
});

test("Ctrl+Shift+Enter maps to submitting an attempt", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: true,
      metaKey: false,
      shiftKey: true,
    }),
    "submit",
  );
});

test("Cmd+Shift+Enter maps to submitting an attempt", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: false,
      metaKey: true,
      shiftKey: true,
    }),
    "submit",
  );
});

test("ignores Enter without a platform modifier", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
    }),
    null,
  );
});

test("ignores unrelated keys even when a modifier is held", () => {
  assert.equal(
    getPracticeShortcut("Escape", {
      ctrlKey: true,
      metaKey: false,
      shiftKey: true,
    }),
    null,
  );
});

test("ignores Shift+Enter without Ctrl or Cmd", () => {
  assert.equal(
    getPracticeShortcut("Enter", {
      ctrlKey: false,
      metaKey: false,
      shiftKey: true,
    }),
    null,
  );
});

test("moves forward through test cases and wraps to the first", () => {
  assert.equal(getAdjacentCaseIndex(0, 3, 1), 1);
  assert.equal(getAdjacentCaseIndex(2, 3, 1), 0);
});

test("moves backward through test cases and wraps to the last", () => {
  assert.equal(getAdjacentCaseIndex(2, 3, -1), 1);
  assert.equal(getAdjacentCaseIndex(0, 3, -1), 2);
});

test("returns no selection when there are no test cases", () => {
  assert.equal(getAdjacentCaseIndex(0, 0, 1), -1);
});

test("summarizes all passing results", () => {
  assert.deepEqual(
    summarizeTestResults([{ passed: true }, { passed: true }]),
    { total: 2, passed: 2, failed: 0 },
  );
});

test("summarizes mixed and failed results", () => {
  assert.deepEqual(
    summarizeTestResults([
      { passed: true },
      { passed: false },
      { passed: false },
    ]),
    { total: 3, passed: 1, failed: 2 },
  );
});

test("summarizes an empty result set without inventing passes", () => {
  assert.deepEqual(summarizeTestResults([]), {
    total: 0,
    passed: 0,
    failed: 0,
  });
});
