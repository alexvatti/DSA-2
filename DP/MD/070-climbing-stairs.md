# Climbing Stairs (LeetCode 70)

## The problem
A staircase has `n` steps. Each move you climb 1 or 2 steps. How many different ways can you reach the top?

- **Input:** `n = 3`
- **Output:** `3`, which are `1+1+1`, `1+2`, `2+1`

**Idea:** the last move to step `i` comes from step `i-1` or step `i-2`, so add their ways.

## Solution
**State:** `solve(i)` = ways to reach step i. **Formula:** `solve(i-1) + solve(i-2)`

### Top-down
```python
def climbStairs(n):
    memo = {}
    def solve(i):
        if i <= 1:
            return 1
        if i not in memo:
            memo[i] = solve(i - 1) + solve(i - 2)
        return memo[i]
    return solve(n)
```

### Bottom-up
```python
def climbStairs(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```
`climbStairs(5)` = **8**. Time O(n). Space: top-down O(n), bottom-up O(1).
