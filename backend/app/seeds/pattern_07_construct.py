from .common import Group, trees, A, B, C, D, N

group = Group(
    7,
    "Construction & Serialization",
    "Traversal ki boundaries se subtree ka shape recover karo.",
    [
        (
            "Traversal-Based Construction",
            "Root index se left aur right ranges nikaalo.",
        ),
        ("Codec Serialization", "Null tokens se missing edges preserve karo."),
        ("Subtree Hashing", "Canonical signature ka count rakho."),
    ],
)
add = group.add
pre = [3, 9, 20, 15, 7]
ino = [9, 3, 15, 20, 7]
post = [9, 15, 7, 20, 3]
for i in [44, 45, 46]:
    a, b, first, second = [
        ("Preorder", "Inorder", pre, ino),
        ("Inorder", "Postorder", ino, post),
        ("Preorder", "Postorder", pre, post),
    ][i - 44]
    pos = ["a[0]", "b[-1]", "a[0]"][i - 44]
    idx = ["b.index(x.val)", "a.index(x.val)", "b.index(a[1])+1"][i - 44]
    cut = [
        "b.begin(),b.end(),x->val)-b.begin()",
        "a.begin(),a.end(),x->val)-a.begin()",
        "b.begin(),b.end(),a[1])-b.begin()+1",
    ][i - 44]
    body = (
        f"""if not a: return None@if (a.empty()) return nullptr;@Empty traversal ka subtree null hai.#Empty array indexing fail hogi.
x = TreeNode({pos})@auto x=new Node({'b.back()' if i==45 else 'a[0]'});@{'Postorder ka last' if i==45 else 'Preorder ka first'} element root hai.#Pura tree wrong root se banega.
if len(a)==1: return x@if (a.size()==1) return x;@Leaf ko split nahi karna.#Second element absent hai.
k = {idx}@int k=find({cut};@{'Left root ka postorder end' if i==46 else 'Inorder mein root position'} left size deta hai.#Child ranges overlap hongi.
"""
        + [
            """x.left = self.solve(a[1:k+1],b[:k])@x->left=solve({a.begin()+1,a.begin()+k+1},{b.begin(),b.begin()+k});""",
            """x.left = self.solve(a[:k],b[:k])@x->left=solve({a.begin(),a.begin()+k},{b.begin(),b.begin()+k});""",
            """x.left = self.solve(a[1:k+1],b[:k])@x->left=solve({a.begin()+1,a.begin()+k+1},{b.begin(),b.begin()+k});""",
        ][i - 44]
        + """@Exactly k nodes left subtree ko do.#First right node left mein chala jayega.
"""
        + [
            """x.right = self.solve(a[k+1:],b[k+1:])@x->right=solve({a.begin()+k+1,a.end()},{b.begin()+k+1,b.end()});""",
            """x.right = self.solve(a[k+1:],b[k:-1])@x->right=solve({a.begin()+k+1,a.end()},{b.begin()+k,b.end()-1});""",
            """x.right = self.solve(a[k+1:],b[k:-1])@x->right=solve({a.begin()+k+1,a.end()},{b.begin()+k,b.end()-1});""",
        ][i - 44]
        + """@Root hata kar remaining range right ko do.#Root recursion mein repeat hoga.
return x@return x;@Reconstructed subtree attach karne ke liye do.#Built links parent tak nahi jayenge."""
    )
    add(
        i,
        1,
        "Construct Tree from " + a + " and " + b,
        "construct-binary-tree-from-" + a.lower() + "-and-" + b.lower() + "-traversal",
        "M",
        f"Reconstruct the tree from distinct values in {a.lower()} a and {b.lower()} b. Return its root."
        + (" Attach a single child on the left." if i == 46 else ""),
        "Root ko isolate karke traversal slices pass karo.",
        "T",
        body,
        [
            [first, second],
            [[], []],
            [[1], [1]],
            [[1, 2], [2, 1]] if i != 45 else [[2, 1], [2, 1]],
        ],
        "Va Vb",
    )
    group.items[-1]["sample_tree_array_json"] = [3, 9, 20, N, N, 15, 7]
add(
    47,
    2,
    "Serialize and Deserialize Binary Tree",
    "serialize-and-deserialize-binary-tree",
    "H",
    "Encode a tree into a string including missing children, then decode it and return the reconstructed root.",
    "Preorder mein null marker daalo, same order mein stream padho.",
    "T",
    """def encode(x):@function<string(Node*)> encode = [&](Node* x)->string {@Recursive string se shape save karo.#Pointers portable representation nahi hain.
 if not x: return "N "@if (!x) return "N ";@Missing child ka bhi token hai.#Left-only aur right-only same lagenge.
 return str(x.val)+" "+encode(x.left)+encode(x.right)@return to_string(x->val)+" "+encode(x->left)+encode(x->right);@Value phir left phir right tokens likho.#Decoder galat order padhega.
stream = iter(encode(root).split())@}; istringstream stream(encode(root));@Tokens ek baar sequence mein consume karo.#Har call root se restart hogi.
def read():@function<Node*()> read = [&]()->Node* {@Ek call ek subtree padhegi.#Boundaries ka pata nahi chalega.
 t = next(stream)@string t; stream>>t;@Next unconsumed token uthao.#Same value repeat hogi.
 if t=='N': return None@if (t=="N") return nullptr;@Null token subtree khatam karta hai.#N ko integer banana fail hoga.
 x = TreeNode(int(t))@auto x=new Node(stoi(t));@Numeric value restore karo.#String actual node nahi banegi.
 x.left = read()@x->left=read();@Pehla subtree left hai.#Right pehle padhne se mirror banega.
 x.right = read()@x->right=read();@Ab remaining right branch padho.#Tree truncate hoga.
 return x@return x;@Assembled node caller ko do.#Parent ka link null rahega.
return read()@}; return read();@Stream se naya root banao.#Original tree hi reh jayega.""",
    trees(B, C, [-12, N, 20]),
)
add(
    48,
    3,
    "Find Duplicate Subtrees",
    "find-duplicate-subtrees",
    "M",
    "Return the root values of repeated subtree shapes with identical values. Include one entry per distinct duplicate signature.",
    "Frequency exactly do par ek baar report karo.",
    "V",
    """freq,ans = Counter(),[]@map<string,int> freq; vector<int> ans;@Signature counts aur answers alag rakho.#Third occurrence duplicate answer banegi.
def key(x):@function<string(Node*)> key = [&](Node* x)->string {@Subtree ka unique text banao.#Sirf root value se comparison galat hoga.
 if not x: return "N"@if (!x) return "N";@Null ko distinct marker do.#Shape collide hogi.
 s = str(x.val)+','+key(x.left)+','+key(x.right)@string s=to_string(x->val)+","+key(x->left)+","+key(x->right);@Left right order aur separators preserve karo.#Multi-digit labels ambiguous honge.
 freq[s] += 1@++freq[s];@Ek aur occurrence count karo.#Repeated subtree pehchan nahi paoge.
 if freq[s]==2: ans.append(x.val)@if (freq[s]==2) ans.push_back(x->val);@Doosri occurrence pe hi emit karo.#Teen copies teen answers banengi.
 return s@return s;@Parent mein child signature embed karo.#Nested copies miss hongi.
key(root)@}; key(root);@Root se saare keys collect karo.#Counts empty rahenge.
return ans@return ans;@Duplicate roots ki list do.#Unique signatures bhi leak honge.""",
    trees([1, 2, 3, 4, N, 2, 4, N, N, 4], D, A),
)
