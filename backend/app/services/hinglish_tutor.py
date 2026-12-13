import re
from difflib import SequenceMatcher


def explain(p, r):
    steps = [
        x for x in p.line_explanations_hinglish_json if x["code_line_" + r.language]
    ]

    def score(x):
        compact = lambda v: re.sub(r"\s+", "", v)
        sim = (
            SequenceMatcher(
                None, compact(r.line), compact(x["code_line_" + r.language])
            ).ratio()
            if r.line.strip()
            else 0
        )
        return sim + 0.35 / (1 + abs(r.line_number - x["line_" + r.language]))

    return max(steps, key=score)
