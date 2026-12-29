// dp[i] is built from dp[i-1] and dp[i-2]
problems.push(
 {name:"509 Fibonacci", text:"Return the n-th Fibonacci number.", idea:"dp[i] = dp[i-1] + dp[i-2]", input:"6",
  size:a=>a[0], base:[()=>0,()=>1], join:(x,y)=>x+y,
  top:`def fib(n):
    memo = {}
    def solve(i):
        if i <= 1: return i
        if i not in memo:
            memo[i] = solve(i-1) + solve(i-2)
        return memo[i]
    return solve(n)`,
  bottom:`def fib(n):
    if n <= 1: return n
    dp = [0] * (n+1)
    dp[1] = 1
    for i in range(2, n+1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]`}
);
