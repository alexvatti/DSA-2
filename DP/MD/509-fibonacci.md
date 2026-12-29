# Fibonacci (LeetCode 509)

## The problem
Each number is the sum of the two numbers before it: 0, 1, 1, 2, 3, 5, 8...
Given `n`, return the n-th number (counting starts at 0).

- **Input:** `n = 5`
- **Output:** `5`

**Idea:** to know `fib(5)`, you need `fib(4)` and `fib(3)`. The same small questions repeat, so save them.

## Solution
**State:** `solve(i)` = i-th number. **Formula:** `solve(i-1) + solve(i-2)`

### Top-down
```python
def fib(n):
    memo = {}
    def solve(i):
        if i <= 1:
            return i
        if i not in memo:
            memo[i] = solve(i - 1) + solve(i - 2)
        return memo[i]
    return solve(n)
```

### Bottom-up
```python
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```
`fib(5)` = **5**. Time O(n). Space: top-down O(n), bottom-up O(1).
