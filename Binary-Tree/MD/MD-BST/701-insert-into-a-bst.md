# [701. Insert into a Binary Search Tree](https://leetcode.com/problems/insert-into-a-binary-search-tree/)

**Difficulty:** Medium

## Problem

Given the `root` of a BST and a value `val` that is not already in the tree, insert it and return the root.

```
insert 5

        4                4
       / \              / \
      2   7     ->     2   7
     / \              / \  /
    1   3            1   3 5
```

## Key idea

Follow the search path. When you reach an empty spot, put the new node there. No existing node has to move.

## 1. Recursion

Each call returns the root of its subtree, so the parent reattaches it.

```python
class Solution:
    def insertIntoBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        if not root:
            return TreeNode(val)
        if val < root.val:
            root.left = self.insertIntoBST(root.left, val)
        else:
            root.right = self.insertIntoBST(root.right, val)
        return root
```

## 2. Iterative

Stop at the **parent** of the empty spot and attach the node there.

```python
class Solution:
    def insertIntoBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        if not root:
            return TreeNode(val)

        cur = root
        while True:
            if val < cur.val:
                if not cur.left:
                    cur.left = TreeNode(val)
                    return root
                cur = cur.left
            else:
                if not cur.right:
                    cur.right = TreeNode(val)
                    return root
                cur = cur.right
```

## Dry run: insert 5

| Node | Compare | Action |
|---|---|---|
| 4 | 5 > 4 | go right |
| 7 | 5 < 7 | left is empty, attach 5 |

## Complexity

| Version | Time | Space |
|---|---|---|
| Recursion | O(h) | O(h) |
| Iterative | O(h) | O(1) |

`h` is the height of the tree.

## Common mistakes

- Writing `self.insertIntoBST(root.left, val)` without assigning it back. The new node gets lost.
- Forgetting the empty tree case.
