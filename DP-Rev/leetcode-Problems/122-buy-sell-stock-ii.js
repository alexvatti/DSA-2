// Each result is one day's DP row: sell|buy
// i = number of days solved, counted from the last day
const ROW=v=>({v,toString:()=>v.join("|")});
const PROBLEM = {
  list:true, size:a=>a.length, base:i=>i===0?ROW([0,0]):undefined, kids:i=>[i-1],
  join:(i,[x],a)=>{const [s,b]=x.v, p=a[a.length-i]; return ROW([Math.max(p+b,s), Math.max(-p+s,b)]);},
  top: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        dp = {}

        def fun(index, buy):
            # buy = 1: no share    buy = 0: have a share
            if index == n:                  # no days left
                return 0
            if (index, buy) in dp:          # already solved
                return dp[(index, buy)]

            if buy == 1:
                buy_it = -prices[index] + fun(index + 1, 0)
                skip = fun(index + 1, 1)
                profit = max(buy_it, skip)
            else:
                sell_it = prices[index] + fun(index + 1, 1)
                hold = fun(index + 1, 0)
                profit = max(sell_it, hold)

            dp[(index, buy)] = profit
            return profit

        return fun(0, 1)                    # day 0, can buy`,
  bottom: `class Solution:
    def maxProfit(self, prices):
        n = len(prices)
        dp = [[0, 0] for _ in range(n + 1)]     # dp[n] = no days left

        for index in range(n - 1, -1, -1):      # last day to first day
            for buy in range(2):
                if buy == 1:                    # no share
                    buy_it = -prices[index] + dp[index + 1][0]
                    skip = dp[index + 1][1]
                    profit = max(buy_it, skip)
                else:                           # have a share
                    sell_it = prices[index] + dp[index + 1][1]
                    hold = dp[index + 1][0]
                    profit = max(sell_it, hold)
                dp[index][buy] = profit

        return dp[0][1]`
};
