from .common import Group, A, B, C, D, N, trees

group = Group(
    5,
    "Comparison & Transformations",
    "Do pointers ko saath chalao ya links update karne se pehle purana child bachao.",
    [
        ("Dual-Tree Recursion", "Pair ki shape aur values compare karo."),
        ("Mirroring & Inversion", "Opposite branches pair karo."),
        ("In-Place Restructuring", "Existing pointers ko sahi order mein badlo."),
    ],
)
add = group.add
cases = [[A, A], [B, C], [[], []], [[1], [1]], [[1], []], [[1, 2, 3], [1, 3, 2]]]
for i, title, slug in [
    (32, "Same Tree", "same-tree"),
    (33, "Symmetric Tree", "symmetric-tree"),
    (35, "Subtree of Another Tree", "subtree-of-another-tree"),
    (37, "Flip Equivalent Binary Trees", "flip-equivalent-binary-trees"),
]:
    body = """def eq(a,b):@function<bool(Node*,Node*)> eq = [&](Node* a,Node* b) {@Do positions ko saath check karo.#Sirf values compare karne se shape lost hogi.
 if not a or not b: return a is b@if (!a || !b) return a==b;@Dono missing hon tabhi match hai.#Extra branch wala tree pass ho jayega.
 if a.val != b.val: return False@if (a->val!=b->val) return false;@Corresponding values equal chahiye.#Same shape different labels accept honge.
"""
    if i != 33:
        body += """ same = eq(a.left,b.left) and eq(a.right,b.right)@bool same=eq(a->left,b->left) && eq(a->right,b->right);@Bina flip ke same sides match karo.#Ordinary identical trees reject honge.
"""
    if i == 37:
        body += """ if same: return True@if (same) return true;@Seedha match hai toh flip unnecessary hai.#Already equal branches reject ho sakti hain.
"""
    body += (
        (
            """ return eq(a.left,b.right) and eq(a.right,b.left)@return eq(a->left,b->right) && eq(a->right,b->left);@Left ko opposite right se match karo.#Mirror arrangement reject hoga.
"""
            if i in [33, 37]
            else """ return same@return same;@Dono sides ka combined verdict do.#Ek branch equal hona kaafi nahi hai.
"""
        )
        + {
            32: """return eq(root,other)@}; return eq(root,other);@Roots se exact match check karo.#Top-level mismatch ignore hoga.""",
            33: """return eq(root,root)@}; return eq(root,root);@Tree ka mirror usi se compare karo.#Symmetry test shuru nahi hoga.""",
            35: """if not other: return True@}; if (!other) return true;@Empty pattern har tree mein hai.#Empty case false hoga.
if not root: return False@if (!root) return false;@Nonempty pattern empty host mein nahi hai.#Search null se aage jayegi.
return eq(root,other) or self.solve(root.left,other) or self.solve(root.right,other)@return eq(root,other) || solve(root->left,other) || solve(root->right,other);@Har possible start try karo.#Deep match miss hoga.""",
            37: """return eq(root,other)@}; return eq(root,other);@Root pair se flip search chalao.#Final boolean nahi milega.""",
        }[i]
    )
    add(
        i,
        2 if i == 33 else 1,
        title,
        slug,
        "E" if i in [32, 33, 35] else "M",
        {
            32: "Check whether both trees have identical shape and labels.",
            33: "Check whether the tree is a mirror of itself.",
            35: "Check whether other occurs as a whole rooted subtree. An empty pattern always matches.",
            37: "Check whether any series of left/right child swaps can make the trees equal.",
        }[i],
        {
            32: "Same sides compare karo.",
            33: "Opposite sides compare karo.",
            35: "Har node ko candidate root banao.",
            37: "Straight ya flipped match allow karo.",
        }[i],
        "B",
        body,
        trees(D, B, A) if i == 33 else [[A, [2, 1, 3]]] + cases,
        "Troot" if i == 33 else "Troot Tother",
    )
add(
    34,
    2,
    "Invert Binary Tree",
    "invert-binary-tree",
    "E",
    "Mirror the tree in place and return its root.",
    "Dono inverted branches ko swap karo.",
    "T",
    """if not root: return None@if (!root) return nullptr;@Empty ka mirror empty hai.#Null dereference hoga.
left = self.solve(root.left)@auto left=solve(root->left);@Original left ko invert karke bachao.#Overwrite ke baad branch kho jayegi.
root.left = self.solve(root.right)@root->left=solve(root->right);@Right ka mirror left mein lagao.#Half tree invert nahi hoga.
root.right = left@root->right=left;@Saved mirror right mein jodo.#Dono links same side dikhayenge.
return root@return root;@Updated root return karo.#Parent ko new link nahi milega.""",
)
add(
    36,
    1,
    "Merge Two Binary Trees",
    "merge-two-binary-trees",
    "E",
    "Overlay two trees. Sum overlapping values and keep non-overlapping branches. Return the merged root.",
    "Missing side par existing subtree return karo.",
    "T",
    """if not root: return other@if (!root) return other;@Pehla missing toh doosra rakho.#Second-only branch drop hogi.
if not other: return root@if (!other) return root;@Doosra missing toh pehla rakho.#First-only subtree lost hoga.
root.val += other.val@root->val+=other->val;@Overlap mein sum chahiye.#Purana value rahega.
root.left = self.solve(root.left,other.left)@root->left=solve(root->left,other->left);@Left subtrees merge karo.#Left overlap skip hoga.
root.right = self.solve(root.right,other.right)@root->right=solve(root->right,other->right);@Right ka merged link attach karo.#Right-only nodes miss honge.
return root@return root;@Merged subtree propagate karo.#Parent updated subtree nahi le payega.""",
    cases,
    "Troot Tother",
)
add(
    38,
    3,
    "Flatten Binary Tree to Linked List",
    "flatten-binary-tree-to-linked-list",
    "M",
    "Rewire the tree in preorder as a right-only chain in place. Return the original root.",
    "Left ke rightmost par old right splice karo.",
    "T",
    """x = root@Node* x=root;@Root ko preserve karo.#End par head lost hoga.
while x:@while (x) {@Right chain banate hue aage badho.#Nested branches flatten nahi hongi.
 if x.left:@if (x->left) {@Left hai tabhi splice chahiye.#Missing left dereference hoga.
  tail = x.left@Node* tail=x->left;@Left subtree ka endpoint dhoondo.#Wrong branch splice hogi.
  while tail.right: tail = tail.right@while (tail->right) tail=tail->right;@Free right slot tak jao.#Existing right subtree overwrite hoga.
  tail.right = x.right@tail->right=x->right;@Old right ko baad mein visit karna hai.#Old right lost hoga.
  x.right,x.left = x.left,None@x->right=x->left; x->left=nullptr;@Left branch next banao aur left clear karo.#Output linked list nahi banegi.
 x = x.right@} x=x->right;@Agla preorder node process karo.#Infinite loop hoga.
return root@} return root;@Chain ka head return karo.#Caller ko tail milegi.""",
)
add(
    39,
    3,
    "Children Sum Property in Binary Tree",
    "!children-sum-parent",
    "M",
    "Check whether every non-leaf equals the sum of its immediate children. A missing child contributes zero.",
    "Sirf immediate children ka sum check karo.",
    "B",
    """if not root or not (root.left or root.right): return True@if (!root || (!root->left && !root->right)) return true;@Leaves aur empty automatically valid hain.#Nonzero leaf reject hogi.
a,b = root.left,root.right@Node *a=root->left,*b=root->right;@Dono children alag padho.#Single-child node handle nahi hoga.
s = (a.val if a else 0)+(b.val if b else 0)@int s=(a?a->val:0)+(b?b->val:0);@Missing value zero lo.#Null pointer crash hoga.
return root.val==s and self.solve(a) and self.solve(b)@return root->val==s && solve(a) && solve(b);@Local sum aur descendants dono valid chahiye.#Deep violation chhup jayegi.""",
    trees([10, 4, 6, 1, 3], B, A),
)
