bank = []


def drill(category, lang, bad, good, tip):
    bank.append(dict(category=category, language=lang, bad=bad, good=good, tip=tip))


drill(
    "Pointer access",
    "cpp",
    "int x = root.left->val;",
    "int x = root->left->val;",
    "Root pointer hai. Member ko arrow se access karo.",
)
drill(
    "Null guard",
    "cpp",
    "return root->val;",
    "if (!root) return 0;\nreturn root->val;",
    "Empty root ke liye pehle zero return karo.",
)
drill(
    "Level size",
    "cpp",
    "for (int i=0; i<q.size(); ++i) {",
    "int n=q.size();\nfor (int i=0; i<n; ++i) {",
    "Queue size ko n mein freeze karo.",
)
drill("Semicolon", "cpp", "q.push(root)", "q.push(root);", "Statement terminate karo.")
drill(
    "Equality",
    "cpp",
    "if (x = target) return true;",
    "if (x == target) return true;",
    "Assignment nahi comparison chahiye.",
)
drill(
    "Reference",
    "cpp",
    "void dfs(Node* x, int& maxi) {".replace("&", ""),
    "void dfs(Node* x, int& maxi) {",
    "Maxi ko reference se update karo.",
)
drill("Brackets", "cpp", "q.push(root;", "q.push(root);", "Call ka bracket close karo.")
drill(
    "STL type",
    "cpp",
    "vector<vector<int> levels;",
    "vector<vector<int>> levels;",
    "Har template ka angle bracket close karo.",
)
drill(
    "Return",
    "cpp",
    "int depth() { 0; }",
    "int depth() { return 0; }",
    "Caller ko zero do.",
)
drill(
    "Queue removal",
    "cpp",
    "auto node = q.front();",
    "auto node = q.front();\nq.pop();",
    "Front sirf padhta hai. Node consume bhi karo.",
)
drill("Colon", "py", "if not root", "if not root:", "Condition ke baad colon lagao.")
drill(
    "Helper call",
    "py",
    "return dfs(root)",
    "return self.dfs(root)",
    "Class helper ke liye instance use karo.",
)
drill(
    "FIFO", "py", "node = q.pop()", "node = q.popleft()", "BFS mein oldest item nikalo."
)
drill(
    "Mutable default",
    "py",
    "def walk(path=[]):",
    "def walk(path=None):",
    "Shared list ki jagah None use karo.",
)
drill(
    "Python guard",
    "py",
    "return root.val",
    "if not root: return 0\nreturn root.val",
    "Missing root ka zero pehle return karo.",
)
drill(
    "Indentation",
    "py",
    "if root:\nreturn root.val",
    "if root:\n    return root.val",
    "Block ko four spaces indent karo.",
)
drill(
    "Comparison",
    "py",
    "if x = target:",
    "if x == target:",
    "Compare karne ke liye double equals chahiye.",
)
drill(
    "Python return",
    "py",
    "def size(self):\n    1",
    "def size(self):\n    return 1",
    "Function se value return karo.",
)
