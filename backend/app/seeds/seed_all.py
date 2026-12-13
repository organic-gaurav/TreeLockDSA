import importlib, json, re
from pathlib import Path
from ..database import Base, engine, SessionLocal
from ..models import TreePattern, TreeVariation, Problem, UserProgress


def seed():
    Base.metadata.create_all(engine)
    folder = Path(__file__).parent
    expected = json.loads((folder / "expected.json").read_text())
    with SessionLocal() as s:
        existing = {id for id, in s.query(UserProgress.problem_id)}
        ids = []
        for f in sorted(folder.glob("pattern_*.py")):
            g = importlib.import_module("." + f.stem, __package__).group
            core = min(g.items, key=lambda x: x["id"])
            s.merge(
                TreePattern(
                    id=g.id,
                    slug=re.sub("[^a-z]+", "-", g.name.lower()),
                    name=g.name,
                    description=", ".join(n for n, _ in g.variations),
                    order_index=g.id,
                    core_template_cpp=core["ghost_template_cpp"],
                    core_template_py=core["ghost_template_py"],
                    core_template_hinglish_summary=g.summary,
                )
            )
            s.flush()
            for j, (name, diff) in enumerate(g.variations, 1):
                s.merge(
                    TreeVariation(
                        id=g.id * 100 + j,
                        pattern_id=g.id,
                        name=name,
                        description=diff,
                        template_diff_hinglish=diff,
                        order_index=j,
                    )
                )
            s.flush()
            for item in sorted(g.items, key=lambda p: p["id"]):
                i = item["id"]
                ids.append(i)
                for c, value in zip(
                    item["test_cases_json"], expected[str(i)], strict=True
                ):
                    c["expected"] = value
                s.merge(Problem(**item))
                s.flush()
                if i not in existing:
                    s.add(
                        UserProgress(
                            id=i,
                            problem_id=i,
                            mastery_status="LEARNING" if i == 1 else "LOCKED",
                        )
                    )
        assert ids == list(range(1, 70))
        s.commit()


if __name__ == "__main__":
    seed()
    print("TreeLock: 10 patterns, 69 problems ready.")
