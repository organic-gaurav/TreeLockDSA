"""Exercise all reference algorithms through the offline WASI engines in compact batches."""

import asyncio, json
from app.services.local import run
from app.services.executor import CPP, PY, same
from app.database import SessionLocal
from app.models import Problem


async def verify():
    with SessionLocal() as s:
        problems = s.query(Problem).order_by(Problem.id).all()
        assert len(problems) == 69
        for lang in ("py", "cpp"):
            for offset in range(0, len(problems), 23):
                batch = problems[offset : offset + 23]
                code = PY if lang == "py" else CPP
                calls = []
                for p in batch:
                    sol = getattr(p, "ghost_template_" + lang)
                    program = getattr(p, "driver_code_" + lang).replace(
                        "__SOLUTION__", sol
                    )
                    if lang == "py":
                        code += "\n" + program[len(PY) :]
                    else:
                        code += (
                            f"\nnamespace p{p.id} {{\n"
                            + program[len(CPP) :].replace(
                                "int main(){", "void check(){"
                            )
                            + "\n}"
                        )
                        calls.append(f"p{p.id}::check();")
                if lang == "cpp":
                    code += "\nint main(){" + "\n".join(calls) + "}\n"
                out, err, rc = await run(code, lang)
                assert not rc, err[:2000]
                rows = iter(out.splitlines())
                for p in batch:
                    for t in p.test_cases_json:
                        val = json.loads(next(rows))
                        if p.id in (25, 28, 41, 48):
                            val = sorted(val, key=str)
                        assert same(val, t["expected"]), (p.id, t, val)
                assert not list(rows)
                print(f"{lang}: {batch[0].id}–{batch[-1].id} passed", flush=True)


if __name__ == "__main__":
    asyncio.run(verify())
