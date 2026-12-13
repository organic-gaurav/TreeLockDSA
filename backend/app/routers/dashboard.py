from datetime import timedelta
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database import db
from ..models import AttemptLog, SyntaxMistakeLog as M, UserProgress, Problem, now
from .patterns import patterns

router = APIRouter()


def weak(s):
    return [
        dict(category=k, count=n, language=l)
        for k, l, n in s.query(M.error_category, M.language, func.count(M.id))
        .group_by(M.error_category, M.language)
        .order_by(func.count(M.id).desc())
        .limit(6)
    ]


@router.get("/drills/syntax-weaknesses")
def drills(s: Session = Depends(db)):
    from ..services.drills import bank

    order = [x["category"] for x in weak(s)]
    return sorted(
        bank, key=lambda x: order.index(x["category"]) if x["category"] in order else 99
    )


@router.get("/dashboard/stats")
def stats(s: Session = Depends(db)):
    groups = patterns(s=s)
    total = sum(g["total"] for g in groups)
    done = sum(g["mastered"] for g in groups)
    local = lambda t: (t + timedelta(minutes=330)).date()
    today = local(now())
    days = {local(t) for t, in s.query(AttemptLog.created_at)}
    streak = 0
    d = today if today in days else today - timedelta(days=1)
    while d in days:
        streak += 1
        d -= timedelta(days=1)
    reviews = [
        dict(
            id=p.problem_id,
            title=t,
            date=p.next_review_at,
            due=p.next_review_at <= now(),
        )
        for p, t in s.query(UserProgress, Problem.title)
        .join(Problem)
        .filter(UserProgress.next_review_at != None)
        .order_by(UserProgress.next_review_at)
    ]
    return dict(
        total=total,
        mastered=done,
        percent=round(done * 100 / max(total, 1)),
        patterns=groups,
        streak=streak,
        days=[(today - timedelta(days=i)) in days for i in reversed(range(7))],
        reviews=reviews,
        weaknesses=weak(s),
        last=s.query(AttemptLog).order_by(AttemptLog.id.desc()).first(),
    )
