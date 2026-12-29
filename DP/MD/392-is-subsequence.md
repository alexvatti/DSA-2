# Is Subsequence (LeetCode 392)

## The problem
Can you get `s` by deleting some letters from `t`, without changing the order of the rest?

- **Input:** `s = "abc"`, `t = "ahbgdc"` → **Output:** `True`
- **Input:** `s = "axc"`, `t = "ahbgdc"` → **Output:** `False`

**Idea:** read `t` letter by letter. When you see the next letter of `s`, count it.

## Solution
**State:** `solve(j)` = letters of `s` matched in the first `j` letters of `t`.

### Top-down
```python
def isSubsequence(s, t):
    def solve(j):
        if j == 0:
            return 0
        i = solve(j - 1)
        if i < len(s) and s[i] == t[j - 1]:
            i += 1
        return i
    return solve(len(t)) == len(s)
```

### Bottom-up
```python
def isSubsequence(s, t):
    i = 0
    for ch in t:
        if i < len(s) and s[i] == ch:
            i += 1
    return i == len(s)
```
`"abc"`, `"ahbgdc"` = **True**. Time O(n). Space: top-down O(n), bottom-up O(1).

**Note:** no memo is needed, because each state is called only once. Very long inputs can hit Python’s recursion limit in the top-down version.
