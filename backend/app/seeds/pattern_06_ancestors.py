from .common import Group, trees, A, B, C, D, N

group = Group(
    6,
    "Ancestors, Distance & Burning Tree",
    "Tree ko parent links dekar har direction mein explore karo.",
    [
        ("LCA Bubble-Up", "Match ko upar bhejo aur split par ancestor pakdo."),
        ("Parent Map & Radial BFS", "Parent edge jod kar visited set se cycles roko."),
    ],
)
add = group.add
pairs = [[A, 1, 3], [B, 4, 5], [[], 1, 1], [[1], 1, 1], [A, 2, 3]]
add(
    40,
    1,
    "Lowest Common Ancestor of a Binary Tree",
    "lowest-common-ancestor-of-a-binary-tree",
    "M",
    "Return the lowest common ancestor value for existing unique values p and q. Return -1 on an empty tree.",
    "Dono taraf match ho toh current root LCA hai.",
    "I",
    """def find(x):@function<Node*(Node*)> find = [&](Node* x)->Node* {@Matches ko pointers ke roop mein upar lao.#Value sentinel real answer se takra sakta hai.
 if not x or x.val in (p,q): return x@if (!x || x->val==p || x->val==q) return x;@Target khud ancestor bhi ho sakta hai.#Ancestor target miss hoga.
 a,b = find(x.left),find(x.right)@auto a=find(x->left), b=find(x->right);@Dono sides se target evidence lo.#Split point nahi milega.
 if a and b: return x@if (a && b) return x;@Opposite matches ka pehla join LCA hai.#Ek target ko hi answer maan loge.
 return a or b@return a?a:b;@Single match ko aur upar jaane do.#Deep match lost hoga.
x = find(root)@}; auto x=find(root);@Root se search chalao.#Helper unused rahega.
return x.val if x else -1@return x?x->val:-1;@Node se requested value nikalo.#Empty result pe dereference hoga.""",
    pairs,
    "Troot Ip Iq",
)
for i in (41, 42):
    dist = i == 41
    body = (
        (
            """if not root: return []@if (!root) return {};@Empty graph mein targets nahi hain.#Missing start lookup fail hoga.
"""
            if dist
            else """if not root: return 0@if (!root) return 0;@Empty tree mein infection time zero hai.#Missing start se invalid count hoga.
"""
        )
        + """edges = defaultdict(list)@unordered_map<int,vector<int>> edges;@Unique values ko graph vertices banao.#Parent tak ja nahi sakoge.
stack = [root]@vector<Node*> stack{root};@Tree scan root se start karo.#Child edges discover nahi hongi.
while stack:@while (!stack.empty()) {@Har node ka adjacency banao.#Deep target disconnected hoga.
 x = stack.pop()@Node* x=stack.back(); stack.pop_back();@Pending parent nikalo.#Same parent repeat hoga.
 for c in (x.left,x.right):@for (Node* c:{x->left,x->right}) {@Dono child links inspect karo.#Right subtree cut ho jayega.
  if not c: continue@if (!c) continue;@Null child vertex nahi hai.#Null access crash karega.
  edges[x.val].append(c.val)@edges[x->val].push_back(c->val);@Neeche travel allow karo.#Descendants unreachable honge.
  edges[c.val].append(x.val)@edges[c->val].push_back(x->val);@Reverse edge se parent accessible hai.#Dusri branch reachable nahi hogi.
  stack.append(c)@stack.push_back(c);@Child ki links bhi process karo.#Grandchildren skip honge.
q = deque([start])@}} deque<int> q{start};@Wave target se shuru hoti hai.#Distances root se galat milengi.
seen = {start}@unordered_set<int> seen{start};@Start ko visited mark karo.#Reverse edge wapas laayegi.
t = 0@int t=0;@Pehli wave ki distance zero hai.#K zero case tootega.
while q:@while (!q.empty()) {@Har layer ek edge door hai.#Ek hop ke baad search rukegi.
"""
        + (
            """ if t==k: return list(q)@if (t==k) return vector<int>(q.begin(),q.end());@Exact wave mein hi required nodes hain.#Agli wave mix ho jayegi.
"""
            if dist
            else ""
        )
        + """ n = len(q)@int n=q.size();@Current frontier freeze karo.#Unequal distances mix hongi.
 for _ in range(n):@for (int j=0;j<n;++j) {@Ek minute ki wave process karo.#Counter har node par badhega.
  u = q.popleft()@int u=q.front(); q.pop_front();@Front node ko consume karo.#Queue drain nahi hogi.
  for v in edges[u]:@for (int v:edges[u]) {@Parent aur children sab neighbours hain.#Upward route miss hoga.
   if v in seen: continue@if (seen.count(v)) continue;@Visited neighbour ko skip karo.#Parent-child cycle banegi.
   seen.add(v)@seen.insert(v);@Discovery pe mark karo.#Node repeat ho sakta hai.
   q.append(v)@q.push_back(v);@Fresh vertex next layer mein rakho.#Wave spread nahi hogi.
 t += 1@}} ++t;@Layer complete hone par time badhao.#Distance zero hi rahegi.
"""
        + (
            """return []@} return {};@K door koi nahi hai.#Unreachable layer ka answer invalid hoga."""
            if dist
            else """return t-1@} return t-1;@Initial layer minute zero thi.#Single node ek minute lega."""
        )
    )
    add(
        i,
        2,
        (
            "All Nodes Distance K in Binary Tree"
            if dist
            else "Amount of Time for Binary Tree to Be Infected"
        ),
        (
            "all-nodes-distance-k-in-binary-tree"
            if dist
            else "amount-of-time-for-binary-tree-to-be-infected"
        ),
        "M",
        (
            "Return all values exactly k edges from start."
            if dist
            else "Each minute infection spreads to all adjacent nodes. Return minutes to infect the entire tree from start."
        )
        + " Values are unique and start exists unless empty.",
        "BFS ko root nahi, start par seed karo.",
        "V" if dist else "I",
        body,
        (
            [[A, 2, 2], [C, 2, 1], [[], 1, 0], [[1], 1, 0], [[1], 1, 3]]
            if dist
            else [[B, 2], [A, 4], [[], 1], [[1], 1]]
        ),
        "Troot Istart Ik" if dist else "Troot Istart",
    )
add(
    43,
    1,
    "Step-By-Step Directions Between Tree Nodes",
    "step-by-step-directions-from-a-binary-tree-node-to-another",
    "M",
    "For existing unique values start and dest, return the shortest route using U for parent and L/R for children. Empty returns an empty string.",
    "Common prefix hata kar start se U aur destination ka suffix jodo.",
    "S",
    """a = b = ""@string a,b;@Dono root routes save karo.#Common prefix compare nahi hoga.
def walk(x,s):@function<void(Node*,string)> walk = [&](Node* x,string s) {@Path ko branch-wise carry karo.#Sibling path leak hoga.
 nonlocal a,b@@Routes outer scope mein save karo.#Result empty rahega.
 if not x: return@if (!x) return;@Missing child pe ruk jao.#Null crash hoga.
 if x.val==start: a=s@if (x->val==start) a=s;@Source route yaad rakho.#Up moves nahi milenge.
 if x.val==dest: b=s@if (x->val==dest) b=s;@Destination route save karo.#Down moves lost honge.
 walk(x.left,s+'L')@walk(x->left,s+'L');@Left edge L hai.#Left turn R banega.
 walk(x.right,s+'R')@walk(x->right,s+'R');@Right edge R hai.#Right destination miss hoga.
walk(root,"")@}; walk(root,"");@Root ka path empty hai.#Extra move aayega.
i = 0@int i=0;@Shared steps count karo.#Split unknown rahega.
while i<min(len(a),len(b)) and a[i]==b[i]: i+=1@while (i<min(a.size(),b.size()) && a[i]==b[i]) ++i;@LCA tak common prefix skip karo.#Unnecessary detour hoga.
return 'U'*(len(a)-i)+b[i:]@return string(a.size()-i,'U')+b.substr(i);@Split tak upar phir destination tak neeche jao.#Route start se connect nahi karega.""",
    pairs,
    "Troot Istart Idest",
)
