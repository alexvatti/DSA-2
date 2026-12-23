# Recursively Build a Binary Tree from a List

## 1. Problem Understanding

Given a list of values, construct a binary tree recursively.

Example:

```python
arr = [1, 2, 3, 4, 5, 6, 7]
```

Expected Binary Tree:

```text
          1
        /   \
       2     3
      / \   / \
     4   5 6   7
```

We will use the **array index approach** to identify the left and right children.

## 2. Binary Tree Node Class

First, create a TreeNode class.

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None
```

Each node contains:
- `val` – Node value.
- `left` – Reference to the left child.
- `right` – Reference to the right child.

## 3. Array Index Relationship

For a binary tree stored in an array using level-order indexing:

For any node at index `i`:

| Node | Index |
|---|---|
| Parent | `i` |
| Left child | `2 * i + 1` |
| Right child | `2 * i + 2` |

Example:

```python
arr = [1, 2, 3, 4, 5, 6, 7]
```

| Index | Value | Left Index | Right Index |
|---|---:|---:|---:|
| 0 | 1 | 1 | 2 |
| 1 | 2 | 3 | 4 |
| 2 | 3 | 5 | 6 |
| 3 | 4 | 7 | 8 |

For index `0`:
- Value = 1
- Left child = arr[1] = 2
- Right child = arr[2] = 3

## 4. Recursive Approach

### Logic

1. Start from index `0`.
2. Check whether the index is outside the list.
3. If the value is `None`, return `None`.
4. Create a new TreeNode.
5. Recursively construct the left subtree.
6. Recursively construct the right subtree.
7. Return the current node.

### Python Code

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


def build_tree(arr, i):

    # Base condition
    if i >= len(arr) or arr[i] is None:
        return None

    # Create current node
    root = TreeNode(arr[i])

    # Build left subtree
    root.left = build_tree(arr, 2 * i + 1)

    # Build right subtree
    root.right = build_tree(arr, 2 * i + 2)

    return root


arr = [1, 2, 3, 4, 5, 6, 7]

root = build_tree(arr, 0)
```

## 5. Recursive Execution – Step by Step

Input:

```python
arr = [1, 2, 3, 4, 5, 6, 7]
```

### Step 1: Start at index 0

```python
root = build_tree(arr, 0)
```

- `arr[0] = 1`
- Create TreeNode(1).
- Call left subtree: `build_tree(arr, 1)`.

### Step 2: Build Left Subtree

```python
root.left = build_tree(arr, 1)
```

- `arr[1] = 2`
- Create TreeNode(2).
- Call left subtree: `build_tree(arr, 3)`.

### Step 3: Build Left of Node 2

```python
root.left.left = build_tree(arr, 3)
```

- `arr[3] = 4`
- Create TreeNode(4).
- Call left subtree: `build_tree(arr, 7)`.

### Step 4: Base Condition

```python
build_tree(arr, 7)
```

Since:

```python
7 >= len(arr)
```

Return `None`.

Now the left child of node 4 is `None`.

Next, call:

```python
build_tree(arr, 8)
```

Return `None`.

Now node 4 is complete.

### Step 5: Build Right of Node 2

After completing node 4, recursion returns to node 2.

Call:

```python
root.left.right = build_tree(arr, 4)
```

- `arr[4] = 5`
- Create TreeNode(5).
- Its left and right children are `None`.

Node 2 is now complete.

### Step 6: Build Right Subtree of Root

After completing node 2, recursion returns to node 1.

Call:

```python
root.right = build_tree(arr, 2)
```

- `arr[2] = 3`
- Create TreeNode(3).
- Left child: index 5 → value 6.
- Right child: index 6 → value 7.

Both nodes 6 and 7 have no children.

Node 3 is now complete.

## 6. Final Binary Tree

```text
          1
        /   \
       2     3
      / \   / \
     4   5 6   7
```

## 7. Important Concept – Recursion and Return

Consider:

```python
root.left = build_tree(arr, 2 * i + 1)
root.right = build_tree(arr, 2 * i + 2)
```

Remember:

- Recursive calls construct the child nodes.
- `return root` sends the completed subtree back to its parent.
- The parent connects the returned subtree to its left or right reference.

**Important:** Recursion goes down to the base condition and then returns upward, connecting the completed nodes.

## 8. Time and Space Complexity

| Complexity | Value | Explanation |
|---|---|---|
| Time | O(n) | Each array element is visited once |
| Space | O(h) | Recursive call stack, where h is tree height |
| Total storage | O(n) | Tree contains up to n nodes |

For a balanced tree, recursive stack space is O(log n). For a skewed tree, it can be O(n).

## 9. Important Note – Handling None Values

Example:

```python
arr = [1, 2, 3, None, 5, 6, 7]
```

Tree:

```text
          1
        /   \
       2     3
        \   / \
         5 6   7
```

The condition:

```python
if i >= len(arr) or arr[i] is None:
    return None
```

ensures that missing nodes are not created.

**Note:** This array-index method assumes level-order indexing with `None` placeholders for missing nodes. It is not the same as treating every list as a compact level-order sequence.

## 10. Key Takeaways

1. Start recursion at index `0`.
2. Left child index = `2 * i + 1`.
3. Right child index = `2 * i + 2`.
4. Base condition checks index boundaries and `None`.
5. Create a TreeNode for the current value.
6. Recursively build left and right subtrees.
7. Return the current root.

