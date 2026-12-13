from .common import Group, trees, A, B, C, D, N

group = Group(
    9,
    "BST Core Operations",
    "Left chhota aur right bada hai, toh comparison se search space ghatao.",
    [
        ("Search, Insert & Delete", "Ek comparison mein ek branch hatao."),
        ("Range Validation", "Ancestors ke strict bounds follow karo."),
        ("Inorder Property", "Sorted sequence mein rank ya next candidate rakho."),
    ],
)
add = group.add
cases = [[A, 2], [A, 8], [[], 3], [[1], 1], [[1], 0]]
add(
    54,
    1,
    "Search in a Binary Search Tree",
    "search-in-a-binary-search-tree",
    "E",
    "Return the subtree rooted at key, or an empty tree if absent.",
    "Match par subtree seedha return karo.",
    "T",
    """while root and root.val!=key:@while (root && root->val!=key) {@Match ya null tak search karo.#Match ke aage nikal jaoge.
 root = root.left if key<root.val else root.right@root=key<root->val?root->left:root->right;@Comparison se correct half chuno.#Wrong side par key nahi milegi.
return root@} return root;@Matched pointer ya null do.#Sirf value se subtree lost hoga.""",
    cases,
    "Troot Ikey",
)
branch = """if key<root.val:@if (key<root->val) {@Smaller key left mein hai.#BST order tootega.
 root.left = self.solve(root.left,key)@root->left=solve(root->left,key);@Updated left link save karo.#Child root change lost hoga.
elif key>root.val:@} else if (key>root->val) {@Larger key right mein hai.#Equal key duplicate hogi.
 root.right = self.solve(root.right,key)@root->right=solve(root->right,key);@Right result reattach karo.#Right update lost hoga.
"""
add(
    55,
    1,
    "Insert into a Binary Search Tree",
    "insert-into-a-binary-search-tree",
    "M",
    "Insert key as a new leaf and return the BST root. Ignore an existing key.",
    "First empty slot par naya node banao.",
    "T",
    """if not root: return TreeNode(key)@if (!root) return new Node(key);@Yahi correct insertion slot hai.#Empty tree empty hi rahega.
"""
    + branch
    + """return root@} return root;@Ancestor ko original root do.#Existing branches lost hongi.""",
    cases,
    "Troot Ikey",
)
add(
    56,
    1,
    "Delete Node in a BST",
    "delete-node-in-a-bst",
    "M",
    "Delete key if present. Replace a two-child node with its inorder successor. Return the new root.",
    "Two-child case mein successor ko move karo.",
    "T",
    """if not root: return None@if (!root) return nullptr;@Absent key pe stop karo.#Null access hoga.
"""
    + branch
    + """else:@} else {@Matching node mil gaya.#Delete kabhi nahi hoga.
 if not root.left: return root.right@if (!root->left) return root->right;@Left absent toh right promote karo.#Right child orphan hoga.
 if not root.right: return root.left@if (!root->right) return root->left;@Only left ko upar lao.#Left branch drop hogi.
 p = root.right@Node* p=root->right;@Successor right mein hai.#Smaller value wrong side rahegi.
 while p.left: p=p.left@while (p->left) p=p->left;@Right ka minimum chahiye.#Replacement range violate karega.
 root.val = p.val@root->val=p->val;@Deleted value replace karo.#Key abhi bhi present hogi.
 root.right = self.solve(root.right,p.val)@root->right=solve(root->right,p->val);@Original successor bhi delete karo.#Duplicate bachega.
return root@} return root;@Final subtree reattach karo.#Deletion parent se linked nahi hogi.""",
    cases,
    "Troot Ikey",
)
add(
    57,
    1,
    "Ceil and Floor in a BST",
    "!floor-in-bst",
    "M",
    "Return [ceil, floor] for key: the least value ≥ key and greatest value ≤ key. Use -1 for absent candidates.",
    "Search ke dauraan dono nearest bounds save karo.",
    "V",
    """hi = lo = -1@int hi=-1,lo=-1;@Missing candidates ke sentinels rakho.#Absent side ka result undefined hoga.
while root:@while (root) {@Tighter candidate tak descend karo.#Root par hi ruk jaoge.
 if root.val==key: return [key,key]@if (root->val==key) return {key,key};@Exact match dono bounds hai.#Equal key miss hogi.
 if key<root.val:@if (key<root->val) {@Current upper candidate hai.#Ceil aur floor reverse honge.
  hi,root = root.val,root.left@hi=root->val; root=root->left;@Ceil save karke smaller dhoondo.#Latest valid ceil lost hoga.
 else:@} else {@Current lower candidate hai.#Lower half ignore hoga.
  lo,root = root.val,root.right@lo=root->val; root=root->right;@Floor save karke larger dhoondo.#Latest valid floor lost hoga.
return [hi,lo]@}} return {hi,lo};@Requested order ceil phir floor hai.#Slots swap honge.""",
    [[[8, 4, 12, 2, 6], 5]] + cases,
    "Troot Ikey",
)
add(
    58,
    2,
    "Validate Binary Search Tree",
    "validate-binary-search-tree",
    "M",
    "Require all left descendants to be strictly smaller and all right descendants strictly larger at every node.",
    "Parent hi nahi, full ancestor range check karo.",
    "B",
    """def ok(x,lo,hi):@function<bool(Node*,long long,long long)> ok = [&](Node* x,long long lo,long long hi) {@Strict open interval carry karo.#Ancestor constraint miss hogi.
 if not x: return True@if (!x) return true;@Empty subtree valid hai.#Leaf reject hoga.
 if not lo<x.val<hi: return False@if (x->val<=lo || x->val>=hi) return false;@Dono limits aur duplicates check karo.#Equal value allow ho jayegi.
 return ok(x.left,lo,x.val) and ok(x.right,x.val,hi)@return ok(x->left,lo,x->val) && ok(x->right,x->val,hi);@Left upper aur right lower tighten karo.#Deep violation accept hogi.
return ok(root,-inf,inf)@}; return ok(root,LLONG_MIN,LLONG_MAX);@Initial limits int se bahar rakho.#INT_MIN root reject hoga.""",
    trees([5, 1, 7, N, N, 4, 8], A, [1, 1]),
)
add(
    59,
    2,
    "Lowest Common Ancestor of a BST",
    "lowest-common-ancestor-of-a-binary-search-tree",
    "M",
    "Return the LCA value of existing keys p and q, or -1 for an empty tree.",
    "Split point tak sirf ek branch follow karo.",
    "I",
    """while root:@while (root) {@First split tak chalo.#Deep LCA miss hoga.
 if root.val>max(p,q): root=root.left@if (root->val>max(p,q)) root=root->left;@Dono smaller toh left descend karo.#Upper ancestor prematurely return hoga.
 elif root.val<min(p,q): root=root.right@else if (root->val<min(p,q)) root=root->right;@Dono larger toh right jao.#Right LCA miss hoga.
 else: return root.val@else return root->val;@Split ya equality par current LCA hai.#Ancestor target skip hoga.
return -1@} return -1;@Empty fallback do.#Empty input undefined hoga.""",
    [[A, 1, 3], [A, 5, 7], [A, 2, 7], [[], 1, 2], [[1], 1, 1]],
    "Troot Ip Iq",
)
add(
    60,
    3,
    "Kth Smallest Element in a BST",
    "kth-smallest-element-in-a-bst",
    "M",
    "Return the 1-indexed kth smallest value, or -1 if k exceeds the size.",
    "Inorder visit par k ghatao.",
    "I",
    """stack = []@vector<Node*> stack;@Pending ancestors rakho.#Left descent ke baad parent lost hoga.
while root or stack:@while (root || !stack.empty()) {@Pending nodes tak chalo.#Null left pe traversal rukega.
 while root:@while (root) {@Smallest remaining pe descend karo.#Rank order galat hoga.
  stack.append(root)@stack.push_back(root);@Parent baad mein process karna hai.#Next larger miss hoga.
  root = root.left@root=root->left;@Smaller side first hai.#Root minimum maan loge.
 root = stack.pop()@} root=stack.back(); stack.pop_back();@Agla sorted node nikalo.#Duplicate visit hoga.
 k -= 1@--k;@Ek rank consume karo.#Target rank kabhi zero nahi hogi.
 if k==0: return root.val@if (k==0) return root->val;@Kth visit par answer do.#Baad ka larger node milega.
 root = root.right@root=root->right;@Next larger subtree kholo.#Right values miss hongi.
return -1@} return -1;@Invalid rank sentinel do.#Out of range crash hoga.""",
    cases,
    "Troot Ik",
)
add(
    61,
    3,
    "Inorder Successor in BST",
    "!inorder-successor-in-bst",
    "M",
    "Return the smallest value strictly greater than key, or -1 if none exists.",
    "Strict upper candidate hi save karo.",
    "I",
    """ans = -1@int ans=-1;@Maximum key ka successor nahi hai.#Missing case random value dega.
while root:@while (root) {@Better candidate search karo.#Nearest greater skip hoga.
 if root.val>key:@if (root->val>key) {@Equality valid successor nahi hai.#Key khud return hogi.
  ans,root = root.val,root.left@ans=root->val; root=root->left;@Candidate bachao phir tighter dhoondo.#Last greater lost hoga.
 else: root=root.right@} else root=root->right;@Greater value right mein hi hai.#Smaller branch waste hogi.
return ans@} return ans;@Closest greater do.#Null pointer milega.""",
    cases,
    "Troot Ikey",
)
