# Deque -- Python Collections Module

## 1. What is Deque?

`deque` stands for **Double-Ended Queue**.

It is a data structure available in Python's `collections` module.

It allows us to: - Add elements from the left and right. - Remove
elements from the left and right. - Access elements using indexes.

Both-end insertion and deletion are efficient: **O(1)**.

## 2. Import Deque

``` python
from collections import deque
```

## 3. Create a Deque

``` python
from collections import deque

dq = deque([10, 20, 30, 40])

print(dq)

# deque([10, 20, 30, 40])
```

## 4. Basic Operations

  Operation         Description
  ----------------- -------------------------------
  `append(x)`       Add element to the right
  `appendleft(x)`   Add element to the left
  `pop()`           Remove element from the right
  `popleft()`       Remove element from the left

### 4.1 append() -- Add to Right

``` python
dq = deque([10, 20, 30])

dq.append(40)

print(dq)

# deque([10, 20, 30, 40])
```

### 4.2 appendleft() -- Add to Left

``` python
dq = deque([10, 20, 30])

dq.appendleft(5)

print(dq)

# deque([5, 10, 20, 30])
```

### 4.3 pop() -- Remove from Right

``` python
dq = deque([10, 20, 30, 40])

x = dq.pop()

print(x)
# 40

print(dq)
# deque([10, 20, 30])
```

### 4.4 popleft() -- Remove from Left

``` python
dq = deque([10, 20, 30, 40])

x = dq.popleft()

print(x)
# 10

print(dq)
# deque([20, 30, 40])
```

## 5. Other Useful Operations

  Operation                 Description
  ------------------------- --------------------------------
  `dq[0]`                   Access first element
  `dq[-1]`                  Access last element
  `len(dq)`                 Number of elements
  `dq.clear()`              Remove all elements
  `dq.reverse()`            Reverse deque
  `dq.extend([5, 6])`       Add multiple elements to right
  `dq.extendleft([5, 6])`   Add multiple elements to left

### Important: extendleft()

`extendleft()` adds elements in reverse order.

``` python
dq = deque([10, 20])

dq.extendleft([5, 6])

print(dq)

# deque([6, 5, 10, 20])
```

## 6. Time Complexity

  Operation        Time Complexity
  ---------------- -----------------------------------------------
  `append()`       O(1)
  `appendleft()`   O(1)
  `pop()`          O(1)
  `popleft()`      O(1)
  `dq[0]`          O(1)
  `len(dq)`        O(1)
  `clear()`        O(n)
  `reverse()`      O(n)
  `extend()`       O(k), where k is the number of added elements

## 7. List vs Deque

  Operation      List                  Deque
  -------------- --------------------- ---------------------
  Add right      `append()` O(1)       `append()` O(1)
  Remove right   `pop()` O(1)          `pop()` O(1)
  Add left       `insert(0, x)` O(n)   `appendleft()` O(1)
  Remove left    `pop(0)` O(n)         `popleft()` O(1)

**Key Difference:** Deque is more efficient when frequent insertions and
deletions are required at both ends.

## 8. Applications in DSA

### 8.1 Binary Tree BFS (Level Order Traversal)

Deque is used as a queue.

``` python
from collections import deque

queue = deque([root])

while queue:
    node = queue.popleft()

    if node.left:
        queue.append(node.left)

    if node.right:
        queue.append(node.right)
```

### 8.2 Sliding Window

Deque helps maintain elements within a sliding window efficiently.

Example problem: - LeetCode 239 -- Sliding Window Maximum.

### 8.3 Monotonic Queue

Deque is used to maintain elements in increasing or decreasing order.

Common application: - Sliding Window Maximum.

## 9. Practice Problem

Predict the output:

``` python
from collections import deque

dq = deque([1, 2, 3])

dq.append(4)
dq.appendleft(0)

dq.pop()
dq.popleft()

print(dq)

# Output: deque([1, 2, 3])
```

### Step-by-Step Execution

  Operation         Deque
  ----------------- -------------------
  Initial           `[1, 2, 3]`
  `append(4)`       `[1, 2, 3, 4]`
  `appendleft(0)`   `[0, 1, 2, 3, 4]`
  `pop()`           `[0, 1, 2, 3]`
  `popleft()`       `[1, 2, 3]`

## 10. Key Takeaways

1.  Deque means Double-Ended Queue.
2.  Import it using `from collections import deque`.
3.  `append()` adds elements to the right.
4.  `appendleft()` adds elements to the left.
5.  `pop()` removes elements from the right.
6.  `popleft()` removes elements from the left.
7.  Both-end insertion and deletion take O(1).
8.  Common DSA applications include BFS, Sliding Window and Monotonic
    Queue.
