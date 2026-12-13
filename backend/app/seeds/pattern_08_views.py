from .common import Group, trees, A, B, C, D, N

group = Group(
    8,
    "Vertical & Boundary Views",
    "Node ki position bhi carry karo, phir visible values group karo.",
    [
        (
            "Three-Part Boundary",
            "Left edge, leaves aur reversed right edge alag rakho.",
        ),
        ("Column-Mapped BFS", "Horizontal distance ko map key banao."),
        ("Diagonal Traversal", "Left edge par hi diagonal badalta hai."),
    ],
)
add = group.add
add(
    49,
    1,
    "Boundary Traversal of Binary Tree",
    "!boundary-traversal-of-binary-tree",
    "M",
    "Return the anti-clockwise boundary: root, left edge, leaves left to right, then right edge bottom up. Never repeat a node.",
    "Leaves ko side boundaries se exclude karo.",
    "V",
    """if not root: return []@if (!root) return {};@Empty tree ki boundary empty hai.#Root access crash hoga.
ans = [root.val]@vector<int> ans{root->val};@Root exactly ek baar chahiye.#Single node miss hoga.
def visit(x,l,r):@function<void(Node*,bool,bool)> visit = [&](Node* x,bool l,bool r) {@Side membership flags carry karo.#Interior node boundary mein aayega.
 if not x: return@if (!x) return;@Null boundary nahi hai.#Missing child pe crash hoga.
 if not x.left and not x.right:@if (!x->left && !x->right) {@Leaves ko special handle karo.#Side leaf double count hogi.
  ans.append(x.val)@ans.push_back(x->val);@Left-to-right leaf lo.#Interior leaves skip hongi.
  return@return;@Leaf ka kaam complete hai.#Side flags duplicate denge.
 if l: ans.append(x.val)@} if (l) ans.push_back(x->val);@Left boundary preorder mein hai.#Left edge reverse ho jayega.
 visit(x.left,l,r and not x.right)@visit(x->left,l,r && !x->right);@Right missing ho toh left right-edge bhi ho sakta hai.#Bent boundary miss hogi.
 visit(x.right,l and not x.left,r)@visit(x->right,l && !x->left,r);@Left missing ho toh right ko left edge do.#Single-child turn skip hoga.
 if r: ans.append(x.val)@if (r) ans.push_back(x->val);@Right boundary postorder mein lo.#Right edge top down hoga.
visit(root.left,True,False)@}; visit(root->left,true,false);@Left side pehle shuru karo.#Anti-clockwise order tootega.
visit(root.right,False,True)@visit(root->right,false,true);@Right side baad mein lo.#Right edge miss hogi.
return ans@return ans;@Puri outline do.#Leaves ke baad ka part lost hoga.""",
)
for i, title, slug in [
    (50, "Top View of Binary Tree", "!top-view-of-binary-tree"),
    (51, "Bottom View of Binary Tree", "!bottom-view-of-binary-tree"),
    (
        52,
        "Vertical Order Traversal of a Binary Tree",
        "vertical-order-traversal-of-a-binary-tree",
    ),
    (53, "Diagonal Traversal of Binary Tree", "!diagonal-traversal-of-binary-tree"),
]:
    desc, delta = {
        50: (
            "Return the first BFS value per column, left to right.",
            "Har column ki first entry rakho.",
        ),
        51: (
            "Return the last BFS value per column, left to right.",
            "Har column overwrite karo.",
        ),
        52: (
            "Return columns from left to right. Order each by depth, then by value for ties.",
            "Row aur value pair sort karo.",
        ),
        53: (
            "Read each right-going diagonal in order, starting at the root. Queue left branches for the next diagonal.",
            "Right chain chalao aur left child queue karo.",
        ),
    }[i]
    body = """if not root: return []@if (!root) return {};@Empty view empty hai.#Null dereference hoga.
"""
    if i == 53:
        body += """q,ans = deque([root]),[]@deque<Node*> q{root}; vector<int> ans;@Root pehli diagonal ka head hai.#First chain absent hogi.
while q:@while (!q.empty()) {@Pending diagonal heads process karo.#Lower diagonals miss hongi.
 x = q.popleft()@auto x=q.front(); q.pop_front();@Earliest left turn pehle lo.#Diagonal order reverse hoga.
 while x:@while (x) {@Right chain ek hi diagonal hai.#Only heads output honge.
  ans.append(x.val)@ans.push_back(x->val);@Same diagonal mein value append karo.#Right nodes missing honge.
  if x.left: q.append(x.left)@if (x->left) q.push_back(x->left);@Left next diagonal ka head hai.#Left subtree lost hoga.
  x = x.right@x=x->right;@Right move se diagonal nahi badalta.#Chain infinite hogi.
return ans@}} return ans;@Flattened diagonal order do.#Nested rows contract todengi."""
    else:
        body += (
            (
                "cols = defaultdict(list)@map<int,vector<pair<int,int>>> cols;"
                if i == 52
                else "cols = {}@map<int,int> cols;"
            )
            + """@Column ko horizontal distance se key karo.#Position information lost hogi.
q = deque([(root,0,0)])@queue<tuple<Node*,int,int>> q; q.emplace(root,0,0);@Root ka column aur depth zero hai.#Coordinates offset inconsistent hoga.
while q:@while (!q.empty()) {@BFS depth order preserve karta hai.#Top aur bottom mix honge.
 x,c,r = q.popleft()@auto [x,c,r]=q.front(); q.pop();@Coordinates ke saath node padho.#Column identify nahi hoga.
"""
            + {
                50: """ if c not in cols: cols[c]=x.val@if (!cols.count(c)) cols[c]=x->val;@Pehla hit sabse upar hai.#Lower node overwrite karega.
""",
                51: """ cols[c]=x.val@cols[c]=x->val;@Last hit sabse neeche ya rightmost hai.#Purana upper node bachega.
""",
                52: """ cols[c].append((r,x.val))@cols[c].emplace_back(r,x->val);@Same coordinate par multiple values ho sakti hain.#Collision ek node delete karegi.
""",
            }[i]
            + """ if x.left: q.append((x.left,c-1,r+1))@if (x->left) q.emplace(x->left,c-1,r+1);@Left ek column pehle aur ek row neeche hai.#Left right columns merge honge.
 if x.right: q.append((x.right,c+1,r+1))@if (x->right) q.emplace(x->right,c+1,r+1);@Right ek column aage hai.#Rightmost values skip hongi.
ans = []@} """
            + ("vector<vector<int>>" if i == 52 else "vector<int>")
            + """ ans;@Ordered output alag banao.#Map driver ka result type nahi hai.
for c in sorted(cols):@for (auto& [c,row]:cols) {@Negative se positive columns padho.#Root pehle aayega leftmost nahi.
"""
            + (
                """ vals = sorted(cols[c])@sort(row.begin(),row.end());@Depth tie par smaller value pehle hai.#BFS arrival tie rule todega.
 ans.append([v for r,v in vals])@ans.emplace_back(); for (auto [r,v]:row) ans.back().push_back(v);@Sirf values ko row mein rakho.#Depth bhi output mein aa jayegi.
"""
                if i == 52
                else """ ans.append(cols[c])@ans.push_back(row);@Column ka visible value lo.#View incomplete hoga.
"""
            )
            + """return ans@} return ans;@Left-to-right view do.#Caller ko map order nahi milega."""
        )
    add(
        i,
        3 if i == 53 else 2,
        title,
        slug,
        "H" if i == 52 else "M",
        desc,
        delta,
        "W" if i == 52 else "V",
        body,
        trees([1, 2, 3, 4, 6, 5, 7], B, C),
    )
