import re, asyncio, hashlib, json, os, uuid
from pathlib import Path
import httpx
from fastapi import HTTPException

PY = """from collections import *
from typing import *
from math import *
import json
class TreeNode:
    def __init__(self,val=0,left=None,right=None):
        self.val,self.left,self.right,self.next=val,left,right,None
Node=TreeNode
def tree(a):
    if not a or a[0] is None: return None
    root=TreeNode(a[0]); q=deque([root]); it=iter(a[1:])
    while q:
        u=q.popleft()
        for side in ('left','right'):
            x=next(it,None)
            if x is not None:
                v=TreeNode(x); setattr(u,side,v); q.append(v)
    return root
def dump(t):
    if not isinstance(t,TreeNode): return t
    q=deque([t]); a=[]
    while q:
        x=q.popleft();a.append(x.val if x else None)
        if x:q.extend([x.left,x.right])
        if len(a)>10000: raise ValueError('Cycle')
    while a and a[-1] is None:a.pop()
    return a
"""
CPP = r"""#include <bits/stdc++.h>
using namespace std;
struct TreeNode {
    int val; TreeNode *left,*right,*next=nullptr;
    TreeNode(int v=0,TreeNode* l=nullptr,TreeNode* r=nullptr):val(v),left(l),right(r){}
};
using Node=TreeNode;
TreeNode* tree(vector<optional<int>> a){
    if(a.empty()||!a[0])return nullptr;
    auto root=new Node(*a[0]);queue<Node*> q;q.push(root);size_t i=1;
    while(!q.empty()){
        auto u=q.front();q.pop();
        for(auto p:{&u->left,&u->right}){
            if(i<a.size()&&a[i]){*p=new Node(*a[i]);q.push(*p);}++i;
        }
    }return root;
}
void emit(string s){cout<<quoted(s);}void emit(bool x){cout<<(x?"true":"false");}
void emit(int x){cout<<x;} void emit(long long x){cout<<x;} void emit(double x){cout<<setprecision(15)<<x;}
template<class T> void emit(vector<T> a){cout<<'[';bool more=false;for(auto x:a){if(more)cout<<',';emit(x);more=true;}cout<<']';}
void emit(TreeNode* t){queue<Node*> q;q.push(t);vector<Node*> a;
    while(!q.empty()){auto u=q.front();q.pop();a.push_back(u);if(a.size()>10000)throw runtime_error("Cycle");if(u){q.push(u->left);q.push(u->right);}}
    while(a.size()&&!a.back())a.pop_back();cout<<'[';bool more=false;
    for(auto u:a){if(more)cout<<',';more=true;if(u)emit(u->val);else cout<<"null";}cout<<']';}
"""


def driver(lang, cases, kinds, ret):
    py = lang == "py"
    lines = []
    for case in cases:
        args = []
        for k, a in zip(kinds, case["input"]):
            if py:
                v = repr(a)
            else:
                v = (
                    "{" + ",".join("nullopt" if i is None else str(i) for i in a) + "}"
                    if isinstance(a, list)
                    else str(a)
                )
            args.append(
                f"tree({v})"
                if k == "T"
                else ("vector<int>" + v if k == "V" and not py else v)
            )
        expr = "Solution().solve(" + ", ".join(args) + ")"
        if py:
            lines.append(
                "print(json.dumps(dump("
                + expr
                + ")"
                + (" or []" if ret == "T" else "")
                + "))"
            )
        else:
            lines.append("emit(" + expr + ");cout<<endl;")
    return (
        (PY if py else CPP)
        + "\n__SOLUTION__\n"
        + ("" if py else "int main(){\n")
        + "\n".join(lines)
        + ("\n" if py else "\n}\n")
    )


def signature(source):
    return hashlib.sha256(source.replace("\r", "").strip().encode()).hexdigest()


def same(a, b):
    if isinstance(b, list):
        return (
            isinstance(a, list)
            and len(a) == len(b)
            and all(same(x, y) for x, y in zip(a, b))
        )
    if isinstance(b, float):
        return type(a) in (float, int) and abs(a - b) < 1e-6
    return type(a) == type(b) and a == b


def hint(err):
    for token, msg in [
        ("expected ';'", "Statement ke end mein ; lagao."),
        ("instead of", "Pointer aur value ka type check karo."),
        ("return-type", "Har branch se result return karo."),
        ("fuel", "Loop ki exit condition aur recursion ka base case dekho."),
        ("expected ‘;", "Statement ke end mein ; lagao."),
        ("Indentation", "Block ke andar 4 spaces rakho."),
        ("SyntaxError", "Colon aur brackets check karo."),
        ("AttributeError", "Node ka naam aur null guard check karo."),
        ("not declared", "Naam ya variable scope check karo."),
        ("non-class", "Pointer pe -> use karo."),
    ]:
        if token in err:
            return msg
    return "Compiler ki pehli error dekho. Signature aur base case check karo."


async def docker(src, lang):
    py = lang == "py"
    name = "tree-" + uuid.uuid4().hex
    cmd = [
        "docker",
        "run",
        "--rm",
        "-i",
        "--name",
        name,
        "--network=none",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
        "--user=65534:65534",
        "--pids-limit=32",
        "--memory=512m",
        "--cpus=1",
        "--read-only",
        "--tmpfs=/tmp:exec,size=64m",
        "--ulimit",
        "fsize=8388608:8388608",
        "python:3.13-slim" if py else "gcc:14",
    ]
    cmd += (
        ["python", "-I", "-"]
        if py
        else ["sh", "-c", "g++ -std=c++17 -x c++ - -o /tmp/app && timeout 4 /tmp/app"]
    )
    p = await asyncio.create_subprocess_exec(*cmd, stdin=-1, stdout=-1, stderr=-1)

    async def run():
        p.stdin.write(src.encode())
        p.stdin.close()

        async def read(stream):
            data = bytearray()
            while part := await stream.read(4096):
                data.extend(part)
                if len(data) > 64000:
                    raise ValueError("Output limit")
            return data.decode(errors="replace")

        out, err, rc = await asyncio.gather(read(p.stdout), read(p.stderr), p.wait())
        return out, err if rc else "", rc

    try:
        return await asyncio.wait_for(run(), 8 if py else 18)
    except (TimeoutError, ValueError):
        stop = await asyncio.create_subprocess_exec("docker", "rm", "-f", name)
        await stop.wait()
        return "", "Time or output limit", 1


async def execute(p, r):
    src = getattr(p, "driver_code_" + r.language).replace("__SOLUTION__", r.code)
    cases = p.test_cases_json
    mode = os.getenv("RUNNER", "piston")
    url = os.getenv("PISTON_URL", "https://emkc.org/api/v2/piston/execute")
    token = os.getenv("PISTON_TOKEN")
    if mode == "piston" and "emkc.org/" in url and not token:
        mode = (
            "wasm"
            if Path(
                ".cache/py/python.wasm"
                if r.language == "py"
                else "node_modules/@yowasp/clang"
            ).exists()
            else "reference"
        )
    if mode == "reference":
        path = Path(__file__).parents[1] / "seeds" / "verified.json"
        record = (
            json.loads(path.read_text())[str(p.id) + r.language]
            if path.exists()
            else {}
        )
        if record.get("hash") != signature(src):
            raise HTTPException(
                503,
                "Reference-only mode: only an exact verified solution can be checked. Configure PISTON_URL, PISTON_TOKEN or RUNNER=docker for custom code.",
            )
        out, err, rc = record["stdout"], "", 0
    elif mode == "wasm":
        from .local import run as local_run

        if r.language == "cpp":
            src = src.replace(CPP, CPP + '#line 1 "editor.cpp"', 1)
        out, err, rc = await local_run(src, r.language)
        if err and r.language == "py":
            offset = PY.count("\n") + 1
            err = re.sub(
                r"line (\d+)",
                lambda m: (
                    "line " + str(int(m[1]) - offset) if int(m[1]) > offset else m[0]
                ),
                err,
            )
    elif mode == "docker":
        try:
            out, err, rc = await docker(src, r.language)
        except OSError:
            raise HTTPException(503, "Docker unavailable")
    else:
        try:
            async with httpx.AsyncClient(timeout=25) as c:
                res = await c.post(
                    url,
                    headers={"Authorization": "Bearer " + token} if token else {},
                    json={
                        "language": "python" if r.language == "py" else "c++",
                        "version": "*",
                        "files": [{"content": src}],
                        "run_timeout": 3000,
                        "compile_timeout": 12000,
                    },
                )
                res.raise_for_status()
                data = res.json()
                run = data.get("run") or data["compile"]
                out = run.get("stdout", "")
                rc = run.get("code")
                err = run.get("stderr") or run.get("signal") or ""
        except (httpx.HTTPError, KeyError, ValueError):
            raise HTTPException(
                503,
                "Piston unavailable. Check runtime installation, URL and authorization.",
            )
    lines = out.strip().splitlines()
    results = []
    for c, line in zip(cases, lines + [""] * len(cases)):
        try:
            value = json.loads(line, parse_constant=lambda v: None)
            json.dumps(value, allow_nan=False)
        except (RecursionError, ValueError):
            value = "No valid output"
        if p.id in (25, 28, 41, 48) and isinstance(value, list):
            value = sorted(value, key=str)
        results.append(dict(actual=value, passed=same(value, c["expected"])))
    if rc != 0 or len(lines) != len(cases):
        err = err or "Unexpected output or runtime error"
    return dict(
        results=results,
        passed=not err and all(i["passed"] for i in results),
        error=err[:2000],
        hint=hint(err) if err else "",
        runner=mode,
    )
