# Best Time to Buy and Sell Stock (LeetCode 121)

## The problem
`prices[i]` is the price on day `i`. Buy once and sell once on a later day. Return the largest profit, or 0 if none is possible.

- **Input:** `[7, 1, 5, 3, 6, 4]`
- **Output:** `5` (buy at 1, sell at 6)

**Idea:** each day, remember the cheapest price so far and check the profit if you sell today.

## Solution
**State:** `(low, best)` = cheapest price and best profit up to day i.

### Top-down
```python
def maxProfit(prices):
    def solve(i):
        if i == 0:
            return prices[0], 0
        low, best = solve(i - 1)
        low = min(low, prices[i])
        return low, max(best, prices[i] - low)
    return solve(len(prices) - 1)[1]      # [1] = best
```

### Bottom-up
```python
def maxProfit(prices):
    low, best = prices[0], 0
    for price in prices:
        low = min(low, price)
        best = max(best, price - low)
    return best
```
`[7,1,5,3,6,4]` = **5**. Time O(n). Space: top-down O(n), bottom-up O(1).

**Note:** no memo is needed, because each state is called only once. Very long inputs can hit Python’s recursion limit in the top-down version.
