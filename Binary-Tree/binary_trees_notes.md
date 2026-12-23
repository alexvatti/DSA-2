# Binary Trees --- Core Concepts and Types

## 1. What is a Binary Tree?

A **binary tree** is a hierarchical data structure in which each node
can have **at most two children**:

-   **Left child**
-   **Right child**

A node usually stores: 1. A value 2. A reference to its left child 3. A
reference to its right child

``` text
        1
       / \
      2   3
     / \
    4   5
```

In this example: - `1` is the root. - `2` and `3` are children of `1`. -
`4` and `5` are children of `2`. - `3`, `4`, and `5` are leaf nodes.

## 2. Important Binary Tree Terms

Consider this tree:

``` text
             1
           /   \
          2     3
         / \     \
        4   5     6
           /
          7
```

### Node

A **node** is an individual element in a tree. It contains a value and
links to its children.

### Root

The **root** is the topmost node. It has no parent.

In the example, `1` is the root.

### Parent and Child

-   A **parent** is a node that has one or more children.
-   A **child** is a node directly below another node.

For example, `2` is the parent of `4` and `5`.

### Siblings

**Siblings** are nodes that have the same parent.

For example, `2` and `3` are siblings. Also, `4` and `5` are siblings.

### Leaf Node

A **leaf node** is a node with no children.

In the example, `4`, `7`, and `6` are leaf nodes.

### Internal Node

An **internal node** is a node with at least one child. The root is also
an internal node if it has a child.

In the example, `1`, `2`, and `5` are internal nodes.

### Edge

An **edge** is the connection between a parent and a child.

A tree with `n` nodes has exactly `n - 1` edges, provided it is a
non-empty tree.

## 3. Level, Depth, and Height

These terms are related, but they describe different things.

For the definitions below, use the common convention: - The root is at
**level 0**. - The root has **depth 0**. - Height is measured in
**edges**. - A leaf has height **0**. - An empty tree has height **-1**
under this edge-based convention.

### Level

The **level** of a node is its position in the tree, counted from the
root.

With root level `0`: - Root: level `0` - Root's children: level `1` -
Grandchildren: level `2`

### Depth

The **depth** of a node is the number of edges from the root to that
node.

For a node, its level and depth are equal when the root is counted as
level `0`.

Example: - Depth of node `1` = `0` - Depth of node `2` = `1` - Depth of
node `7` = `3`

### Height of a Node

The **height of a node** is the number of edges on the longest downward
path from that node to a leaf.

Example: - Height of node `7` = `0` - Height of node `5` = `1` - Height
of node `2` = `2` - Height of node `1` = `3`

### Height of a Tree

The **height of a tree** is the height of its root.

In the example tree, the longest root-to-leaf path is:

``` text
1 → 2 → 5 → 7
```

It contains 3 edges, so the tree height is `3`.

> **Important:** Some books and platforms count height in nodes rather
> than edges. Under that convention, a leaf has height `1`. Always check
> which convention a question uses.

### Quick Comparison

  Term               Meaning                             Measured from
  ------------------ ----------------------------------- -----------------------
  Level              Position of a node in the tree      Root, usually level 0
  Depth              Number of edges from root to node   Root
  Height of a node   Longest downward path to a leaf     That node
  Height of tree     Height of the root                  Root to deepest leaf

## 4. Number of Nodes

A **node count** is the total number of nodes present in a tree.

For the example tree:

``` text
             1
           /   \
          2     3
         / \     \
        4   5     6
           /
          7
```

The nodes are `1, 2, 3, 4, 5, 6, 7`.

Therefore: - Total nodes = `7` - Leaf nodes = `3` (`4`, `7`, `6`) -
Internal nodes = `4` (`1`, `2`, `3`, `5`) - Total edges = `6`

### Maximum Nodes at a Level

If the root is at level `0`, the maximum number of nodes at level `L`
is:

\[ 2\^L \]

Examples: - Level 0: at most 1 node - Level 1: at most 2 nodes - Level
2: at most 4 nodes - Level 3: at most 8 nodes

### Maximum Nodes in a Binary Tree of Height H

When height is measured in edges:

\[ 1 + 2 + 4 + `\cdots `{=tex}+ 2\^H = 2\^{H+1} - 1 \]

For height `3`, the maximum number of nodes is:

\[ 2\^{4} - 1 = 15 \]

## 5. Creating a Binary Tree from an Array or List

A common way to represent a binary tree in an array is **level-order
representation**.

The values are stored level by level, from left to right. Use `None` to
represent a missing child.

Example:

``` python
arr = [1, 2, 3, 4, 5, None, 6]
```

Represents:

``` text
        1
       / \
      2   3
     / \   \
    4   5   6
```

### Array Index Relationships

For a zero-based array (root at index `0`), the children of a node at
index `i` are:

-   Left child index: `2 * i + 1`
-   Right child index: `2 * i + 2`
-   Parent index: `(i - 1) // 2`, for `i > 0`

These index formulas are useful for a complete-array representation.
With `None` values, they still describe the positions in the array, but
a node whose parent is missing is not connected to the tree.

### Python: Build a Tree from a Level-Order List

The following function interprets the list as a level-order sequence. It
uses a queue to attach each node's left and right children.

``` python
from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build_tree(values):
    if not values or values[0] is None:
        return None

    root = TreeNode(values[0])
    queue = deque([root])
    i = 1

    while queue and i < len(values):
        current = queue.popleft()

        # Attach the left child
        if i < len(values) and values[i] is not None:
            current.left = TreeNode(values[i])
            queue.append(current.left)
        i += 1

        # Attach the right child
        if i < len(values) and values[i] is not None:
            current.right = TreeNode(values[i])
            queue.append(current.right)
        i += 1

    return root


arr = [1, 2, 3, 4, 5, None, 6]
root = build_tree(arr)
```

**How the queue works:**

1.  Create the root node and put it in the queue.
2.  Remove the next parent from the queue.
3.  Read the next value and attach it as the left child, unless it is
    `None`.
4.  Read the next value and attach it as the right child, unless it is
    `None`.
5.  Add each created child to the queue.
6.  Repeat until there are no parents left or all values have been
    processed.

The input must follow this level-order-with-placeholders convention.
This function is not intended for compact level-order lists that omit
placeholders for missing children.

### Print the Tree in Level Order

``` python
from collections import deque

def level_order(root):
    if root is None:
        return []

    result = []
    queue = deque([root])

    while queue:
        node = queue.popleft()
        result.append(node.val)

        if node.left:
            queue.append(node.left)

        if node.right:
            queue.append(node.right)

    return result


print(level_order(root))
# [1, 2, 3, 4, 5, 6]
```

The output omits missing (`None`) child positions.

## 6. Types of Binary Trees

### 6.1 Full Binary Tree (Strict or Proper Binary Tree)

A **full binary tree** is a binary tree in which every node has
either: - Exactly 2 children, or - No children (a leaf).

No node has exactly one child.

``` text
        1
       / \
      2   3
     / \
    4   5
```

This is full: every internal node has two children.

### 6.2 Complete Binary Tree

A **complete binary tree** has: - Every level completely filled, except
possibly the last level. - Nodes on the last level filled from **left to
right**, with no gaps.

``` text
        1
       / \
      2   3
     / \  /
    4  5 6
```

This is complete.

A complete binary tree is commonly stored efficiently in an array.

### 6.3 Perfect Binary Tree

A **perfect binary tree** has: - Every internal node with exactly 2
children. - All leaf nodes at the same level.

``` text
        1
       / \
      2   3
     / \ / \
    4  5 6  7
```

For a perfect binary tree of height `H` (height measured in edges):

\[ `\text{Total nodes}`{=tex} = 2\^{H+1} - 1 \]

### 6.4 Balanced Binary Tree

A **height-balanced binary tree** keeps the heights of the left and
right subtrees close to each other.

A common definition used by AVL trees requires, at every node:

\[ \|height(left) - height(right)\| `\leq 1`{=tex} \]

This helps keep operations efficient by preventing the tree from
becoming too tall.

Note: "Balanced" can have different formal definitions in different
contexts. The condition above is the AVL-style height-balance condition.

### 6.5 Degenerate Binary Tree

A **degenerate binary tree** is a tree in which each parent has only one
child, so the tree behaves like a linked list.

``` text
    1
     \
      2
       \
        3
         \
          4
```

It may lean left, right, or alternate between the two.

### 6.6 Skewed Binary Tree

A **skewed binary tree** is a special degenerate tree where every node
has only one child, consistently on the same side.

**Left-skewed:**

``` text
        1
       /
      2
     /
    3
   /
  4
```

**Right-skewed:**

``` text
    1
     \
      2
       \
        3
         \
          4
```

## 7. Compare the Main Binary Tree Types

  -----------------------------------------------------------------------
  Type                                Main condition
  ----------------------------------- -----------------------------------
  Full                                Every node has 0 or 2 children

  Complete                            Last level may be incomplete, but
                                      fills from left to right

  Perfect                             All internal nodes have 2 children
                                      and all leaves are at the same
                                      level

  Balanced                            Subtree heights stay within a
                                      defined limit

  Degenerate                          Every parent has only one child

  Skewed                              Degenerate tree leaning
                                      consistently left or right
  -----------------------------------------------------------------------

### Important Differences

-   **Full is not the same as complete.** A full tree can have gaps in
    its last level.
-   **Complete is not the same as perfect.** A complete tree may have an
    incomplete last level.
-   **Every perfect binary tree is both full and complete.**
-   **A balanced tree does not have to be full or complete.**

## 8. Useful Formulas

Assume a non-empty binary tree and height measured in edges.

  Property                                Formula / Maximum
  --------------------------------------- -------------------
  Maximum nodes at level `L`              `2^L`
  Maximum nodes at height `H`             `2^(H+1) - 1`
  Maximum leaf nodes at height `H`        `2^H`
  Edges in a tree with `N` nodes          `N - 1`
  Minimum nodes in a tree of height `H`   `H + 1`
  Nodes in a perfect tree of height `H`   `2^(H+1) - 1`

## 9. Quick Revision

1.  A binary tree node can have at most two children.
2.  The root is the topmost node and has no parent.
3.  A leaf node has no children.
4.  With root level `0`, a node's level equals its depth.
5.  Height is measured downward from a node to its deepest leaf.
6.  Tree height is the height of the root.
7.  A tree with `N` nodes has `N - 1` edges.
8.  Full: every node has 0 or 2 children.
9.  Complete: last level is filled from left to right.
10. Perfect: all levels are completely filled.
11. Balanced: subtree heights stay within a specified limit.
12. Degenerate: each parent has one child.
13. Skewed: a degenerate tree leaning consistently to one side.
14. A level-order array uses `None` placeholders to preserve missing
    child positions.
