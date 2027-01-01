// Each result is one day's DP row: buy(limit 1)|sell(limit 1)|sell(limit 2)|buy(limit 2)
// i = number of days solved, counted from the last day
const ROW=v=>({v,toString:()=>v.join("|")});
const PROBLEM = {
  list:true, size:a=>a.length, base:i=>i===0?ROW([0,0,0,0]):undefined, kids:i=>[i-1],
  join:(i,[x],a)=>{
    const [b1,s1,s2,b2]=x.v, p=a[a.length-i];   // next day's row, today's price
    return ROW([
      Math.max(-p+s1, b1),      // buy or skip, limit 1
      Math.max(p, s1),          // sell or hold, limit 1
      Math.max(p+b1, s2),       // sell or hold, limit 2
      Math.max(-p+s2, b2)       // buy or skip, limit 2
    ]);
  },
  top: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        dp = [[[-1 for _ in range(3)] for _ in range(2)] for _ in range(n)]

        def solve(index, buy, limit):
            if index == n or limit == 0:    # no days or transactions left
                return 0
            if dp[index][buy][limit] != -1: # already solved
                return dp[index][buy][limit]

            if buy == 1:                    # no share: buy or skip
                profit = max(-prices[index] + solve(index + 1, 0, limit),
                             solve(index + 1, 1, limit))
            else:                           # have a share: sell or hold
                profit = max(prices[index] + solve(index + 1, 1, limit - 1),
                             solve(index + 1, 0, limit))

            dp[index][buy][limit] = profit
            return profit

        return solve(0, 1, 2)`,
  bottom: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        # dp size = (n+1) x 2 x 3, zeros cover both base cases
        dp = [[[0 for _ in range(3)] for _ in range(2)] for _ in range(n + 1)]

        for index in range(n - 1, -1, -1):
            for buy in range(2):
                for limit in range(1, 3):
                    if buy == 1:
                        buy_p = -prices[index] + dp[index + 1][0][limit]
                        not_buy = 0 + dp[index + 1][1][limit]
                        profit = max(buy_p, not_buy)
                    else:
                        sell = prices[index] + dp[index + 1][1][limit - 1]
                        not_sell = 0 + dp[index + 1][0][limit]
                        profit = max(sell, not_sell)
                    dp[index][buy][limit] = profit

        return dp[0][1][2]`
};
