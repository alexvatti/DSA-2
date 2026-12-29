// dp[i] is built from dp[i-1] and dp[i-2]
problems.push(
 {name:"70 Climbing Stairs", text:"Climb 1 or 2 steps at a time. Count the ways to reach step n.", idea:"dp[i] = ways to reach step i = dp[i-1] + dp[i-2]", input:"5",
  size:a=>a[0], base:[()=>1,()=>1], join:(x,y)=>x+y,
  top:`def climbStairs(n):
    memo = {}
    def solve(i):
        if i <= 1: return 1
        if i not in memo:
            memo[i] = solve(i-1) + solve(i-2)
        return memo[i]
    return solve(n)`,
  bottom:`def climbStairs(n):
    dp = [1] * (n+1)
    for i in range(2, n+1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]`}
);
