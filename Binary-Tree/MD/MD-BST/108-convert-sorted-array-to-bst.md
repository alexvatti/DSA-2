# [108. Convert Sorted Array to Binary Search Tree](https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/)

**Difficulty:** Easy

## Problem

Given an array `nums` sorted in strictly increasing order, build a **height-balanced** BST: at every node, the two subtree heights differ by at most 1.

## Key idea

Pick the **middle** element as the root.

- Elements on the left are smaller, so they form the left subtree.
- Elements on the right are larger, so they form the right subtree.
- Both halves are almost the same size, so the tree stays balanced.

```
nums = [-10, -3, 0, 5, 9]

           0
         /   \
      -10     5
         \     \
         -3     9
```

Other balanced trees are also accepted.

## Node definition

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

## 1. Recursion

`build(lo, hi)` returns the root of the tree made from `nums[lo..hi]`.

```python
class Solution:
    def sortedArrayToBST(self, nums: List[int]) -> Optional[TreeNode]:
        def build(lo, hi):
            if lo > hi:
                return None
            mid = (lo + hi) // 2
            root = TreeNode(nums[mid])
            root.left = build(lo, mid - 1)
            root.right = build(mid + 1, hi)
            return root

        return build(0, len(nums) - 1)
```

## 2. Iterative (own stack)

Each stack entry means: "build `nums[lo..hi]` and attach it to this side of this parent". A dummy node holds the real root.

```python
class Solution:
    def sortedArrayToBST(self, nums: List[int]) -> Optional[TreeNode]:
        dummy = TreeNode()
        stack = [(0, len(nums) - 1, dummy, "left")]

        while stack:
            lo, hi, parent, side = stack.pop()
            if lo > hi:
                continue
            mid = (lo + hi) // 2
            node = TreeNode(nums[mid])
            setattr(parent, side, node)
            stack.append((mid + 1, hi, node, "right"))
            stack.append((lo, mid - 1, node, "left"))

        return dummy.left
```

## Dry run (nodes created)

| Order | Range | mid | Value | Attached as |
|---|---|---|---|---|
| 1 | 0..4 | 2 | 0 | root |
| 2 | 0..1 | 0 | -10 | left of 0 |
| 3 | 1..1 | 1 | -3 | right of -10 |
| 4 | 3..4 | 3 | 5 | right of 0 |
| 5 | 4..4 | 4 | 9 | right of 5 |

Both versions create the nodes in this order.

## Complexity

| Version | Time | Extra space (excluding the tree) |
|---|---|---|
| Recursion | O(n) | O(log n) call stack |
| Iterative | O(n) | O(log n) own stack |

## Common mistakes

- Slicing the array (`nums[:mid]`) in each call. It copies elements and makes the time O(n log n), so pass indexes.
- Using `lo >= hi` as the stop condition. It skips single elements.
