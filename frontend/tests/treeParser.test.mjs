import assert from "node:assert/strict";
import test from "node:test";
import { getTreeNodeForKey, layout } from "../.cache/ui/treeParser.js";

const nodes = layout([8, 4, 12, 2, 6, 10, 14]);

test("tree keyboard navigation moves among parent, children, and root", () => {
  assert.equal(getTreeNodeForKey(nodes, 0, "ArrowDown"), 1);
  assert.equal(getTreeNodeForKey(nodes, 0, "ArrowRight"), 2);
  assert.equal(getTreeNodeForKey(nodes, 1, "ArrowUp"), 0);
  assert.equal(getTreeNodeForKey(nodes, 6, "Home"), 0);
  assert.equal(getTreeNodeForKey(nodes, 0, "End"), 6);
});

test("tree keyboard navigation stays put when a branch is missing", () => {
  assert.equal(getTreeNodeForKey(nodes, 3, "ArrowDown"), 3);
  assert.equal(getTreeNodeForKey(nodes, 3, "ArrowLeft"), 3);
  assert.equal(getTreeNodeForKey([], 0, "Home"), -1);
});
