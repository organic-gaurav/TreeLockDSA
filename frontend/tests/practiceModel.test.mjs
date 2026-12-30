import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const { getPracticeShortcut } = require("../.cache/ui/practiceModel.js");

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
