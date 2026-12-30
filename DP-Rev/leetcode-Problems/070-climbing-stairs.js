const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  size:a=>a[0], base:i=>i<=1?1:undefined, kids:i=>[i-1,i-2], join:(i,[x,y])=>x+y,
  top: `class Solution:
    def climbStairs(self, n: int):
        dp = [-1] * (n + 1)

        def solve(index):
            if index <= 1:
                return 1
            if dp[index] != -1:
                return dp[index]
            dp[index] = solve(index - 1) + solve(index - 2)
            return dp[index]

        return solve(n)`,
  bottom: `class Solution:
    def climbStairs(self, n: int) -> int:
        dp = [1] * (n + 1)
        for index in range(2, n + 1):
            dp[index] = dp[index - 1] + dp[index - 2]
        return dp[n]`
};
