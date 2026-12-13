# TreeLock

A single-learner binary tree and BST practice application. **10 patterns · 30 variations · 69 problems · 360 test inputs · 138 reference solutions · 1,047 bilingual logic steps.** No signup. Progress, mistake snippets and attempts live in the local database.

- **Dashboard** — search by title, pattern, variation or LeetCode number, combine filters, expand the roadmap, and see reviews and syntax habits. The first problem is open; a clean blind solve unlocks the next. **Unlock all** previews any problem without automatically awarding mastery.
- **Practice** — a visualizer, Monaco, three stages, C++17/Python, compiler results, a per-attempt clock and a Hinglish log. Click nodes to trace ancestors, choose examples and zoom the tree. Use the Problem/Code/Logic log tabs on narrow screens.
- **Drills** — two-minute syntax fixes. Most frequent logged categories appear first. The clock starts on first edit. These drills intentionally expect the indicated narrow fix, not a wholesale rewrite.

## Install and start

Tested with **Python 3.13**, **Node.js 20.20** and npm 10 on x86-64 Linux. Use a 64-bit Python with a supported Wasmtime wheel. Use Node 20.19+ or 22 LTS. Allow 4 GB of free RAM for a comfortable development build plus the local C++ compiler. Internet is needed to install dependencies, not to practice after the WASM setup. No host C++ compiler, Docker, Piston key or LLM key is needed for the default local setup.

Unzip the download. Start both terminals in the **directory containing `treelock/`**. If you already opened the project root (`README.md`, `frontend/`, `backend/`), omit `treelock/` from the `cd` commands. Keep the API terminal running. On Windows use `npm.cmd` as below; virtualenv activation is not needed.

### Windows · PowerShell

**Terminal 1 — API, local compiler, seed**

```powershell
cd .\treelock\backend
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
.\.venv\Scripts\python.exe setup_wasm.py
.\.venv\Scripts\python.exe -m app.seeds.seed_all
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — web app**

```powershell
cd .\treelock\frontend
npm.cmd ci
npm.cmd run build
npm.cmd start
```

### macOS / Linux · bash or zsh

**Terminal 1 — API, local compiler, seed**

```bash
cd treelock/backend
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci
.venv/bin/python setup_wasm.py
.venv/bin/python -m app.seeds.seed_all
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — web app**

```bash
cd treelock/frontend
npm ci
npm run build
npm start
```

Open **http://localhost:3000**. API explorer: http://127.0.0.1:8000/docs. For later sessions rerun only the Uvicorn and `npm start` commands from their respective directories. Stop either with Ctrl+C. For hot reload of the web UI replace the build/start pair with `npm run dev`. The `postinstall` script copies Monaco under `public/vs`; run `node copy.mjs` in `frontend` if npm install scripts were disabled. Inter and JetBrains Mono are served locally.

Use `backend/.env.example` as an optional starting point for `backend/.env`. Environment variables take precedence. Default DB is `backend/treelock.db`. `DATABASE_URL` can specify another SQLAlchemy database; install its driver first. The startup seeder upserts curriculum records and preserves existing progress. Back up the SQLite file while the API is stopped. To reset all learner data, stop the API and move the file away, then reseed. Frontend language/preview preferences are stored in the browser.

## How to practice

1. **Ghost & guided:** type over the faint reference. Ghost lines are visual only; they do not run. The log follows cursor position or a matching line. Click a step for its rationale, what breaks if omitted, and how the template changes. Green ticks mark matches, not correctness of arbitrary equivalent implementations.
2. **Guardrail:** code is hidden. A line is revealed after an 8-second idle pause on its step or via **Reveal line**. Each reveal counts as a hint. The syntax coach stays on.
3. **Blind mastery:** no ghost, hints, live diagnostics, Run button or autocomplete. The coach still records detected errors silently. Submit to see results, the unlocked log and a verdict. A perfect attempt requires stage 3, **all cases passing, zero recorded syntax errors and zero hints**. A corrected earlier mistake still counts for that attempt. Reset to try a fresh rep. Stage and language changes start new attempts. Switching tabs on mobile retains the attempt; leaving the page discards unsaved code.

Running examples does not change progression. A submitted pass in stage 1 or 2 moves the suggested stage forward but never grants mastery. The stage switcher allows direct blind practice. Spaced repetition is a modified SM-2 schedule: 1, 3, 7, 21 days, then multiply by the adaptive ease factor up to 365 days. Early clean repeats do not skip scheduled reviews. A failed blind review resets the interval, reduces ease and keeps the item due. The streak counts consecutive days with submissions, using India time (UTC+05:30); review timestamps are UTC.

The 300 ms coach is a **rule-based diagnostic system**, not a full compiler, proof of complexity or correctness oracle. It can flag incomplete edits or miss alternative syntax. Compiler feedback and tests are separate. Each category/line pair counts once per attempt. The frontend reports hint and syntax counters; the backend obtains the pass result, stage and language from a short-lived single-use run receipt. This is a local study tool, not a tamper-proof exam.

## Execution engines

The API wraps `class Solution` with per-problem drivers. Keep the provided `solve` signature, omit `main` and debug output. Input arguments are shown as an array; trees are level-order lists with `null` for absent children. `TreeNode` (`Node` alias) provides `val`, `left`, `right`, `next`. C++ receives standard library includes and `using namespace std`; Python includes collections, typing and math. Tree returns are serialized back to level order. Floating results use tolerance; unordered collections for paths, distance K and duplicate roots are normalized. Some platform signatures are adapted for this harness: for example, LCAs take unique node values, construction uses a specified tie-break, a codec returns its round-tripped root and the iterator returns its drained stream. Follow the local statement and signature. Tests check outputs, not implementation restrictions such as auxiliary space, object identity or whether a codec actually serialized.

- **WASM (recommended locally):** backend `npm ci` installs [YoWASP Clang](https://yowasp.org/). `setup_wasm.py` downloads the pinned [CPython WASI distribution](https://github.com/brettcannon/cpython-wasi-build/releases/tag/v3.15.2) and verifies its SHA-256 before extraction. A compiler process uses a virtual filesystem. [Wasmtime](https://wasmtime.dev/) runs submissions with fuel, time, memory and output limits and only a read-only Python standard library preopen. Cold runs take longer. One local submission runs at a time. C++ exceptions and some host-specific libraries aren't available. `RUNNER=wasm` selects it explicitly.
- **Piston:** set `RUNNER=piston` and `PISTON_URL` to a complete self-hosted endpoint such as `http://127.0.0.1:2000/api/v2/execute` with Python 3 and C++17-capable runtimes installed. For `https://emkc.org/api/v2/piston/execute`, supply `PISTON_TOKEN` (Bearer) in the backend environment. [Upstream access policy](https://github.com/engineer-man/piston#public-api) requires authorization. This sends your submission and generated driver to that endpoint. No credentials ship with the repo. Without a custom endpoint or public token, the app prefers the installed local WASM engine.
- **Docker alternative:** start Docker, run `docker pull gcc:14` and `docker pull python:3.13-slim`, set `RUNNER=docker` in `backend/.env` and restart the API. This uses a disposable, network-disabled container per request. Requires a trusted Docker host and Linux containers.
- **Reference-only mode:** if no engine is configured or installed, only an exact SHA-256 match of a trusted, previously executed reference program can retrieve cached outputs. The UI labels these matches; other code receives HTTP 503. This is **not live execution**. Install both WASM dependencies or configure Piston/Docker for custom answers.

The Next.js server proxies `/api/*` to the backend. To change its destination set `API_ORIGIN` before building or starting development. CORS permits localhost and 127.0.0.1 on port 3000. The UI server listens on all interfaces to support previews. **Keep the app on a trusted machine or private network.** No accounts, tenant boundaries or public-service rate limiting are provided. Before exposing a public deployment add authentication, per-user data boundaries, quotas, HTTPS, isolated execution infrastructure, database migrations and monitoring. Do not put tokens in browser-visible environment variables.

## Project map and API

- `backend/app/` — FastAPI, Pydantic, SQLAlchemy, routers, `services/` for execution, tutoring, drill content and scheduling. `seeds/pattern_01_*.py` through `pattern_10_*.py` contain all problems. The `Group` builder pairs Python and C++ statements with `why#consequence` Hinglish notes. `expected.json` holds the case oracles and `verified.json` the reference digests and outputs. No user solution is evaluated by the seeder.
- `frontend/src/` — Next.js App Router, React, Tailwind, Lucide, Monaco, Zustand. `/`, `/practice/1` through `/practice/69`, `/drills`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/patterns` | Curriculum and progress. Optional search, difficulty, platform, mastery. |
| GET | `/api/problems/{id}` | Starter, drivers, sample, cases, tutor log, progress and pattern. |
| POST | `/api/explain-line` | `problem_id`, `language`, `line`, `line_number` → best matching step. |
| POST | `/api/execute` | `problem_id`, `language` (`cpp` or `py`), `stage`, `code` → results and `run_id`. |
| POST | `/api/attempts` | `run_id`, `syntax_error_count`, `hint_count`, `time_taken_sec` → verdict. |
| POST | `/api/mistakes` | Problem, language, category, Hinglish message and snippet. |
| GET | `/api/dashboard/stats` | Pattern progress, review dates, streak, top weaknesses. |
| GET | `/api/drills/syntax-weaknesses` | Targeted fix bank ranked by logged mistakes. |

## Verification

From `backend`, with the project venv activated (`source .venv/bin/activate` or `.\.venv\Scripts\Activate.ps1`):

```bash
python -m unittest -v test_app
python verify_wasm.py
```

The first suite uses a throwaway DB and checks curriculum, reference receipts, tutor, targeted drills, gates and recall progression. To include live single-program execution tests, run `TEST_WASM=1 python -m unittest -v test_app` (PowerShell: `$env:TEST_WASM='1'; python -m unittest -v test_app`). The second command runs all reference algorithms in batches through the WASM engines. For maintainers only: `python verify.py` regenerates fixtures by **natively running trusted seed code** with Python and g++ 17-mode and comparing outputs. Review expected values independently; both implementations can share a mistake. Do not use this command on untrusted seed files. Reseed after changes.

From `frontend` with the same Python venv on PATH: `npm test` checks all 18 mistake categories and 138 clean references against the rule engine, `npm run typecheck` checks TypeScript and `npm run build` creates a production build.
