from pydantic import BaseModel, Field
from typing import Literal


class Target(BaseModel):
    problem_id: int = Field(ge=1, le=69)
    language: Literal["cpp", "py"]


class Execute(Target):
    code: str = Field(min_length=1, max_length=30000)
    stage: Literal[1, 2, 3] = 1


class Attempt(BaseModel):
    run_id: str
    syntax_error_count: int = Field(ge=0, le=1000000)
    hint_count: int = Field(ge=0, le=1000000)
    time_taken_sec: int = Field(ge=0, le=31536000)


class Mistake(Target):
    error_category: str = Field(max_length=80)
    error_message_hinglish: str = Field(max_length=500)
    code_snippet: str = Field(max_length=500)


class Explain(Target):
    line: str = Field(default="", max_length=500)
    line_number: int = Field(default=1, ge=1)
