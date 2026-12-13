from .common import Group, trees, A, B, C, D, N

group = Group(
    1,
    "Core DFS Traversals",
    "Root ko visit karne ka waqt hi preorder, inorder aur postorder ka farak hai.",
    [
        ("Recursive DFS", "Call stack se dono subtrees visit karo."),
        ("Iterative Stack DFS", "Function calls ko stack frames se replace karo."),
        ("Morris Traversal", "Predecessor se temporary link banao aur phir hatao."),
    ],
)
add = group.add
for i, name, order in [(1, "Preorder", "VLR"), (2, "Inorder", "LVR")]:
    actions = {
        "L": " visit(node.left)@visit(node->left);@Left subtree ko isi order mein process karo.#Left branch ke saare values chhoot jayenge.",
        "R": " visit(node.right)@visit(node->right);@Right subtree par bhi wahi DFS rule lagao.#Right-only tree mein sirf root milega.",
        "V": f' out.append(node.val)@out.push_back(node->val);@{name} mein root ki jagah {order.index("V")+1} hai, isliye ab value likho.#Single node tree ka answer bhi empty banega.',
    }
    add(
        i,
        1,
        f"Binary Tree {name} Traversal",
        f"binary-tree-{name.lower()}-traversal",
        "E",
        f"Return the node values in {name.lower()}: "
        + ("root, left, right." if i == 1 else "left, root, right.")
        + " An empty tree returns an empty list.",
        (
            "Children se pehle root likho."
            if i == 1
            else "Left aur right ke beech root likho."
        ),
        "V",
        """out = []@vector<int> out;@Visit order ko ek list mein rakho.#Branches ka result combine nahi hoga.
def visit(node):@function<void(Node*)> visit = [&](Node* node) {@Har subtree par same traversal apply karna hai.#Sirf root ki value milegi.
 if not node: return@if (!node) return;@Leaf ke baad null branch par ruk jao.#Null se value padhoge toh crash hoga.
"""
        + "\n".join(actions[x] for x in order)
        + """
visit(root)@}; visit(root);@Original root se traversal chalao.#Helper define hoga par chalega nahi.
return out@return out;@Ab poora order driver ko do.#Computed values caller ko nahi milengi.""",
        trees([1, N, 2, 3], A, B),
    )
add(
    3,
    2,
    "Binary Tree Postorder Traversal",
    "binary-tree-postorder-traversal",
    "E",
    "Return left, right, root order using a stack.",
    "Root-right-left ko ulta karo, recursion nahi chahiye.",
    "V",
    """out, stack = [], [root]@vector<int> out; vector<Node*> stack{root};@Root se pending work shuru karo.#Traversal bina kisi frame ke khatam hoga.
while stack:@while (!stack.empty()) {@Har pending node ko process karo.#Deep levels chhoot jayenge.
 node = stack.pop()@Node* node = stack.back(); stack.pop_back();@LIFO se latest child nikalo.#Same node repeat hoga.
 if not node: continue@if (!node) continue;@Missing children ka output nahi hota.#Null dereference hoga.
 out.append(node.val)@out.push_back(node->val);@Pehle reverse order mein root rakho.#Parent final list se gayab hoga.
 stack.extend([node.left, node.right])@stack.push_back(node->left); stack.push_back(node->right);@Left pehle push kiya taaki right pehle nikle.#Reverse ke baad branches swap hongi.
return out[::-1]@} return vector<int>(out.rbegin(), out.rend());@Reverse karne se root last aayega.#Preorder jaisa galat result milega.""",
)
add(
    4,
    2,
    "Preorder, Inorder, Postorder in One Traversal",
    "!tree-traversals",
    "M",
    "Return three lists in preorder, inorder and postorder using one traversal.",
    "Ek frame ko teen visit states mein resume karo.",
    "W",
    """out = [[], [], []]@vector<vector<int>> out(3);@Teeno orders alag rakho.#Values mix ho jayengi.
stack = [(root, 0)]@vector<pair<Node*,int>> st{{root,0}};@Pehli entry state zero hai.#Root preorder mein nahi aayega.
while stack:@while (!st.empty()) {@Pending returns ko simulate karo.#Inorder aur postorder incomplete rahenge.
 node, k = stack.pop()@auto [node,k] = st.back(); st.pop_back();@Frame se node aur phase dono nikalo.#Phase lost hua toh duplicate visits honge.
 if not node: continue@if (!node) continue;@Empty branch skip karo.#Null ka val accessible nahi hai.
 out[k].append(node.val)@out[k].push_back(node->val);@Phase decide karta hai kaunsi list mein likhna hai.#Teeno lists ka order ek ho jayega.
 if k < 2:@if (k < 2) {@Postorder ke baad frame complete hai.#State 3 index invalid hai.
  stack.append((node,k+1))@st.emplace_back(node,k+1);@Child se laut kar agla phase karo.#Parent dobara process nahi hoga.
  stack.append((node.left if k==0 else node.right,0))@st.emplace_back(k==0 ? node->left : node->right,0);@Pehli baar left aur doosri baar right kholo.#Ek subtree do baar aayega.
return out@}} return out;@Saare orders ek saath do.#Caller ko teen results nahi milenge.""",
)
for i, name in [(5, "Inorder"), (6, "Preorder")]:
    put = (
        "   out.append(root.val)@out.push_back(root->val);@"
        + name
        + " ke liye isi encounter par parent ko record karo.#Left child wale parents miss honge.\n"
    )
    add(
        i,
        3,
        "Morris " + name + " Traversal",
        "binary-tree-" + name.lower() + "-traversal",
        "M",
        f"Return {name.lower()} values with O(1) auxiliary space. Restore every modified link.",
        ("Thread hatate" if i == 5 else "Thread banate") + " waqt root likho.",
        "V",
        """out = []@vector<int> out;@Sirf output list allocate karo.#Traversal values store nahi hongi.
while root:@while (root) {@Current pointer se traversal chalao.#Last right chain skip hogi.
 if not root.left:@if (!root->left) {@Left nahi toh predecessor ki zarurat nahi.#Null predecessor pe crash hoga.
  out.append(root.val)@out.push_back(root->val);@Left-free node abhi visit karo.#Leaves miss hongi.
  root = root.right@root = root->right;@Right link ya thread follow karo.#Loop atak jayega.
 else:@} else {@Left branch hai toh return path banana padega.#Parent tak laut nahi paoge.
  p = root.left@Node* p = root->left;@Predecessor left subtree mein hai.#Galat branch mein thread banega.
  while p.right and p.right != root:@while (p->right && p->right != root) {@Thread milte hi search roko.#Cycle mein ghoomoge.
   p = p.right@p = p->right;@Rightmost descendant tak jao.#Real child overwrite hoga.
  if not p.right:@} if (!p->right) {@Pehli entry aur return ko distinguish karo.#Same subtree repeat hoga.
"""
        + (put if i == 6 else "")
        + """   p.right = root@p->right = root;@Temporary return link banao.#Stack ke bina parent kho jayega.
   root = root.left@root = root->left;@Ab left subtree kholo.#Left values nahi milengi.
  else:@} else {@Thread milna matlab left complete hai.#Thread kabhi remove nahi hoga.
"""
        + (put if i == 5 else "")
        + """   p.right = None@p->right = nullptr;@Original tree restore karo.#Input mein cycle bachegi.
   root = root.right@root = root->right;@Right subtree par badho.#Parent par loop rahega.
return out@}}} return out;@Visit list wapas do.#Order caller tak nahi pahunchega.""",
    )
