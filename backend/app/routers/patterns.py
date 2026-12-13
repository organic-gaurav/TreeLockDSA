from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import db
from ..models import TreePattern, TreeVariation, Problem, UserProgress
from ..services.sm2 import status

router = APIRouter()


@router.get("/patterns")
def patterns(
    search: str = "",
    difficulty: str = "",
    platform: str = "",
    mastery: str = "",
    s: Session = Depends(db),
):
    groups = {
        p.id: dict(
            id=p.id,
            name=p.name,
            description=p.description,
            slug=p.slug,
            variations=[],
            total=0,
            mastered=0,
            percent=0,
        )
        for p in s.query(TreePattern).order_by(TreePattern.id)
    }
    vs = {}
    for v in s.query(TreeVariation).order_by(TreeVariation.id):
        vs[v.id] = dict(id=v.id, name=v.name, problems=[], pattern_id=v.pattern_id)
        groups[v.pattern_id]["variations"].append(vs[v.id])
    for id, title, diff, plat, vid, p in (
        s.query(
            Problem.id,
            Problem.title,
            Problem.difficulty,
            Problem.platform,
            Problem.variation_id,
            UserProgress,
        )
        .join(UserProgress, UserProgress.problem_id == Problem.id)
        .order_by(Problem.id)
    ):
        v = vs[vid]
        g = groups[v["pattern_id"]]
        st = status(p)
        g["total"] += 1
        g["mastered"] += int(st == "MASTERED")
        g["percent"] = round(100 * g["mastered"] / g["total"])
        if (
            (not difficulty or difficulty == diff)
            and (not platform or platform == plat)
            and (not mastery or mastery == st)
            and search.lower() in (title + g["name"] + v["name"]).lower()
        ):
            v["problems"].append(
                dict(
                    id=id,
                    title=title,
                    difficulty=diff,
                    platform=plat,
                    status=st,
                    stage=p.current_stage,
                )
            )
    return list(groups.values())
