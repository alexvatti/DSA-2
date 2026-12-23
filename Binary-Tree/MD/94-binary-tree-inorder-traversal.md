# [94. Binary Tree Inorder Traversal](https://leetcode.com/problems/binary-tree-inorder-traversal/)

**Inorder order:** Left → Root → Right

## Example

```
    1
     \
      2
     /
    3
```

Input: `root = [1,null,2,3]`
Output: `[1,3,2]`

---

## Method 1: Recursion

Traverse the left subtree, visit the node, then traverse the right subtree.

```python3
class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        result = []

        def inorder(node):
            if not node:          # base case
                return
            inorder(node.left)    # Left
            result.append(node.val)  # Root
            inorder(node.right)   # Right

        inorder(root)
        return result
```

---

## Method 2: Iterative (Using a Stack)

The stack does the job of the recursion call stack.

1. Go as far left as possible, pushing each node.
2. Pop a node and add its value to the result.
3. Move to its right child and repeat.

```python3
class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        stack = []
        result = []
        current = root

        while current or stack:
            while current:               # go left
                stack.append(current)
                current = current.left
            current = stack.pop()        # visit
            result.append(current.val)
            current = current.right      # go right

        return result
```

### Dry run on the example

| Step | Action | Stack (bottom → top) | Result |
|------|--------|----------------------|--------|
| 1 | Push 1 (no left child) | [1] | [] |
| 2 | Pop 1, move right to 2 | [] | [1] |
| 3 | Push 2, push 3 | [2, 3] | [1] |
| 4 | Pop 3, no right child | [2] | [1, 3] |
| 5 | Pop 2, no right child | [] | [1, 3, 2] |

---

## Comparison

| | Recursion | Iterative |
|---|-----------|-----------|
| Time | O(n) | O(n) |
| Space | O(h) call stack | O(h) explicit stack |
| Code | Shorter | Longer |
| Deep trees | Can hit Python's recursion limit | No recursion limit issue |

`n` = number of nodes, `h` = tree height (worst case `h = n` for a skewed tree). Space excludes the output list.
