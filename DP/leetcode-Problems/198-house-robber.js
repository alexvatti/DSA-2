// dp[i] is built from dp[i-1] and dp[i-2]
problems.push(
 {name:"198 House Robber", text:"nums[i] is the money in house i. Rob the most without robbing two adjacent houses.", idea:"dp[i] = best from the first i houses = max(skip: dp[i-1], rob: dp[i-2] + nums[i-1])", input:"2,7,9,3,1", list:true,
  size:a=>a.length, base:[()=>0,a=>a[0]], join:(x,y,i,a)=>Math.max(x,y+a[i-1]),
  top:`def rob(nums):
    memo = {}
    def solve(i):   # first i houses
        if i == 0: return 0
        if i == 1: return nums[0]
        if i not in memo:
            memo[i] = max(solve(i-1),
                          solve(i-2) + nums[i-1])
        return memo[i]
    return solve(len(nums))`,
  bottom:`def rob(nums):
    dp = [0] * (len(nums)+1)
    dp[1] = nums[0]
    for i in range(2, len(nums)+1):
        dp[i] = max(dp[i-1], dp[i-2] + nums[i-1])
    return dp[-1]`}
);
