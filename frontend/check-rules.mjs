import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { strict as assert } from "node:assert";
const { analyze } = createRequire(import.meta.url)(
  "./.cache/rules/syntaxRulesEngine.js",
);
const script = `from app.services.drills import bank
from app.models import Problem
from app.database import SessionLocal
import json
with SessionLocal() as s:
 print(json.dumps([bank,[[p.id,p.ghost_template_cpp,p.ghost_template_py] for p in s.query(Problem)]]))`;
const [drills, solutions] = JSON.parse(
  execFileSync("python", ["-c", script], { cwd: "../backend" }),
);
assert.equal(solutions.length, 69);
for (const { category, language, bad } of drills)
  assert(
    analyze(bad, language, true).some((i) => i.category === category),
    category,
  );
for (const [id, cpp, py] of solutions)
  for (const [code, lang] of [
    [cpp, "cpp"],
    [py, "py"],
  ])
    assert.deepEqual(analyze(code, lang, true), [], String(id) + lang);
console.log(
  `${drills.length} mistake categories detected; ${solutions.length * 2} references clean.`,
);
