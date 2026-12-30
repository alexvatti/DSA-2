const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  list:true, size:a=>a.length-1, base:(i,a)=>i===-1?0:i===0?a[0]:undefined, kids:i=>[i-2,i-1], join:(i,[x,y],a)=>Math.max(a[i]+x,y), runs:a=>a.length<2?[a]:[a.slice(0,-1),a.slice(1)],
  top: `class Solution:
    def rob(self, nums: List[int]) -> int:
        def line(nums):                  # one straight row of houses
            dp = [-1] * len(nums)

            def solve(index):
                if index == 0:
                    return nums[0]
                if index == -1:
                    return 0
                if dp[index] != -1:
                    return dp[index]
                pick = nums[index] + solve(index - 2)
                notpick = 0 + solve(index - 1)
                dp[index] = max(pick, notpick)
                return dp[index]

            return solve(len(nums) - 1)

        if len(nums) == 1:
            return nums[0]
        return max(line(nums[:-1]), line(nums[1:]))`,
  bottom: `class Solution:
    def rob(self, nums: List[int]) -> int:
        def line(nums):
            n = len(nums)
            dp = [-1] * n
            dp[0] = nums[0]
            for index in range(1, n):
                if index > 1:
                    pick = nums[index] + dp[index - 2]
                else:
                    pick = nums[index]
                notpick = 0 + dp[index - 1]
                dp[index] = max(pick, notpick)
            return dp[n - 1]

        if len(nums) == 1:
            return nums[0]
        return max(line(nums[:-1]), line(nums[1:]))`
};
