const S=(low,best)=>({low,best,toString:()=>low+"|"+best});
const PROBLEM = {
  text:true, size:([s,t])=>t.length, base:j=>j===0?0:undefined, kids:j=>[j-1], join:(j,[i],[s,t])=>i+(s[i]===t[j-1]?1:0), answer:(v,[s])=>v===s.length,
  top: `class Solution:
    def isSubsequence(self, s: str, t: str):
        dp = [-1] * (len(t) + 1)

        def solve(index):
            if index == 0:
                return 0
            if dp[index] != -1:
                return dp[index]
            i = solve(index - 1)
            if i < len(s) and s[i] == t[index - 1]:
                i += 1
            dp[index] = i
            return dp[index]

        return solve(len(t)) == len(s)`,
  bottom: `class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = 0
        for ch in t:
            if i < len(s) and s[i] == ch:
                i += 1
        return i == len(s)`
};
