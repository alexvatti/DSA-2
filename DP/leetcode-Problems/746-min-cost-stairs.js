// dp[i] is built from dp[i-1] and dp[i-2]
problems.push(
 {name:"746 Min Cost Stairs", text:"Pay cost[i] to leave step i. Start at step 0 or 1 and reach the top cheaply.", idea:"dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2])", input:"10,15,20", list:true,
  size:a=>a.length, base:[()=>0,()=>0], join:(x,y,i,a)=>Math.min(x+a[i-1],y+a[i-2]),
  top:`def minCostClimbingStairs(cost):
    memo = {}
    def solve(i):
        if i <= 1: return 0
        if i not in memo:
            memo[i] = min(solve(i-1) + cost[i-1],
                          solve(i-2) + cost[i-2])
        return memo[i]
    return solve(len(cost))`,
  bottom:`def minCostClimbingStairs(cost):
    dp = [0] * (len(cost)+1)
    for i in range(2, len(cost)+1):
        dp[i] = min(dp[i-1] + cost[i-1],
                    dp[i-2] + cost[i-2])
    return dp[-1]`}
);
