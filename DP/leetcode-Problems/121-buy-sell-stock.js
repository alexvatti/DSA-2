// state: lowest price and best profit up to day i
const state = (low, best) => ({low, best, toString: () => `${low}|${best}`});
problems.push({
  name:"121 Buy and Sell Stock",
  text:"Buy once and sell once on a later day. Return the largest profit, or 0.",
  idea:"dp[i] = (lowest price, best profit) up to day i, shown in each cell as low|best. It only needs dp[i-1].",
  input:"7,1,5,3,6,4", list:true, one:true,
  size:a=>a.length-1,
  base:[a=>state(a[0],0)],
  join:(prev,_,i,a)=>{ const low=Math.min(prev.low,a[i]); return state(low, Math.max(prev.best, a[i]-low)); },
  answer:s=>s.best,
  top:`def maxProfit(prices):
    memo = {}
    def solve(i):      # (lowest, best) up to day i
        if i == 0: return prices[0], 0
        if i not in memo:
            low, best = solve(i-1)
            low = min(low, prices[i])
            memo[i] = (low, max(best, prices[i] - low))
        return memo[i]
    return solve(len(prices)-1)[1]`,
  bottom:`def maxProfit(prices):
    dp = [(prices[0], 0)] * len(prices)
    for i in range(1, len(prices)):
        low, best = dp[i-1]
        low = min(low, prices[i])
        dp[i] = (low, max(best, prices[i] - low))
    return dp[-1][1]`
});
