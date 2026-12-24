# [700. Search in a Binary Search Tree](https://leetcode.com/problems/search-in-a-binary-search-tree/)

**Difficulty:** Easy

## Problem

Given the `root` of a BST and a value `val`, return the node whose value is `val` (with its subtree). If there is none, return `None`.

```
        4
       / \
      2   7
     / \
    1   3

search 2  ->  returns [2, 1, 3]
search 5  ->  returns None
```

## Key idea

At each node, compare once and drop one side:

- `val < node.val`: go **left**
- `val > node.val`: go **right**
- equal: found

## 1. Recursion

```python
class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        if not root or root.val == val:
            return root
        if val < root.val:
            return self.searchBST(root.left, val)
        return self.searchBST(root.right, val)
```

## 2. Iterative

No stack is needed, because we never go back up.

```python
class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        while root and root.val != val:
            root = root.left if val < root.val else root.right
        return root
```

## Dry run: search 3

| Node | Compare | Move |
|---|---|---|
| 4 | 3 < 4 | left |
| 2 | 3 > 2 | right |
| 3 | equal | return node 3 |

## Complexity

| Version | Time | Space |
|---|---|---|
| Recursion | O(h) | O(h) |
| Iterative | O(h) | O(1) |

`h` is the height: O(log n) if balanced, O(n) if skewed.
