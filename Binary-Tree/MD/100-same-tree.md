# [100. Same Tree](https://leetcode.com/problems/same-tree/)

Two trees are the same if they have the **same structure** and the **same values**.

## The 3 checks (used in every method)

1. Both nodes are `None` → this pair matches.
2. Only one is `None` → not the same.
3. Values differ → not the same.

## Example

```
  p:  1          q:  1
     / \            / \
    2   3          2   3
```

Output: `True`

---

## Method 1: Recursion

```python3
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p and not q:
            return True
        if not p or not q:
            return False
        if p.val != q.val:
            return False

        return (self.isSameTree(p.left, q.left) and
                self.isSameTree(p.right, q.right))
```

---

## Method 2: While Loop with a Stack (DFS)

Store **pairs** of nodes and compare them one pair at a time.

```python3
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        stack = [(p, q)]

        while stack:
            a, b = stack.pop()

            if not a and not b:
                continue
            if not a or not b:
                return False
            if a.val != b.val:
                return False

            stack.append((a.right, b.right))
            stack.append((a.left, b.left))   # popped first

        return True
```

---

## Method 3: BFS with `deque`

Same logic, but `popleft()` compares the trees level by level.

```python3
from collections import deque

class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        queue = deque([(p, q)])

        while queue:
            a, b = queue.popleft()

            if not a and not b:
                continue
            if not a or not b:
                return False
            if a.val != b.val:
                return False

            queue.append((a.left, b.left))
            queue.append((a.right, b.right))

        return True
```

---

## Visit order on the example (by `p` values, ignoring `None` pairs)

| Method | Order | Data structure |
|--------|-------|----------------|
| Recursion | 1 → 2 → 3 | Call stack |
| Stack | 1 → 2 → 3 | `list` (LIFO) |
| BFS | 1 → 2 → 3 (level by level) | `deque` (FIFO) |

The orders match here because the tree is small. On deeper trees, DFS goes down a branch first, while BFS finishes a level first.

## Complexity

| Method | Time | Space |
|--------|------|-------|
| Recursion | O(n) | O(h) |
| Stack | O(n) | O(h) |
| BFS | O(n) | O(w) |

`n` = nodes compared, `h` = tree height, `w` = maximum width of the tree.
