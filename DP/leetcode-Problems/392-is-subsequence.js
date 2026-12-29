// dp[j] = how many letters of s are matched by the first j letters of t
problems.push({
  name:"392 Is Subsequence",
  text:"Is s a subsequence of t? Letters may be deleted from t, but the order stays.",
  idea:"dp[j] = letters of s matched in the first j letters of t. Add 1 if t[j-1] is the next letter needed. True if dp ends at len(s).",
  input:"abc,ahbgdc", one:true,
  parse:v=>v.split(",").map(x=>x.trim()),
  valid:a=>a.length===2 && a[1].length<=12,
  help:"Enter s,t with t at most 12 letters, e.g. abc,ahbgdc",
  size:a=>a[1].length,
  base:[()=>0],
  join:(prev,_,j,[s,t])=>prev+(s[prev]===t[j-1]?1:0),
  answer:(d,[s])=>d===s.length,
  top:`def isSubsequence(s, t):
    memo = {}
    def solve(j):      # matched letters after t[:j]
        if j == 0: return 0
        if j not in memo:
            i = solve(j-1)
            memo[j] = i + (i < len(s) and s[i] == t[j-1])
        return memo[j]
    return solve(len(t)) == len(s)`,
  bottom:`def isSubsequence(s, t):
    dp = [0] * (len(t)+1)
    for j in range(1, len(t)+1):
        i = dp[j-1]
        dp[j] = i + (i < len(s) and s[i] == t[j-1])
    return dp[-1] == len(s)`
});
