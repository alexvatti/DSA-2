const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  list:true, size:a=>a.length-1, base:(i,a)=>i===0?S(a[0],0):undefined, kids:i=>[i-1], join:(i,[p],a)=>{const l=Math.min(p.low,a[i]);return S(l,Math.max(p.best,a[i]-l));}, answer:v=>v.best,
  top: `class Solution:
    def maxProfit(self, prices: List[int]):
        dp = [-1] * len(prices)

        def solve(index):
            if index == 0:
                return prices[0], 0          # (low, best)
            if dp[index] != -1:
                return dp[index]
            low, best = solve(index - 1)
            low = min(low, prices[index])
            dp[index] = (low, max(best, prices[index] - low))
            return dp[index]

        return solve(len(prices) - 1)[1]`,
  bottom: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        low, best = prices[0], 0
        for price in prices:
            low = min(low, price)
            best = max(best, price - low)
        return best`
};
