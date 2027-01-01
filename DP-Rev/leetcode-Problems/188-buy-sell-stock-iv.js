// Each result is one day's DP row: sell|buy for limit 1, 2, ... k
// i = number of days solved, counted from the last day. a[0] is k.
const ROW=v=>({v,toString:()=>v.length?v.map(x=>x.join("|")).join(" · "):"start"});
const PROBLEM = {
  list:true, size:a=>a.length-1, base:i=>i===0?ROW([]):undefined, kids:i=>[i-1],
  join:(i,[x],a)=>{
    const p=a[a.length-i], out=[];             // today's price
    for(let l=0;l<a[0];l++){
      const [s,b]=x.v[l]||[0,0];               // next day's values
      const prevBuy=l>0&&x.v[l-1]?x.v[l-1][1]:0;
      out.push([Math.max(p+prevBuy,s), Math.max(-p+s,b)]);
    }
    return ROW(out);
  },
  top: `class Solution:
    def maxProfit(self, k, prices):
        n = len(prices)
        # dp size = n x 2 x (k+1)
        dp = [[[-1] * (k + 1) for _ in range(2)] for _ in range(n)]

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

        return solve(0, 1, k)               # day 0, can buy, k transactions`,
  bottom: `class Solution:
    def maxProfit(self, k, prices):
        n = len(prices)
        # dp size = (n+1) x 2 x (k+1), zeros cover both base cases
        dp = [[[0] * (k + 1) for _ in range(2)] for _ in range(n + 1)]

        for index in range(n - 1, -1, -1):
            for limit in range(1, k + 1):
                # no share: buy or skip
                dp[index][1][limit] = max(-prices[index] + dp[index + 1][0][limit],
                                          dp[index + 1][1][limit])
                # have a share: sell or hold
                dp[index][0][limit] = max(prices[index] + dp[index + 1][1][limit - 1],
                                          dp[index + 1][0][limit])

        return dp[0][1][k]`
};
