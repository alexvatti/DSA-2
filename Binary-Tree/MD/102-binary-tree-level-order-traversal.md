# [102. Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/)

Return the node values **level by level**, left to right, with one list per level.

## Example

```
      3          level 0
     / \
    9   20       level 1
       /  \
      15   7     level 2
```

Input: `root = [3,9,20,null,null,15,7]`
Output: `[[3], [9,20], [15,7]]`

---

## Method 1: Recursion (DFS with a level number)

Pass the `level` down. Each node's value goes into `result[level]`.

```python3
class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        result = []

        def dfs(node, level):
            if not node:                  # base case
                return
            if level == len(result):      # first node on this level
                result.append([])
            result[level].append(node.val)
            dfs(node.left, level + 1)     # left first keeps the order
            dfs(node.right, level + 1)

        dfs(root, 0)
        return result
```

### Dry run

| Visit | Level | Result |
|-------|-------|--------|
| 3 | 0 | [[3]] |
| 9 | 1 | [[3], [9]] |
| 20 | 1 | [[3], [9, 20]] |
| 15 | 2 | [[3], [9, 20], [15]] |
| 7 | 2 | [[3], [9, 20], [15, 7]] |

---

## Method 2: BFS using `deque`

At the start of each `while` pass, the queue holds exactly one level. `len(queue)` tells how many nodes to remove.

```python3
from collections import deque

class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        if not root:
            return []

        result = []
        queue = deque([root])

        while queue:
            level = []
            for _ in range(len(queue)):   # size fixed before adding children
                node = queue.popleft()
                level.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            result.append(level)

        return result
```

### Dry run

| Pass | Queue at start | Level added | Queue at end |
|------|----------------|-------------|--------------|
| 1 | [3] | [3] | [9, 20] |
| 2 | [9, 20] | [9, 20] | [15, 7] |
| 3 | [15, 7] | [15, 7] | [] |

---

## Comparison

| | Recursion | BFS (`deque`) |
|---|-----------|---------------|
| Time | O(n) | O(n) |
| Extra space | O(h) | O(w) |
| Visit order | Depth first | Level by level |

`n` = number of nodes, `h` = tree height, `w` = maximum width. Space excludes the output.
