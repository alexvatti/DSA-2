# [107. Binary Tree Level Order Traversal II](https://leetcode.com/problems/binary-tree-level-order-traversal-ii/)

Return the values level by level **from bottom to top**, left to right within each level.

This is **102 with the list of levels reversed**.

## Example

```
      3          level 0
     / \
    9   20       level 1
       /  \
      15   7     level 2
```

Input: `root = [3,9,20,null,null,15,7]`
Output: `[[15,7], [9,20], [3]]`

---

## Method 1: Recursion

Collect the levels top-down, then reverse once at the end.

```python3
class Solution:
    def levelOrderBottom(self, root: Optional[TreeNode]) -> List[List[int]]:
        result = []

        def dfs(node, level):
            if not node:                  # base case
                return
            if level == len(result):      # first node on this level
                result.append([])
            result[level].append(node.val)
            dfs(node.left, level + 1)
            dfs(node.right, level + 1)

        dfs(root, 0)
        return result[::-1]               # bottom level first
```

### Dry run

| Step | Result |
|------|--------|
| After DFS | [[3], [9, 20], [15, 7]] |
| After `[::-1]` | [[15, 7], [9, 20], [3]] |

---

## Method 2: BFS using `deque`

Use `appendleft()` on the result, so each new (deeper) level goes to the front. No reverse is needed.

```python3
from collections import deque

class Solution:
    def levelOrderBottom(self, root: Optional[TreeNode]) -> List[List[int]]:
        if not root:
            return []

        result = deque()
        queue = deque([root])

        while queue:
            level = []
            for _ in range(len(queue)):
                node = queue.popleft()
                level.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            result.appendleft(level)      # deeper levels go in front

        return list(result)
```

### Dry run

| Pass | Level | Result |
|------|-------|--------|
| 1 | [3] | [[3]] |
| 2 | [9, 20] | [[9, 20], [3]] |
| 3 | [15, 7] | [[15, 7], [9, 20], [3]] |

---

## Comparison

| | Recursion | BFS (`deque`) |
|---|-----------|---------------|
| Time | O(n) | O(n) |
| Extra space | O(h) | O(w) |
| Bottom-up trick | `result[::-1]` | `appendleft()` |

`n` = number of nodes, `h` = tree height, `w` = maximum width. Space excludes the output.

**Note:** `list.insert(0, level)` also works, but it shifts all the items each time. `deque.appendleft()` is O(1).
