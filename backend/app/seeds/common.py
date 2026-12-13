import re
from ..services.executor import driver

N = None
A = [4, 2, 6, 1, 3, 5, 7]
B = [1, 2, 3, 4, N, N, 5]
C = [1, N, 2, 3]
D = [1, 2, 2, 3, 4, 4, 3]


def trees(*a):
    return [[x] for x in [*a, [], [1]]]


TYPES = {
    "T": "TreeNode*",
    "I": "int",
    "V": "vector<int>",
    "W": "vector<vector<int>>",
    "F": "vector<double>",
    "S": "string",
    "L": "vector<string>",
    "B": "bool",
    "J": "long long",
}


class Group:
    def __init__(self, id, name, summary, variations):
        self.id = id
        self.name = name
        self.summary = summary
        self.variations = variations
        self.items = []

    def add(
        self, i, v, title, slug, d, desc, delta, ret, body, cases=None, args="Troot"
    ):
        params = args.split()
        kinds = "".join(a[0] for a in params)
        names = [a[1:] for a in params]
        cases = cases or trees(B, C, A)
        py = ["class Solution:", f"    def solve(self, {', '.join(names)}):"]
        cpp = [
            "class Solution {",
            "public:",
            f"    {TYPES[ret]} solve("
            + ", ".join(TYPES[a[0]] + " " + a[1:] for a in params)
            + ") {",
        ]
        starters = [
            "\n".join(py) + "\n        ",
            "\n".join(cpp) + "\n        \n    }\n};",
        ]
        steps = []

        def note(a, b, tag, why, risk):
            steps.append(
                dict(
                    step_number=len(steps) + 1,
                    line_match_pattern=b.strip() or a.strip(),
                    code_line_py=a,
                    code_line_cpp=b,
                    line_py=len(py) if a else 0,
                    line_cpp=len(cpp) if b else 0,
                    concept_tag=tag,
                    kyu_likhni_hai=why,
                    agar_na_likhe_toh=risk,
                    template_diff_hinglish=delta,
                    is_mandatory=True,
                )
            )

        note(
            py[0],
            cpp[0],
            "Solution",
            "Driver ko Solution class ka object chahiye.",
            "Class nahi mili toh test shuru nahi hoga.",
        )
        steps[-1].update(line_py=1, line_cpp=1)
        note(
            "",
            cpp[1],
            "Access",
            "Driver bahar se solve ko call karega.",
            "Private method ko driver access nahi kar sakta.",
        )
        steps[-1]["line_cpp"] = 2
        note(
            py[-1],
            cpp[-1],
            "Entry point",
            f"{title} ke liye {', '.join(names)} input milta hai. {delta}",
            "Signature badla toh driver ke arguments match nahi karenge.",
        )
        level = 2
        for row in body.strip("\n").splitlines():
            if not row.strip():
                continue
            a, b, text = row.split("@")
            indent = len(a) - len(a.lstrip())
            a = a.strip()
            b = b.strip()
            why, risk = text.strip().split("#")
            tag = "State update"
            if a.startswith("return"):
                tag = "Return value"
            if a.startswith(("if", "elif", "else")):
                tag = "Decision"
            if a.startswith(("while", "for")):
                tag = "Traversal"
            if a.startswith("def"):
                tag = "Helper"
            if "if not " in a or "is None" in a:
                tag = "Base case"
            if a:
                a = "    " * (2 + indent) + a
                py.append(a)
            if b:
                raw = b
                b = "    " * max(0, level - (len(raw) - len(raw.lstrip("}")))) + raw
                level += raw.count("{") - raw.count("}")
                cpp.append(b)
            note(a, b, tag, why, risk)
        assert level == 2, (title, level)
        for line in ["    }", "};"]:
            cpp.append(line)
            note(
                "",
                line,
                "Scope",
                "Yahan "
                + ("solve ka block" if line != "};" else "Solution class")
                + " close hota hai.",
                "Closing token na ho toh driver ka main bhi isi scope mein aa jayega.",
            )
        gfg = slug.startswith("!")
        url = (
            "https://www.geeksforgeeks.org/problems/" + slug[1:] + "/1"
            if gfg
            else "https://leetcode.com/problems/" + slug + "/"
        )
        if i == 4:
            url = "https://www.geeksforgeeks.org/dsa/preorder-postorder-and-inorder-traversal-of-a-binary-tree-using-a-single-stack/"
        tests = [dict(input=x) for x in cases]
        assert all(len(x) == len(params) for x in cases)
        self.items.append(
            dict(
                id=i,
                variation_id=self.id * 100 + v,
                title=title,
                platform="GFG" if gfg else "LeetCode",
                external_url=url,
                difficulty=dict(E="Easy", M="Medium", H="Hard")[d],
                description=desc,
                sample_tree_array_json=(
                    cases[0][kinds.index("T")] if "T" in kinds else []
                ),
                starter_code_py=starters[0],
                starter_code_cpp=starters[1],
                ghost_template_cpp="\n".join(cpp),
                ghost_template_py="\n".join(py),
                driver_code_cpp=driver("cpp", tests, kinds, ret),
                driver_code_py=driver("py", tests, kinds, ret),
                test_cases_json=tests,
                line_explanations_hinglish_json=steps,
            )
        )
