# [230. Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/)

**Difficulty:** Medium

## Problem

Given the `root` of a BST and an integer `k`, return the k-th smallest value (counting from 1).

```
        5
       / \
      3   6
     / \
    2   4
   /
  1

k = 3  ->  3
```

## Key idea

Inorder traversal (Left, Node, Right) visits a BST in **sorted order**. The k-th node visited is the answer, so stop there.

## 1. Recursion

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        answer = None

        def inorder(node):
            nonlocal k, answer
            if not node or answer is not None:
                return
            inorder(node.left)
            if answer is not None:
                return
            k -= 1
            if k == 0:
                answer = node.val
                return
            inorder(node.right)

        inorder(root)
        return answer
```

## 2. Iterative (own stack)

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        stack = []
        node = root

        while stack or node:
            while node:
                stack.append(node)
                node = node.left

            node = stack.pop()
            k -= 1
            if k == 0:
                return node.val
            node = node.right
```

## Dry run (iterative, k = 3)

| Popped | k after | Stack after the pop (top on right) |
|---|---|---|
| 1 | 2 | 5, 3, 2 |
| 2 | 1 | 5, 3 |
| 3 | 0, return `3` | 5 |

## Complexity

| Version | Time | Space |
|---|---|---|
| Recursion | O(h + k) | O(h) |
| Iterative | O(h + k) | O(h) |

`h` is the height of the tree.

## Follow-up: frequent queries

Store in each node the **size of its subtree**. Let `left` be the size of the left subtree:

- `k <= left`: go left
- `k == left + 1`: this node is the answer
- otherwise: go right with `k - left - 1`

Each query then takes O(h). Insert and delete must keep the sizes updated.

## Common mistakes

- Collecting all values into a list first. It works, but visits the whole tree.
- Counting `k` from 0 instead of 1.
