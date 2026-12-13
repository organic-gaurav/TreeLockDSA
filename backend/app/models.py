from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
)
from .database import Base


def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def pk():
    return Column(Integer, primary_key=True)


def pid():
    return Column(Integer, ForeignKey("problems.id"), index=True)


class TreePattern(Base):
    __tablename__ = "patterns"
    id = pk()
    slug = Column(String, unique=True)
    name = Column(String)
    description = Column(Text)
    order_index = Column(Integer)
    core_template_cpp = Column(Text)
    core_template_py = Column(Text)
    core_template_hinglish_summary = Column(Text)


class TreeVariation(Base):
    __tablename__ = "variations"
    id = pk()
    pattern_id = Column(Integer, ForeignKey("patterns.id"))
    name = Column(String)
    description = Column(Text)
    template_diff_hinglish = Column(Text)
    order_index = Column(Integer)


class Problem(Base):
    __tablename__ = "problems"
    id = pk()
    variation_id = Column(Integer, ForeignKey("variations.id"))
    title = Column(String)
    platform = Column(String)
    external_url = Column(String)
    difficulty = Column(String)
    description = Column(Text)
    sample_tree_array_json = Column(JSON)
    starter_code_cpp = Column(Text)
    starter_code_py = Column(Text)
    ghost_template_cpp = Column(Text)
    ghost_template_py = Column(Text)
    driver_code_cpp = Column(Text)
    driver_code_py = Column(Text)
    test_cases_json = Column(JSON)
    line_explanations_hinglish_json = Column(JSON)


class UserProgress(Base):
    __tablename__ = "progress"
    id = pk()
    problem_id = Column(Integer, ForeignKey("problems.id"), unique=True)
    current_stage = Column(Integer, default=1)
    mastery_status = Column(String, default="LOCKED")
    repetitions = Column(Integer, default=0)
    ease_factor = Column(Float, default=2.5)
    interval_days = Column(Integer, default=0)
    next_review_at = Column(DateTime)
    best_clean_time_sec = Column(Integer)


class AttemptLog(Base):
    __tablename__ = "attempts"
    id = pk()
    problem_id = pid()
    stage = Column(Integer)
    language = Column(String)
    syntax_error_count = Column(Integer)
    hint_count = Column(Integer)
    passed = Column(Boolean)
    time_taken_sec = Column(Integer)
    created_at = Column(DateTime, default=now)


class SyntaxMistakeLog(Base):
    __tablename__ = "mistakes"
    id = pk()
    problem_id = pid()
    language = Column(String)
    error_category = Column(String)
    error_message_hinglish = Column(Text)
    code_snippet = Column(Text)
    created_at = Column(DateTime, default=now)


class Run(Base):
    __tablename__ = "runs"
    id = Column(String, primary_key=True)
    problem_id = pid()
    language = Column(String)
    stage = Column(Integer)
    passed = Column(Boolean)
    created_at = Column(DateTime, default=now)
