# Binary Tree

Open `index.html`. Everything links from there. Same layout as the Heap series.

```
Binary-Tree/
├── index.html           main page: "When do we reach for a binary tree?", Problems tab, Concepts tab
├── assets/              shared files (you rarely touch these)
│   ├── data.js            list of problems + concepts  ← the ONE file you edit to register a problem
│   ├── shared.js          engine, tree parser, Tracer (records the recursion), tree/stack renderer
│   ├── concepts.js        visualizers for the concept pages
│   └── styles.css, main.js, pager.js
├── Tree-Basics/         01-tree-words, 02-tree-in-code
├── DFS/                 01-recursion-pattern, 02-pre-in-post-order
├── BFS/                 01-level-order
├── BST/                 01-bst-basics
└── leetcode-Problems/   one .html + one .js per problem
```

## Every problem = 1 HTML + 1 JS (separate)

| file | what it holds | you edit it to |
|---|---|---|
| `<problem>.html` | the **text**: LeetCode link, steps, Python solution, "why", examples, input boxes | change wording, code, examples |
| `<problem>.js` | the **logic**: a `buildXxx(root)` function that records the recursion with `Tracer`, then `registerTree("key", buildXxx)` | change what the visualizer shows |

| # | Problem | HTML | JS |
|---|---|---|---|
| 94 | Binary Tree Inorder Traversal | `094-inorder-traversal.html` | `094-inorder-traversal.js` |
| 95 | Unique Binary Search Trees II | `095-unique-bsts-ii.html` | `095-unique-bsts-ii.js` |
| 96 | Unique Binary Search Trees | `096-unique-bsts.html` | `096-unique-bsts.js` |
| 98 | Validate Binary Search Tree | `098-validate-bst.html` | `098-validate-bst.js` |
| 99 | Recover Binary Search Tree | `099-recover-bst.html` | `099-recover-bst.js` |
| 100 | Same Tree | `100-same-tree.html` | `100-same-tree.js` |
| 101 | Symmetric Tree | `101-symmetric-tree.html` | `101-symmetric-tree.js` |
| 102 | Binary Tree Level Order Traversal | `102-level-order.html` | `102-level-order.js` |
| 103 | Binary Tree Zigzag Level Order Traversal | `103-zigzag-level-order.html` | `103-zigzag-level-order.js` |
| 104 | Maximum Depth of Binary Tree | `104-maximum-depth.html` | `104-maximum-depth.js` |
| 105 | Construct Binary Tree from Preorder and Inorder Traversal | `105-build-tree-pre-in.html` | `105-build-tree-pre-in.js` |
| 106 | Construct Binary Tree from Inorder and Postorder Traversal | `106-build-tree-in-post.html` | `106-build-tree-in-post.js` |
| 107 | Binary Tree Level Order Traversal II | `107-level-order-ii.html` | `107-level-order-ii.js` |
| 108 | Convert Sorted Array to Binary Search Tree | `108-sorted-array-to-bst.html` | `108-sorted-array-to-bst.js` |
| 109 | Convert Sorted List to Binary Search Tree | `109-sorted-list-to-bst.html` | `109-sorted-list-to-bst.js` |
| 110 | Balanced Binary Tree | `110-balanced-binary-tree.html` | `110-balanced-binary-tree.js` |
| 111 | Minimum Depth of Binary Tree | `111-minimum-depth.html` | `111-minimum-depth.js` |
| 112 | Path Sum | `112-path-sum.html` | `112-path-sum.js` |
| 113 | Path Sum II | `113-path-sum-ii.html` | `113-path-sum-ii.js` |
| 114 | Flatten Binary Tree to Linked List | `114-flatten-to-linked-list.html` | `114-flatten-to-linked-list.js` |
| 116 | Populating Next Right Pointers in Each Node | `116-next-right-pointers.html` | `116-next-right-pointers.js` |
| 117 | Populating Next Right Pointers in Each Node II | `117-next-right-pointers-ii.html` | `117-next-right-pointers-ii.js` |
| 129 | Sum Root to Leaf Numbers | `129-sum-root-to-leaf.html` | `129-sum-root-to-leaf.js` |
| 144 | Binary Tree Preorder Traversal | `144-preorder-traversal.html` | `144-preorder-traversal.js` |
| 145 | Binary Tree Postorder Traversal | `145-postorder-traversal.html` | `145-postorder-traversal.js` |
| 226 | Invert Binary Tree | `226-invert-binary-tree.html` | `226-invert-binary-tree.js` |
| 257 | Binary Tree Paths | `257-binary-tree-paths.html` | `257-binary-tree-paths.js` |

## Writing a builder (the `.js` of a problem)

```js
function buildMaxDepth(root) {
  const T = Tracer(() => [root]);                       // the tree(s) to draw
  function depth(n, par, side) {
    T.enter(`maxDepth(${n ? n.val : "None"})`, n, par, side);   // push a call, show it on the stack
    if (!n) { T.exit("return 0", n); return 0; }
    const l = depth(n.left, n, "L"), r = depth(n.right, n, "R");
    T.ann[n.id] = 1 + Math.max(l, r);                    // small text under the node
    T.exit("return 1 + max(...)", n);                    // pop the call, node turns green
    return 1 + Math.max(l, r);
  }
  depth(root, null, "");
  return T.frames;
}
registerTree("md", buildMaxDepth);     // key must match the ids in the .html (md-input, md-tree, md-stack, md-log, md-res)
```

Other helpers: `T.P(message, {cur, hl, nul})` (a plain step), `T.res.push(x)` (result chip), `T.done` (green set), `T.labels = ["p","q"]` for two trees, `T.sv` / `T.stackRow` to show a queue instead of a stack.

## Add a new problem, 4 steps

1. Copy a problem `.html` and `.js` pair in `leetcode-Problems/` and rename **both** to the same base name.
2. In the `.html`: change the title, LeetCode link, steps, code, why block and examples. Keep the ids consistent with one 2-letter key.
3. In the `.js`: write `buildXxx` and call `registerTree("key", buildXxx)`.
4. Add one line to `PROBLEMS` in `assets/data.js`.
