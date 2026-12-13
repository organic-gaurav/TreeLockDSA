from .common import Group, trees, A, B, C, D, N

group = Group(
    4,
    "Root-to-Leaf Paths",
    "Parent ka path state child ko do, sibling ko fresh copy do.",
    [
        ("Target Sum & Backtracking", "Har visit par remaining target ghatao."),
        ("Prefix Sum Map", "Current path ke prefix counts hi rakho."),
        ("Path State Tracking", "Ancestors ki sirf relevant information carry karo."),
    ],
)
add = group.add
target = [
    [[5, 4, 8, 11, N, 13, 4, 7, 2, N, N, 5, 1], 22],
    [B, 3],
    [[], 0],
    [[1], 1],
    [[1], 2],
]
leaf = "if not x.left and not x.right:"
for i in [24, 25, 27, 28, 29, 30, 31]:
    title, slug, d, desc, delta, ret = {
        24: (
            "Path Sum",
            "path-sum",
            "E",
            "Check if a root-to-leaf path sums to target.",
            "Target sirf leaf par check karo.",
            "B",
        ),
        25: (
            "Path Sum II",
            "path-sum-ii",
            "M",
            "List all root-to-leaf paths whose sum equals target.",
            "Valid path ki copy save karo.",
            "W",
        ),
        27: (
            "Sum Root to Leaf Numbers",
            "sum-root-to-leaf-numbers",
            "M",
            "Each node is a digit. Sum the decimal numbers formed on every root-to-leaf path.",
            "Prefix ko 10 se multiply karo.",
            "I",
        ),
        28: (
            "Binary Tree Paths",
            "binary-tree-paths",
            "E",
            "Return all root-to-leaf strings using -> as the separator.",
            "Path ko string mein grow karo.",
            "L",
        ),
        29: (
            "Count Good Nodes in Binary Tree",
            "count-good-nodes-in-binary-tree",
            "M",
            "Count nodes whose value is at least every value above them.",
            "Maximum ancestor value carry karo.",
            "I",
        ),
        30: (
            "Maximum Difference Between Node and Ancestor",
            "maximum-difference-between-node-and-ancestor",
            "M",
            "Return the greatest absolute difference on any ancestor-descendant pair.",
            "Path ke dono extremes rakho.",
            "I",
        ),
        31: (
            "Smallest String Starting From Leaf",
            "smallest-string-starting-from-leaf",
            "M",
            "Map 0 to a through 25 to z. Return the smallest lexicographic leaf-to-root word or an empty string.",
            "Naya character prefix mein lagao.",
            "S",
        ),
    }[i]
    init = {
        24: "ans = False@bool ans=false;",
        25: "ans = []@vector<vector<int>> ans;",
        28: "ans = []@vector<string> ans;",
        31: 'ans = ""@string ans;',
    }.get(i, "ans = 0@int ans=0;")
    params, types, start = {
        24: ("s", "int", "0"),
        25: ("s,path", "int,vector<int>", "0,[]"),
        27: ("s", "int", "0"),
        28: ("s", "string", '""'),
        29: ("hi", "int", "root.val"),
        30: ("lo,hi", "int,int", "root.val,root.val"),
        31: ("s", "string", '""'),
    }[i]
    body = (
        init
        + "@"
        + delta
        + " Neutral answer se shuru karo.#Empty case mein result nahi milega.\n"
    )
    if i in [29, 30]:
        body += """if not root: return 0@if (!root) return 0;@Initial bound root se aata hai.#Empty tree par crash hoga.
"""
    typed = ", ".join(t + " " + x for t, x in zip(types.split(","), params.split(",")))
    body += (
        f"""def walk(x,{params}):@function<void(Node*,{types})> walk = [&](Node* x, {typed}) {{@Path state value se pass karo.#Sibling ko doosre path ki state milegi.
 nonlocal ans@@Outer answer share karo.#Child update local reh jayega.
 if not x: return@if (!x) return;@Missing node real leaf nahi hai.#Fake path count hoga.
"""
        + (
            {
                24: """ s += x.val@s += x->val;@Current value sum mein jodo.#Last digit miss hogi.
 if not x.left and not x.right and s==target: ans=True@if (!x->left && !x->right && s==target) ans=true;@Sirf complete matching path accept karo.#Internal prefix false positive dega.
""",
                25: """ s += x.val@s += x->val;@Running total update karo.#Target comparison ek node peeche rahega.
 path = path+[x.val]@path.push_back(x->val);@Branch ki apni path copy rakho.#Sibling values leak hongi.
 if not x.left and not x.right and s==target: ans.append(path)@if (!x->left && !x->right && s==target) ans.push_back(path);@Matching leaf pe path snapshot lo.#Sirf existence milegi, paths nahi.
""",
                27: """ s = 10*s+x.val@s = 10*s+x->val;@Purane digits ek decimal place shift karo.#12 ki jagah 1+2 milega.
 if not x.left and not x.right: ans += s@if (!x->left && !x->right) ans+=s;@Complete number sirf leaf par jodo.#Prefixes overcount honge.
""",
                28: """ s += ("->" if s else "")+str(x.val)@s += (s.empty()? "":"->")+to_string(x->val);@Root ke aage separator nahi chahiye.#Leading arrow ya merged numbers milenge.
 if not x.left and not x.right: ans.append(s)@if (!x->left && !x->right) ans.push_back(s);@Path leaf pe complete hai.#Partial paths output mein aayenge.
""",
                29: """ if x.val>=hi: ans += 1@if (x->val>=hi) ++ans;@Equal value bhi good hai.#Duplicate maximum skip hoga.
 hi = max(hi,x.val)@hi=max(hi,x->val);@Next child ko poora path maximum do.#Bade grandparent ka effect kho jayega.
""",
                30: """ lo,hi = min(lo,x.val),max(hi,x.val)@lo=min(lo,x->val); hi=max(hi,x->val);@Same chain ke min aur max update karo.#Unrelated siblings compare honge.
 ans = max(ans,hi-lo)@ans=max(ans,hi-lo);@Range hi largest absolute gap hai.#Best previous branch overwrite hogi.
""",
                31: """ s = chr(97+x.val)+s@s=char('a'+x->val)+s;@Leaf se padhna hai toh prepend karo.#String root se start hogi.
 if not x.left and not x.right and (not ans or s<ans): ans=s@if (!x->left && !x->right && (ans.empty() || s<ans)) ans=s;@First leaf ya chhoti string select karo.#Empty string hamesha jeetegi.
""",
            }
        )[i]
        + f""" walk(x.left,{params})@walk(x->left,{params});@Updated state left ko do.#Left ke candidates miss honge.
 walk(x.right,{params})@walk(x->right,{params});@Right ko parent ki wahi state do.#Right ke candidates miss honge.
walk(root,{start})@}}; walk(root,{start.replace('[]','{}').replace('root.val','root->val')});@Root se path shuru karo.#Helper invoke nahi hoga.
return ans@return ans;@Saare paths ke baad answer do.#First branch tak result limited rahega."""
    )
    add(
        i,
        1 if i <= 25 else 3,
        title,
        slug,
        d,
        desc,
        delta,
        ret,
        body,
        target if i <= 25 else trees(B, A, C, [0, 1, 2, 3, 4, 3, 4]),
        "Troot Itarget" if i <= 25 else "Troot",
    )
add(
    26,
    2,
    "Path Sum III",
    "path-sum-iii",
    "M",
    "Count all downward paths with sum target. A path may start and stop at any node.",
    "Prefix frequency ko backtrack karte waqt undo karo.",
    "I",
    """freq = Counter({0:1})@unordered_map<long long,int> freq{{0,1}};@Root se shuru path ke pehle sum zero tha.#Root-start paths miss honge.
def dfs(x,s):@function<int(Node*,long long)> dfs = [&](Node* x,long long s) {@Prefix ko wide integer mein carry karo.#Large sums overflow karenge.
 if not x: return 0@if (!x) return 0;@Empty branch mein koi path nahi.#Null pe crash hoga.
 s += x.val@s+=x->val;@Current prefix nikalo.#Path endpoint exclude hoga.
 hits = freq[s-target]@int hits=freq[s-target];@Difference target ho toh woh start valid hai.#Middle se shuru paths skip honge.
 freq[s] += 1@++freq[s];@Children ke liye current prefix available karo.#Nested paths miss honge.
 hits += dfs(x.left,s)+dfs(x.right,s)@hits+=dfs(x->left,s)+dfs(x->right,s);@Dono branches ke hits combine karo.#Descendant endpoints miss honge.
 freq[s] -= 1@--freq[s];@Return par branch ka prefix hatao.#Cross-sibling fake paths count honge.
 return hits@return hits;@Is subtree ka total parent ko do.#Parent ka count incomplete hoga.
return dfs(root,0)@}; return dfs(root,0);@Zero prefix se traversal chalao.#Root value double add ho sakti hai.""",
    [[[10, 5, -3, 3, 2, N, 11, 3, -2, N, 1], 8], [[0, 0, 0], 0]] + target,
    "Troot Itarget",
)
