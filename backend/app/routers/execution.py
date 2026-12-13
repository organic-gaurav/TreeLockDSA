from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta
from uuid import uuid4
from ..database import db
from ..models import Run, AttemptLog, SyntaxMistakeLog, UserProgress, now
from ..schemas import Execute, Attempt, Mistake
from ..services.executor import execute
from ..services.sm2 import update
from .problems import problem

router = APIRouter()


@router.post("/execute")
async def run(r: Execute, s: Session = Depends(db)):
    result = await execute(problem(s, r.problem_id), r)
    s.query(Run).filter(Run.created_at < now() - timedelta(minutes=10)).delete()
    record = Run(
        id=uuid4().hex,
        problem_id=r.problem_id,
        stage=r.stage,
        language=r.language,
        passed=result["passed"],
    )
    s.add(record)
    s.commit()
    return dict(**result, run_id=record.id)


@router.post("/attempts")
def attempt(r: Attempt, s: Session = Depends(db)):
    run = s.get(Run, r.run_id)
    if (
        not run
        or run.created_at < now() - timedelta(minutes=10)
        or not s.query(Run).filter_by(id=r.run_id).delete()
    ):
        raise HTTPException(409, "Run expired or already submitted")
    p = s.query(UserProgress).filter_by(problem_id=run.problem_id).one()
    log = AttemptLog(
        **r.model_dump(exclude={"run_id"}),
        problem_id=run.problem_id,
        language=run.language,
        passed=run.passed,
        stage=run.stage
    )
    s.add(log)
    res = update(s, p, log)
    s.commit()
    return res


@router.post("/mistakes")
def mistake(r: Mistake, s: Session = Depends(db)):
    s.add(SyntaxMistakeLog(**r.model_dump()))
    s.commit()
    return {"saved": True}
