# [104. Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/)

Maximum depth is the number of **nodes** on the longest path from the root down to a leaf.

## Example

```
      3          depth 1
     / \
    9   20       depth 2
       /  \
      15   7     depth 3
```

Input: `root = [3,9,20,null,null,15,7]`
Output: `3`

---

## Method 1: Recursion

Depth of a node = `1 + the deeper of its two subtrees`.

```python3
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:                  # base case
            return 0

        left = self.maxDepth(root.left)
        right = self.maxDepth(root.right)

        return 1 + max(left, right)
```

### Dry run (values return bottom-up)

| Node | left | right | Returns |
|------|------|-------|---------|
| 9 | 0 | 0 | 1 |
| 15 | 0 | 0 | 1 |
| 7 | 0 | 0 | 1 |
| 20 | 1 | 1 | 2 |
| 3 | 1 | 2 | **3** |

---

## Method 2: BFS using `deque`

Process one level per pass of the `while` loop and count the passes.

```python3
from collections import deque

class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0

        queue = deque([root])
        depth = 0

        while queue:
            for _ in range(len(queue)):   # one full level
                node = queue.popleft()
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            depth += 1

        return depth
```

### Dry run

| Pass | Queue at start | Queue at end | depth |
|------|----------------|--------------|-------|
| 1 | [3] | [9, 20] | 1 |
| 2 | [9, 20] | [15, 7] | 2 |
| 3 | [15, 7] | [] | 3 |

---

## Comparison

| | Recursion | BFS (`deque`) |
|---|-----------|---------------|
| Time | O(n) | O(n) |
| Space | O(h) | O(w) |
| Deep trees | Can hit Python's recursion limit | No recursion limit issue |

`n` = number of nodes, `h` = tree height, `w` = maximum width.

**Link to 102:** the BFS loop is the same as Level Order Traversal. Here you count the levels instead of saving the values.
