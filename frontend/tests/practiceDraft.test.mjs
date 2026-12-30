import { createRequire } from "node:module";
import { test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const {
  clearPracticeDraft,
  getPracticeDraftKey,
  loadPracticeDraft,
  savePracticeDraft,
} = require("../.cache/ui/practiceDraft.js");

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

test("draft keys isolate problem, stage, and language", () => {
  assert.equal(getPracticeDraftKey(4, 2, "py"), "treelock:draft:4:2:py");
  assert.notEqual(getPracticeDraftKey(4, 2, "py"), getPracticeDraftKey(4, 3, "py"));
  assert.notEqual(getPracticeDraftKey(4, 2, "py"), getPracticeDraftKey(4, 2, "cpp"));
});

test("returns null when no draft exists", () => {
  assert.deepEqual(loadPracticeDraft(createStorage(), "draft"), {
    code: null,
    error: "",
  });
});

test("saves and restores draft code without altering it", () => {
  const storage = createStorage();
  assert.equal(savePracticeDraft(storage, "draft", "  return root\n"), "");
  assert.deepEqual(loadPracticeDraft(storage, "draft"), {
    code: "  return root\n",
    error: "",
  });
});

test("preserves an intentionally empty draft", () => {
  const storage = createStorage();
  savePracticeDraft(storage, "draft", "");
  assert.deepEqual(loadPracticeDraft(storage, "draft"), {
    code: "",
    error: "",
  });
});

test("clears a saved draft", () => {
  const storage = createStorage();
  savePracticeDraft(storage, "draft", "solution");
  assert.equal(clearPracticeDraft(storage, "draft"), "");
  assert.equal(loadPracticeDraft(storage, "draft").code, null);
});

test("surfaces browser storage read failures", () => {
  const storage = {
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.deepEqual(loadPracticeDraft(storage, "draft"), {
    code: null,
    error: "Saved draft couldn't be restored in this browser session.",
  });
});

test("surfaces browser storage write failures", () => {
  assert.equal(
    savePracticeDraft(
      {
        setItem() {
          throw new Error("blocked");
        },
      },
      "draft",
      "solution",
    ),
    "Draft couldn't be saved in this browser session.",
  );
});

test("surfaces browser storage clear failures", () => {
  assert.equal(
    clearPracticeDraft(
      {
        removeItem() {
          throw new Error("blocked");
        },
      },
      "draft",
    ),
    "Draft couldn't be cleared in this browser session.",
  );
});
