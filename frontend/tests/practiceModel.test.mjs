import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const {
  getAdjacentCaseIndex,
  DEFAULT_EDITOR_FONT_SIZE,
  MAX_EDITOR_FONT_SIZE,
  MIN_EDITOR_FONT_SIZE,
  getElapsedSeconds,
  getAdjustedZoom,
  getTestCaseLabel,
  getZoomPercent,
  getNextPracticeHref,
  getStartedAtForElapsed,
  getPracticeShortcut,
  normalizeEditorFontSize,
  parseEditorFontSize,
  parseEditorWordWrap,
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

test("labels test cases with optional execution outcomes", () => {
  assert.equal(getTestCaseLabel(0), "Case 1");
  assert.equal(getTestCaseLabel(2, { passed: true }), "Case 3, passed");
  assert.equal(getTestCaseLabel(4, { passed: false }), "Case 5, failed");
});

test("clamps editor text size to accessible minimum and maximum values", () => {
  assert.equal(
    normalizeEditorFontSize(MIN_EDITOR_FONT_SIZE - 1),
    MIN_EDITOR_FONT_SIZE,
  );
  assert.equal(
    normalizeEditorFontSize(MAX_EDITOR_FONT_SIZE + 1),
    MAX_EDITOR_FONT_SIZE,
  );
});

test("rounds editor text size to whole pixels", () => {
  assert.equal(normalizeEditorFontSize(15.6), 16);
  assert.equal(normalizeEditorFontSize(15.4), 15);
});

test("uses a default editor text size for missing or invalid preferences", () => {
  assert.equal(parseEditorFontSize(null), DEFAULT_EDITOR_FONT_SIZE);
  assert.equal(parseEditorFontSize(""), DEFAULT_EDITOR_FONT_SIZE);
  assert.equal(parseEditorFontSize("large"), DEFAULT_EDITOR_FONT_SIZE);
});

test("restores and clamps a stored editor text size", () => {
  assert.equal(parseEditorFontSize("18"), 18);
  assert.equal(parseEditorFontSize("100"), MAX_EDITOR_FONT_SIZE);
});

test("restores word wrap only for the explicit enabled preference", () => {
  assert.equal(parseEditorWordWrap("on"), "on");
  assert.equal(parseEditorWordWrap("off"), "off");
  assert.equal(parseEditorWordWrap(null), "off");
  assert.equal(parseEditorWordWrap("unexpected"), "off");
});

test("calculates elapsed practice time without counting fractional seconds", () => {
  assert.equal(getElapsedSeconds(1000, 7650), 6);
  assert.equal(getElapsedSeconds(7650, 1000), 0);
  assert.equal(getElapsedSeconds(Number.NaN, 5000), 0);
});

test("reconstructs the start time when resuming a paused timer", () => {
  assert.equal(getStartedAtForElapsed(10000, 3), 7000);
  assert.equal(getStartedAtForElapsed(10000, -2), 10000);
  assert.equal(getStartedAtForElapsed(Number.NaN, 3), 0);
});

test("navigates to the next problem or back to the roadmap at the end", () => {
  assert.equal(getNextPracticeHref(4, 69), "/practice/5");
  assert.equal(getNextPracticeHref(69, 69), "/");
  assert.equal(getNextPracticeHref(4, 0), "/practice/5");
});

test("clamps tree visualization zoom and supports a reset", () => {
  assert.equal(getAdjustedZoom(1, -1), 0.75);
  assert.equal(getAdjustedZoom(1, 1), 1.25);
  assert.equal(getAdjustedZoom(2.8, 1), 3);
  assert.equal(getAdjustedZoom(0.7, -1), 0.6);
  assert.equal(getAdjustedZoom(2, 0), 1);
});

test("recovers from invalid tree visualization zoom state", () => {
  assert.equal(getAdjustedZoom(Number.NaN, 1), 1.25);
});

test("formats tree visualization zoom as a readable percentage", () => {
  assert.equal(getZoomPercent(1), "100%");
  assert.equal(getZoomPercent(1.256), "126%");
  assert.equal(getZoomPercent(Number.NaN), "100%");
});
