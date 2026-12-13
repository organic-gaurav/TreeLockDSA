from .common import Group, trees, A, B, C, D, N

group = Group(
    2,
    "BFS & Level Order",
    "Queue mein current level ka size pehle freeze karo.",
    [
        ("Standard Level Order", "Ek round mein sirf current level nikalo."),
        ("Zigzag & Reverse", "Level ke andar ya levels ka order badlo."),
        ("Side Views", "Level ka ek endpoint chuno."),
        ("Width & Next Pointers", "Position ya neighbour ka state carry karo."),
    ],
)
add = group.add
items = [
    (
        1,
        "Binary Tree Level Order Traversal",
        "binary-tree-level-order-traversal",
        "W",
        "Return a list of levels from top to bottom, left to right.",
        "Har level alag list hai.",
        "out.append(row)@out.push_back(row);@Level ko ek unit ki tarah append karo.#Levels flatten ho jayenge.",
    ),
    (
        2,
        "Binary Tree Level Order Traversal II",
        "binary-tree-level-order-traversal-ii",
        "W",
        "Return the levels from bottom to top, preserving left to right order.",
        "Naya level front par lagao.",
        "out.insert(0,row)@out.insert(out.begin(),row);@Deepest row sabse pehle chahiye.#Normal BFS order milega.",
    ),
    (
        2,
        "Binary Tree Zigzag Level Order Traversal",
        "binary-tree-zigzag-level-order-traversal",
        "W",
        "Alternate left-to-right and right-to-left reading direction on successive levels.",
        "Odd levels ko reverse karo.",
        "out.append(row[::-1] if len(out)%2 else row)@if (out.size()%2) reverse(row.begin(),row.end()); out.push_back(row);@Pichhle levels ki parity direction batati hai.#Zigzag ki jagah seedha order aayega.",
    ),
    (
        3,
        "Binary Tree Right Side View",
        "binary-tree-right-side-view",
        "V",
        "Return the rightmost visible value at each depth, top down.",
        "Last value hi visible hai.",
        "out.append(row[-1])@out.push_back(row.back());@Left-first queue ka last element rightmost hai.#Right view ki jagah left view milega.",
    ),
    (
        3,
        "Left View of Binary Tree",
        "!left-view-of-binary-tree",
        "V",
        "Return the first visible value from the left at each depth.",
        "First value hi visible hai.",
        "out.append(row[0])@out.push_back(row.front());@Pehla node left se dikhta hai.#Interior nodes galti se include honge.",
    ),
    (
        1,
        "Average of Levels in Binary Tree",
        "average-of-levels-in-binary-tree",
        "F",
        "Return the arithmetic mean of each nonempty level.",
        "Row ka sum double mein divide karo.",
        "out.append(sum(row)/n)@out.push_back(accumulate(row.begin(),row.end(),0.0)/n);@Sum ko fixed level size se divide karo.#Integer division fractional part hata degi.",
    ),
    (
        3,
        "Find Bottom Left Tree Value",
        "find-bottom-left-tree-value",
        "I",
        "Return the leftmost value in the deepest row, or 0 for an empty tree.",
        "Har round mein leftmost overwrite karo.",
        "out = row[0]@out = row.front();@Latest level ka first element rakho.#Purane level ka answer bachega.",
    ),
    (
        4,
        "Maximum Width of Binary Tree",
        "maximum-width-of-binary-tree",
        "I",
        "Return the maximum span between the outermost nodes of a level, including internal gaps.",
        "Complete tree ke positions carry karo.",
        "out = max(out, last+1)@out = max(out, int(last+1));@Zero-based span mein dono ends count karo.#Width ek kam hogi.",
    ),
    (
        4,
        "Populating Next Right Pointers in Each Node",
        "populating-next-right-pointers-in-each-node",
        "W",
        "Connect each node to its next neighbour on the level. Return levels read back through next links.",
        "Previous node ko current se jodo.",
        """p = first@Node* p = first;@Level head se next chain verify karo.#Sirf tail milegi.
 while p:@while (p) {@Linked neighbours ko follow karo.#Output mein first ke baad kuch nahi hoga.
  row.append(p.val)@row.push_back(p->val);@Linked node ka value padho.#Chain ka order verify nahi hoga.
  p = p.next@p = p->next;@Next neighbour par move karo.#Infinite loop hoga.
 out.append(row)@} out.push_back(row);@Ek linked level save karo.#Rows mix hongi.""",
    ),
]
for i, (v, title, slug, ret, desc, delta, finish) in enumerate(items, 7):
    init = (
        "out = 0@int out = 0;"
        if ret == "I"
        else "out = []@"
        + {"V": "vector<int>", "W": "vector<vector<int>>", "F": "vector<double>"}[ret]
        + " out;"
    )
    body = (
        init
        + "@"
        + delta
        + " Empty input ka neutral answer rakho.#Empty tree pe undefined result aayega.\n"
        + """if not root: return out@if (!root) return out;@Empty input pe queue mat bharo.#Null node process hoga.
"""
    )
    if i == 14:
        body += """q = deque([(root,0)])@queue<pair<Node*,long long>> q; q.emplace(root,0);@Root ka virtual index zero hai.#Gaps track nahi honge.
while q:@while (!q.empty()) {@Level by level width nikalo.#Deepest width miss hogi.
 n, start = len(q), q[0][1]@int n=q.size(); auto start=q.front().second; long long last=0;@First index se normalize karna overflow bachata hai.#Skewed tree mein index explode karega.
 for _ in range(n):@for (int i=0; i<n; ++i) {@Sirf current level dekho.#Children span mein aa jayenge.
  node, idx = q.popleft()@auto [node,idx]=q.front(); q.pop();@FIFO order mein position padho.#Wrong endpoint milega.
  last = idx-start@last=idx-start;@First se distance update karo.#Absolute index width nahi hai.
  if node.left: q.append((node.left,last*2))@if (node->left) q.emplace(node->left,last*2);@Left slot even hai.#Gap compress ho jayega.
  if node.right: q.append((node.right,last*2+1))@if (node->right) q.emplace(node->right,last*2+1);@Right slot odd hai.#Siblings ka index same hoga.
"""
    else:
        body += (
            """q = deque([root])@queue<Node*> q; q.push(root);@FIFO queue mein root pehle aata hai.#First level skip hoga.
while q:@while (!q.empty()) {@Queue khaali hone tak levels padho.#Sirf root process hoga.
 n = len(q)@int n = q.size();@Children add hone se pehle size freeze karo.#Agla level current level mein mix hoga.
 row = []@vector<int> row;@Har round fresh row chahiye.#Purane values dobara aayenge.
"""
            + (
                """ first, prev = q[0], None@Node *first=q.front(), *prev=nullptr;@Level head aur previous reset karo.#Levels ke beech link ban jayega.
"""
                if i == 15
                else ""
            )
            + """ for _ in range(n):@for (int i=0; i<n; ++i) {@Exactly n nodes uthao.#Naye children galat depth par aayenge.
  node = q.popleft()@Node* node = q.front(); q.pop();@Queue ka oldest node nikalo.#Front repeat hoga.
"""
            + (
                """  if prev: prev.next = node@if (prev) prev->next=node;@Previous ka right neighbour ab mila.#Next pointer null rahega.
  prev = node@prev=node;@Next link ke liye tail update karo.#Chain toot jayegi.
"""
                if i == 15
                else """  row.append(node.val)@row.push_back(node->val);@Current level left to right padho.#Row incomplete hogi.
"""
            )
            + """  if node.left: q.append(node.left)@if (node->left) q.push(node->left);@Left pehle enqueue karo.#Order ulta ho jayega.
  if node.right: q.append(node.right)@if (node->right) q.push(node->right);@Right ko left ke baad rakho.#Right subtree skip hoga.
"""
        )
    add(
        i,
        v,
        title,
        slug,
        "E" if i in [11, 12] else "M",
        desc,
        delta,
        ret,
        body
        + " "
        + finish.replace("@", "@} ", 1)
        + """
return out@} return out;@Saare levels ke baad final answer do.#Last level ka result caller tak nahi pahunchega.""",
        trees(A, D) if i == 15 else trees(B, C, A, [3, 9, 20, N, N, 15, 7]),
    )
