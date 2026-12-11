class Solution:
    def subsetXORSum(self, nums: list[int]) -> int:
        total = 0

        def dfs(start: int, cur: int) -> None:
            nonlocal total
            total += cur                       # every node of the tree is one subset
            for i in range(start, len(nums)):
                dfs(i + 1, cur ^ nums[i])      # choose nums[i]; the child's return is the un-choose

        dfs(0, 0)                              # the empty subset has XOR 0
        return total

    # O(n) bit trick: a bit that is set in any number is set in exactly half
    # of the 2^n subset XORs, so the answer is (OR of all numbers) * 2^(n-1).
    def subsetXORSum_fast(self, nums: list[int]) -> int:
        acc = 0
        for x in nums:
            acc |= x
        return acc << (len(nums) - 1)

    # Loop-in-loop (iterative): outer loop over numbers, inner loop over the XORs built so far.
    # Each number doubles the list: every old subset appears once without x and once with x.
    def subsetXORSum_nested(self, nums: list[int]) -> int:
        xors = [0]                              # the empty subset
        for x in nums:                          # outer loop: one number at a time
            for k in range(len(xors)):          # inner loop: every subset made so far
                xors.append(xors[k] ^ x)        # ...with x added
        return sum(xors)

    # Include / exclude (two-branch recursion): no for loop, each number is yes or no.
    def subsetXORSum_pick(self, nums: list[int]) -> int:
        def go(i: int, cur: int) -> int:
            if i == len(nums):
                return cur                      # a finished subset
            return go(i + 1, cur ^ nums[i]) + go(i + 1, cur)   # take it + skip it
        return go(0, 0)


if __name__ == "__main__":
    s = Solution()
    for nums, want in [([1, 3], 6), ([5, 1, 6], 28), ([3, 4, 5, 6, 7, 8], 480)]:
        print(nums, s.subsetXORSum(nums), s.subsetXORSum_fast(nums), s.subsetXORSum_nested(nums), s.subsetXORSum_pick(nums), "expected", want)
