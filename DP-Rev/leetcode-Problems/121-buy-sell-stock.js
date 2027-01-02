// Each result is one day's DP row: sell|buy
// i = number of days solved, counted from the last day
const ROW=v=>({v,toString:()=>v.join("|")});
const PROBLEM = {
  list:true, size:a=>a.length, base:i=>i===0?ROW([0,0]):undefined, kids:i=>[i-1],
  join:(i,[x],a)=>{const [s,b]=x.v, p=a[a.length-i]; return ROW([Math.max(p,s), Math.max(-p+s,b)]);},
  top: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        dp = [[-1, -1] for _ in range(n)]

        def solve(index, buy):
            if index == n:                  # no days left
                return 0
            if dp[index][buy] != -1:        # already solved
                return dp[index][buy]

            if buy == 1:                    # no share: buy or skip
                profit = max(-prices[index] + solve(index + 1, 0),
                             solve(index + 1, 1))
            else:                           # have a share: sell or hold
                profit = max(prices[index],           # sell, then stop
                             solve(index + 1, 0))     # hold

            dp[index][buy] = profit
            return profit

        return solve(0, 1)                  # day 0, can buy`,
  bottom: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        dp = [[0, 0] for _ in range(n + 1)]     # dp[n] = no days left

        for index in range(n - 1, -1, -1):      # last day to first day
            # no share: buy or skip
            dp[index][1] = max(-prices[index] + dp[index + 1][0],
                               dp[index + 1][1])
            # have a share: sell (then stop) or hold
            dp[index][0] = max(prices[index], dp[index + 1][0])

        return dp[0][1]`
};
