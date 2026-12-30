const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  list:true, size:a=>a.length-1, base:i=>i===0?0:undefined, kids:i=>i>1?[i-1,i-2]:[i-1], join:(i,[x,y],a)=>Math.min(x+Math.abs(a[i]-a[i-1]), y===undefined?Infinity:y+Math.abs(a[i]-a[i-2])),
  top: `class Solution:
    def minCost(self, height):
        dp = [-1] * len(height)

        def solve(index):
            if index == 0:
                return 0
            if dp[index] != -1:
                return dp[index]
            one = solve(index - 1) + abs(height[index] - height[index - 1])
            two = float("inf")
            if index > 1:
                two = solve(index - 2) + abs(height[index] - height[index - 2])
            dp[index] = min(one, two)
            return dp[index]

        return solve(len(height) - 1)`,
  bottom: `class Solution:
    def minCost(self, height):
        n = len(height)
        dp = [0] * n
        for index in range(1, n):
            one = dp[index - 1] + abs(height[index] - height[index - 1])
            two = float("inf")
            if index > 1:
                two = dp[index - 2] + abs(height[index] - height[index - 2])
            dp[index] = min(one, two)
        return dp[n - 1]`
};
