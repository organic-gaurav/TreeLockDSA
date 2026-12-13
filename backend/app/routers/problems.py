from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import db
from ..models import TreePattern, TreeVariation, Problem, UserProgress
from ..schemas import Explain
from ..services.sm2 import status
from ..services.hinglish_tutor import explain

router = APIRouter()


def problem(s, id):
    p = s.get(Problem, id)
    if not p:
        raise HTTPException(404, "Problem not found")
    return p


@router.get("/problems/{id}")
def detail(id: int, s: Session = Depends(db)):
    p = problem(s, id)
    v = s.get(TreeVariation, p.variation_id)
    pr = s.query(UserProgress).filter_by(problem_id=id).one()
    return dict(
        problem=p,
        variation=v,
        pattern=s.get(TreePattern, v.pattern_id),
        progress=pr,
        status=status(pr),
    )


@router.post("/explain-line")
def line(r: Explain, s: Session = Depends(db)):
    return explain(problem(s, r.problem_id), r)
