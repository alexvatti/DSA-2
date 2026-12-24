# [98. Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/)

**Difficulty:** Medium

## Problem

Given the `root` of a binary tree, decide whether it is a valid binary search tree (BST):

- **Every** node in the left subtree is strictly smaller than the node.
- **Every** node in the right subtree is strictly greater than the node.
- Both subtrees are also BSTs.

## The trap

Checking only `left < node < right` is not enough.

```
      5
     / \
    4   6
       / \
      3   7
```

`3 < 6` looks fine locally, but `3` is in the right subtree of `5`, so it must be greater than `5`. The answer is `False`.

## Two key ideas

1. **Range (bounds):** each node must lie inside an open range `(low, high)` set by its ancestors.
2. **Inorder:** Left → Node → Right on a valid BST gives strictly increasing values.

## Node definition

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

## 1. Recursion with bounds (preorder)

- Going **left**, the current value becomes the new `high`.
- Going **right**, the current value becomes the new `low`.

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node, low, high):
            if not node:
                return True
            if not (low < node.val < high):
                return False
            return (valid(node.left, low, node.val) and
                    valid(node.right, node.val, high))

        return valid(root, float('-inf'), float('inf'))
```

## 2. Iterative with bounds (own stack)

This is the same logic. Each stack entry carries its node and range.

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        stack = [(root, float('-inf'), float('inf'))]

        while stack:
            node, low, high = stack.pop()
            if not node:
                continue
            if not (low < node.val < high):
                return False
            stack.append((node.right, node.val, high))
            stack.append((node.left, low, node.val))

        return True
```

## 3. Recursive inorder

Remember the previous value. Each new value must be greater than it.

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        prev = float('-inf')

        def inorder(node):
            nonlocal prev
            if not node:
                return True
            if not inorder(node.left):
                return False
            if node.val <= prev:
                return False
            prev = node.val
            return inorder(node.right)

        return inorder(root)
```

## 4. Iterative inorder

Push all the left nodes, pop one, check it, then move right.

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        stack = []
        prev = float('-inf')
        node = root

        while stack or node:
            while node:
                stack.append(node)
                node = node.left

            node = stack.pop()
            if node.val <= prev:
                return False
            prev = node.val
            node = node.right

        return True
```

### Dry run on the trap tree

| Step | Popped | prev before | Check | Stack after moving on |
|---|---|---|---|---|
| 1 | 4 | -inf | 4 > -inf ✅ | [5] |
| 2 | 5 | 4 | 5 > 4 ✅ | [] |
| 3 | 3 | 5 | 3 > 5 ❌ return `False` | [6] |

Before step 3, the loop pushes `6` and then `3`.

## Complexity

| Approach | Time | Space |
|---|---|---|
| All four | O(n) | O(h) |

`h` is the tree height: O(log n) for a balanced tree, O(n) for a skewed one.

## Common mistakes

- Comparing a node only with its direct children.
- Allowing duplicates. The comparisons must be strict.
- Using 32-bit integer limits as the bounds in Java or C++. Node values can equal those limits, so use `long` or `null`.

## Remember

- **Bounds:** "Am I inside the range my ancestors allow?"
- **Inorder:** "Am I bigger than the one before me?"
