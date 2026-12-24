# [129. Sum Root to Leaf Numbers](https://leetcode.com/problems/sum-root-to-leaf-numbers/)

**Difficulty:** Medium

## Problem

Each node holds a digit from 0 to 9. Every root-to-leaf path forms a number. Return the sum of all those numbers.

```
        4
      /   \
     9     0
    / \
   5   1

Paths: 495 + 491 + 40 = 1026
```

## Key idea

Carry the number **down** the tree. At each node:

`current = current * 10 + node.val`

At a **leaf** (no left and no right child), add `current` to the total.

## Node definition

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

## 1. Recursion

Each call returns the sum of all numbers in its subtree.

```python
class Solution:
    def sumNumbers(self, root: Optional[TreeNode]) -> int:
        def dfs(node, current):
            if not node:
                return 0
            current = current * 10 + node.val
            if not node.left and not node.right:
                return current
            return dfs(node.left, current) + dfs(node.right, current)

        return dfs(root, 0)
```

## 2. Iterative (own stack)

Each stack entry carries the node and the number formed **before** it.

```python
class Solution:
    def sumNumbers(self, root: Optional[TreeNode]) -> int:
        total = 0
        stack = [(root, 0)]

        while stack:
            node, current = stack.pop()
            if not node:
                continue
            current = current * 10 + node.val
            if not node.left and not node.right:
                total += current
                continue
            stack.append((node.right, current))
            stack.append((node.left, current))

        return total
```

## Dry run (iterative)

Missing children are left out of the stack column.

| Step | Popped | current | Leaf? | total | Stack (top on right) |
|---|---|---|---|---|---|
| 1 | 4 | 4 | No | 0 | 0, 9 |
| 2 | 9 | 49 | No | 0 | 0, 1, 5 |
| 3 | 5 | 495 | Yes | 495 | 0, 1 |
| 4 | 1 | 491 | Yes | 986 | 0 |
| 5 | 0 | 40 | Yes | 1026 | empty |

## Complexity

| Version | Time | Space |
|---|---|---|
| Recursion | O(n) | O(h) call stack |
| Iterative | O(n) | O(h) own stack |

`h` is the height of the tree.

## Common mistakes

- Adding `current` at a `None` child. A leaf would be counted twice, and a one-child node would add a path that does not end at a leaf.
- Using one shared `current` variable without undoing it on the way back. Passing it as a parameter avoids this.
