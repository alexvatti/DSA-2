const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  size:a=>a[0], base:i=>i<=1?i:undefined, kids:i=>[i-1,i-2], join:(i,[x,y])=>x+y,
  top: `class Solution:
    def fib(self, n: int):
        dp = [-1] * (n + 1)

        def solve(index):
            if index <= 1:
                return index
            if dp[index] != -1:
                return dp[index]
            dp[index] = solve(index - 1) + solve(index - 2)
            return dp[index]

        return solve(n)`,
  bottom: `class Solution:
    def fib(self, n: int) -> int:
        dp = list(range(n + 1))
        for index in range(2, n + 1):
            dp[index] = dp[index - 1] + dp[index - 2]
        return dp[n]`
};
