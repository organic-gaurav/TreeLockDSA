import { createRequire } from "node:module";
import { afterEach, test } from "node:test";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const { api, clock, sourceLabel } = require("../.cache/ui/api.js");
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("sends GET requests without caching", async () => {
  let request;
  globalThis.fetch = async (...args) => {
    request = args;
    return { ok: true, json: async () => ({ status: "ok" }) };
  };
  assert.deepEqual(await api("dashboard/stats"), { status: "ok" });
  assert.equal(request[0], "/api/dashboard/stats");
  assert.deepEqual(request[1], { cache: "no-store" });
});

test("serializes POST data as JSON", async () => {
  let request;
  globalThis.fetch = async (...args) => {
    request = args;
    return { ok: true, json: async () => ({ run_id: "run-1" }) };
  };
  await api("execute", { code: "return root" });
  assert.equal(request[1].method, "POST");
  assert.equal(request[1].headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(request[1].body), { code: "return root" });
});

test("keeps explicitly supplied null data as a POST request", async () => {
  let request;
  globalThis.fetch = async (...args) => {
    request = args;
    return { ok: true, json: async () => ({ accepted: true }) };
  };
  await api("execute", null);
  assert.equal(request[1].method, "POST");
  assert.equal(request[1].body, "null");
});

test("surfaces API-provided error details", async () => {
  globalThis.fetch = async () => ({
    ok: false,
    json: async () => ({ detail: "Problem is locked." }),
  });
  await assert.rejects(api("problems/2"), {
    message: "Problem is locked.",
  });
});

test("uses a clear fallback when the error response is not JSON", async () => {
  globalThis.fetch = async () => ({
    ok: false,
    json: async () => {
      throw new Error("invalid json");
    },
  });
  await assert.rejects(api("dashboard/stats"), {
    message: "Service unavailable. Check the TreeLock backend.",
  });
});

test("formats elapsed time with zero-padded minutes and seconds", () => {
  assert.equal(clock(0), "00:00");
  assert.equal(clock(65), "01:05");
  assert.equal(clock(600), "10:00");
});

test("normalizes fractional, negative, and non-finite elapsed times", () => {
  assert.equal(clock(65.9), "01:05");
  assert.equal(clock(-1), "00:00");
  assert.equal(clock(Number.NaN), "00:00");
});

test("labels known LeetCode problems with their external problem number", () => {
  assert.equal(
    sourceLabel({
      id: 1,
      platform: "LeetCode",
      title: "Traversal",
      difficulty: "Easy",
      status: "LEARNING",
      stage: 1,
    }),
    "LeetCode 144",
  );
});

test("does not display invalid zero or missing LeetCode numbers", () => {
  for (const id of [0, 1000]) {
    assert.equal(
      sourceLabel({
        id,
        platform: "LeetCode",
        title: "Tree problem",
        difficulty: "Easy",
        status: "LEARNING",
        stage: 1,
      }),
      "LeetCode",
    );
  }
});

test("preserves non-LeetCode platform names", () => {
  assert.equal(
    sourceLabel({
      id: 1,
      platform: "GFG",
      title: "Traversal",
      difficulty: "Easy",
      status: "LEARNING",
      stage: 1,
    }),
    "GFG",
  );
});
