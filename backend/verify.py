"""Offline maintainer tool. Only runs repository-owned reference programs, never API input."""

import glob, importlib, json, tempfile, subprocess, sys, pathlib, contextlib, io
from app.services.executor import signature, CPP, same

folder = pathlib.Path("app/seeds")
cache = folder / "verified.json"
verified = {}
expected = {}
with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    hdr = tmp / "tree.hpp"
    hdr.write_text(CPP)
    subprocess.run(["g++", "-std=c++17", "-x", "c++-header", hdr], check=True)
    for f in sorted(glob.glob("app/seeds/pattern*py")):
        g = importlib.import_module(f[:-3].replace("\\", ".").replace("/", ".")).group
        for p in g.items:
            i = p["id"]
            print(i, p["title"], flush=True)
            for lang in ["py", "cpp"]:
                source = p["driver_code_" + lang].replace(
                    "__SOLUTION__", p["ghost_template_" + lang]
                )
                key = str(i) + lang
                if lang == "py":
                    with contextlib.redirect_stdout(io.StringIO()) as buff:
                        exec(source, {})
                    stdout = buff.getvalue()
                else:
                    name = tmp / ("test.exe" if sys.platform == "win32" else "test")
                    cpp = tmp / "solution.cpp"
                    cpp.write_text(source.replace(CPP, '#include "tree.hpp"\n'))
                    subprocess.run(["g++", "-std=c++17", cpp, "-o", name], check=True)
                    stdout = subprocess.check_output([name], text=True, timeout=3)
                vals = [json.loads(x) for x in stdout.strip().splitlines()]
                assert len(vals) == len(p["test_cases_json"])
                if i in [25, 28, 41, 48]:
                    vals = [sorted(v, key=str) for v in vals]
                if lang == "py":
                    expected[i] = vals
                else:
                    assert same(vals, expected[i]), (vals, expected[i])
                verified[key] = dict(hash=signature(source), stdout=stdout)
assert sorted(expected) == list(range(1, 70))
cache.write_text(json.dumps(verified, indent=2))
(folder / "expected.json").write_text(json.dumps(expected, indent=2))
