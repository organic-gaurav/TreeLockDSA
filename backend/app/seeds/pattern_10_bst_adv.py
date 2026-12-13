from .common import Group, trees, A, B, C, D, N

group = Group(
    10,
    "Advanced BST Patterns",
    "Sorted order, lazy iteration aur subtree summaries se BST problems solve karo.",
    [
        (
            "Construction & Balancing",
            "Input order se root aur subtree sizes decide karo.",
        ),
        ("Controlled Stack Iterator", "Stack mein next minimum ready rakho."),
        ("Swaps & Subtree Info", "Ordering violations ko local state se detect karo."),
    ],
)
add = group.add
bst = trees(A, [1, N, 2, N, 3, N, 4], [5, 2, 8, N, 3])
add(
    62,
    1,
    "Construct BST from Preorder Traversal",
    "construct-binary-search-tree-from-preorder-traversal",
    "M",
    "Build a BST from its valid preorder traversal with distinct values. Return the root.",
    "Ek shared index aur upper bound rakho.",
    "T",
    """i = 0@int i=0;@Next unread value track karo.#Same value repeat hogi.
def build(hi):@function<Node*(long long)> build = [&](long long hi)->Node* {@Upper bound subtree ka end batata hai.#Parent ka right child left mein aayega.
 nonlocal i@@Sab calls same index advance karein.#Sibling phir se start hoga.
 if i==len(a) or a[i]>=hi: return None@if (i==a.size() || a[i]>=hi) return nullptr;@Out of range ko consume mat karo.#Next subtree ka root lost hoga.
 x = TreeNode(a[i])@Node* x=new Node(a[i]);@Preorder ka next element root hai.#Wrong root select hoga.
 i += 1@++i;@Root consume karo.#Infinite recursion hogi.
 x.left = build(x.val)@x->left=build(x->val);@Smaller values left jaati hain.#Larger key left mein aayegi.
 x.right = build(hi)@x->right=build(hi);@Right ko ancestor limit do.#Unrelated keys absorb hongi.
 return x@return x;@Complete subtree do.#Parent connection missing hoga.
return build(inf)@}; return build(LLONG_MAX);@Root pe upper restriction nahi hai.#Largest key reject hogi.""",
    [[[8, 5, 1, 7, 10, 12]], [[1, 2, 3]], [[]], [[1]]],
    "Va",
)
group.items[-1]["sample_tree_array_json"] = [8, 5, 10, 1, 7, N, 12]
collect = """a = []@vector<int> a;@Sorted keys store karo.#Middle rank accessible nahi hogi.
def visit(x):@function<void(Node*)> visit = [&](Node* x) {@BST ka inorder sorted hota hai.#Preorder sorted nahi hai.
 if not x: return@if (!x) return;@Missing branch skip karo.#Null crash hoga.
 visit(x.left)@visit(x->left);@Smaller keys pehle chahiye.#Sorted invariant tootega.
 a.append(x.val)@a.push_back(x->val);@Root ki rank beech mein hai.#Root key lost hogi.
 visit(x.right)@visit(x->right);@Badi keys baad mein lo.#Right half missing hoga.
visit(root)@}; visit(root);@Saari keys collect karo.#Empty output banega.
"""
for i in (63, 64):
    add(
        i,
        1,
        (
            "Convert Sorted Array to Binary Search Tree"
            if i == 63
            else "Balance a Binary Search Tree"
        ),
        (
            "convert-sorted-array-to-binary-search-tree"
            if i == 63
            else "balance-a-binary-search-tree"
        ),
        "E" if i == 63 else "M",
        (
            "Given sorted distinct values,"
            if i == 63
            else "Given a BST, preserve all its values and"
        )
        + " return a height-balanced BST. Use the upper middle for even ranges.",
        "Half-open range ka midpoint root banao.",
        "T",
        ("" if i == 63 else collect)
        + """def build(l,r):@function<Node*(int,int)> build = [&](int l,int r)->Node* {@Range [l,r) current subtree hai.#Repeated slicing costly hogi.
 if l>=r: return None@if (l>=r) return nullptr;@Empty range null hai.#Invalid index read hoga.
 m = (l+r)//2@int m=l+(r-l)/2;@Middle se sizes balanced hain.#Skewed tree banega.
 x = TreeNode(a[m])@auto x=new Node(a[m]);@Median ko root banao.#Median missing hoga.
 x.left = build(l,m)@x->left=build(l,m);@Median se pehle smaller keys hain.#Root repeat hoga.
 x.right = build(m+1,r)@x->right=build(m+1,r);@Median ke baad larger keys hain.#Right half lost hoga.
 return x@return x;@Balanced subtree propagate karo.#New nodes attach nahi honge.
return build(0,len(a))@}; return build(0,a.size());@Full range include karo.#Last item skip hoga.""",
        [[[-10, -3, 0, 5, 9]], [[1, 2]], [[]], [[1]]] if i == 63 else bst,
        "Va" if i == 63 else "Troot",
    )
    if i == 63:
        group.items[-1]["sample_tree_array_json"] = [0, -3, 9, -10, N, 5]
add(
    65,
    2,
    "Binary Search Tree Iterator",
    "binary-search-tree-iterator",
    "M",
    "Implement lazy hasNext and next operations with O(h) iterator storage. Drain the iterator into a list for the driver.",
    "Har next ke baad right ki left spine push karo.",
    "V",
    """st = []@vector<Node*> st;@Pending minimum stack top par rakho.#Lazy state kho jayegi.
def push(x):@auto push = [&](Node* x) {@Left spine load karo.#Next minimum nahi milega.
 while x:@while (x) {@Leftmost tak jao.#Smallest descendant skip hoga.
  st.append(x)@st.push_back(x);@Ancestor baad ke liye rakho.#Parent visit nahi hoga.
  x = x.left@x=x->left;@Smaller keys pehle hain.#Larger key pehle aayegi.
push(root)@}}; push(root);@Initial minimum ready karo.#First hasNext false hoga.
def hasNext(): return bool(st)@auto hasNext = [&]() { return !st.empty(); };@Stack empty matlab traversal complete hai.#Empty pop crash hoga.
def nextValue():@auto nextValue = [&]() {@Ek call ek sorted value nikale.#Lazy interface nahi rahega.
 x = st.pop()@auto x=st.back(); st.pop_back();@Smallest pending consume karo.#Same value repeat hogi.
 push(x.right)@push(x->right);@Right ka minimum next candidate hai.#Successor skip hoga.
 return x.val@return x->val;@Current value caller ko do.#Node pointer contract todega.
ans = []@}; vector<int> ans;@Driver ke liye stream collect karo.#Values verify nahi hongi.
while hasNext(): ans.append(nextValue())@while (hasNext()) ans.push_back(nextValue());@Iterator exhaust karo.#Sirf first result milega.
return ans@return ans;@Complete stream driver ko do.#Test output missing hoga.""",
    bst,
)
add(
    66,
    2,
    "Two Sum IV - Input is a BST",
    "two-sum-iv-input-is-a-bst",
    "E",
    "Check whether two distinct nodes sum to target.",
    "Sorted inorder par opposite pointers chalao.",
    "B",
    collect
    + """l,r = 0,len(a)-1@int l=0,r=int(a.size())-1;@Extreme values se shuru karo.#Possible extremes miss honge.
while l<r:@while (l<r) {@Do distinct nodes chahiye.#Single node double use hoga.
 s = a[l]+a[r]@int s=a[l]+a[r];@Current pair sum nikalo.#Direction decide nahi hogi.
 if s==target: return True@if (s==target) return true;@Target milte hi stop karo.#Valid pair reject hoga.
 if s<target: l+=1@if (s<target) ++l;@Small sum badhao.#Better pair skip hoga.
 else: r-=1@else --r;@Large sum ghatao.#Loop stuck hoga.
return False@} return false;@Pointers mile matlab pair absent hai.#False positive hoga.""",
    [[A, 9], [A, 18], [[], 0], [[1], 2]],
    "Troot Itarget",
)
add(
    67,
    3,
    "Recover Binary Search Tree",
    "recover-binary-search-tree",
    "M",
    "Restore two swapped values in a BST without changing links. Return the root. Leave already valid input unchanged.",
    "First inversion ka previous aur last inversion ka current swap karo.",
    "T",
    """a = b = prev = None@Node *a=nullptr,*b=nullptr,*prev=nullptr;@Violation endpoints aur predecessor yaad rakho.#Wrong pair swap hoga.
def visit(x):@function<void(Node*)> visit = [&](Node* x) {@Inorder mein inversions dhoondo.#DFS preorder se false violation hoga.
 nonlocal a,b,prev@@Shared state across calls chahiye.#Cross-subtree violation miss hogi.
 if not x: return@if (!x) return;@Missing branch skip karo.#Null crash hoga.
 visit(x.left)@visit(x->left);@Predecessor pehle process karo.#Smaller nodes compare nahi honge.
 if prev and prev.val>x.val:@if (prev && prev->val>x->val) {@Descending pair invalid hai.#Violation detect nahi hogi.
  if not a: a=prev@if (!a) a=prev;@First larger offender fix karo.#Second inversion overwrite karegi.
  b = x@b=x;@Latest smaller offender rakho.#Nonadjacent swap repair nahi hoga.
 prev = x@} prev=x;@Next visit ka predecessor update karo.#Stale comparison hoga.
 visit(x.right)@visit(x->right);@Remaining violations check karo.#Last inversion miss hogi.
visit(root)@}; visit(root);@Whole sequence scan karo.#Endpoints null rahenge.
if a: a.val,b.val = b.val,a.val@if (a) swap(a->val,b->val);@Sirf values exchange karo.#Tree invalid rahega.
return root@return root;@Fixed root do.#Structure verify nahi hoga.""",
    trees([3, 1, 4, N, N, 2], [1, 3, N, N, 2]),
)
add(
    68,
    3,
    "Largest BST in a Binary Tree",
    "!largest-bst",
    "M",
    "Return the node count of the largest whole subtree that is a strict BST.",
    "Min, max aur valid size ka summary return karo.",
    "I",
    """best = 0@int best=0;@Valid size ka maximum rakho.#Invalid root par answer lost hoga.
def info(x):@function<tuple<long long,long long,int>(Node*)> info = [&](Node* x)->tuple<long long,long long,int> {@Parent ko range aur count chahiye.#Local child comparison enough nahi hai.
 nonlocal best@@Subtree optimum shared hai.#Best local reh jayega.
 if not x: return inf,-inf,0@if (!x) return {LLONG_MAX,LLONG_MIN,0};@Empty range har parent ke liye valid hai.#Leaf invalid hogi.
 a,b,n = info(x.left)@auto [a,b,n]=info(x->left);@Left maximum aur count lo.#Deep left violation chhup jayegi.
 c,d,m = info(x.right)@auto [c,d,m]=info(x->right);@Right minimum aur count lo.#Right constraint miss hoga.
 if not b<x.val<c: return -inf,inf,0@if (!(b<x->val && x->val<c)) return {LLONG_MIN,LLONG_MAX,0};@Invalid subtree ko impossible bounds do.#Ancestor use valid maan lega.
 best = max(best,n+m+1)@best=max(best,n+m+1);@Dono valid sizes mein root jodo.#Largest count ek kam hoga.
 return min(a,x.val),max(d,x.val),n+m+1@return {min<long long>(a,x->val),max<long long>(d,x->val),n+m+1};@Combined range propagate karo.#Parent ko incomplete extremes milenge.
info(root)@}; info(root);@Root se bottom-up evaluation karo.#Best zero hi rahega.
return best@return best;@Largest valid subtree ka count do.#Sirf root ka size milega.""",
    trees([10, 5, 15, 1, 8, N, 7], A, D),
)
add(
    69,
    1,
    "Trim a Binary Search Tree",
    "trim-a-binary-search-tree",
    "M",
    "Keep only values in the inclusive range [low, high], preserving relative structure. Return the new root.",
    "Out-of-range side ka poora subtree prune karo.",
    "T",
    """if not root: return None@if (!root) return nullptr;@Empty tree trimmed bhi empty hai.#Null dereference hoga.
if root.val<low: return self.solve(root.right,low,high)@if (root->val<low) return solve(root->right,low,high);@Left bhi low se chhota hai.#Invalid left nodes rahenge.
if root.val>high: return self.solve(root.left,low,high)@if (root->val>high) return solve(root->left,low,high);@Right bhi high se bada hai.#Valid left branch lost hogi.
root.left = self.solve(root.left,low,high)@root->left=solve(root->left,low,high);@Valid root ka left trim karo.#Small keys bachengi.
root.right = self.solve(root.right,low,high)@root->right=solve(root->right,low,high);@Right ko bhi range mein lao.#Large keys bachengi.
return root@return root;@Range boundaries inclusive hain.#Valid root discard hoga.""",
    [[A, 2, 5], [A, 8, 9], [[], 1, 2], [[1], 1, 1]],
    "Troot Ilow Ihigh",
)
