from datetime import timedelta
from ..models import now, UserProgress


def status(p):
    if p.next_review_at and p.next_review_at <= now():
        return "NEEDS_REVIEW"
    return p.mastery_status


def update(s, p, log):
    clean = log.passed and not (log.syntax_error_count or log.hint_count)
    mastered = clean and log.stage == 3
    if mastered:
        if p.mastery_status != "MASTERED" or status(p) == "NEEDS_REVIEW":
            p.interval_days = (
                (1, 3, 7, 21)[p.repetitions]
                if p.repetitions < 4
                else round(p.interval_days * p.ease_factor)
            )
            p.interval_days = min(365, p.interval_days)
            p.repetitions += 1
            p.ease_factor = min(3, p.ease_factor + 0.1)
            p.next_review_at = now() + timedelta(days=p.interval_days)
        p.mastery_status = "MASTERED"
        p.current_stage = 3
        p.best_clean_time_sec = min(
            (
                p.best_clean_time_sec
                if p.best_clean_time_sec is not None
                else log.time_taken_sec
            ),
            log.time_taken_sec,
        )
        nxt = s.query(UserProgress).filter_by(problem_id=p.problem_id + 1).first()
        if nxt and nxt.mastery_status == "LOCKED":
            nxt.mastery_status = "LEARNING"
    elif log.stage == 3:
        p.repetitions = 0
        p.interval_days = 0
        p.ease_factor = max(1.3, p.ease_factor - 0.2)
        p.current_stage = 3
        p.next_review_at = now() if p.next_review_at else None
        p.mastery_status = "NEEDS_REVIEW" if p.next_review_at else "PRACTICING"
    elif p.mastery_status != "MASTERED" and not p.next_review_at:
        p.current_stage = max(p.current_stage, log.stage + int(log.passed))
        p.mastery_status = "PRACTICING"
    return {
        "mastered": mastered,
        "next_stage": p.current_stage,
        "interval_days": p.interval_days,
        "status": status(p),
        "passed": log.passed,
    }
