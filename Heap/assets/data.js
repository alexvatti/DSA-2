/* ============================================================
   The ONLY file you edit to add a problem (max 10).
   1) copy leetcode-Problems/215-kth-largest.html + .js, rename, edit
   2) add one line to PROBLEMS below
   ============================================================ */
const PROBLEMS = [
  { n: 215, title: "Kth Largest Element in an Array", diff: "medium", pattern: "Min heap of size k",
    blurb: "Keep only the k largest numbers. The root is the answer.",
    file: "leetcode-Problems/215-kth-largest.html", lc: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
  { n: 973, title: "K Closest Points to Origin", diff: "medium", pattern: "Push all, pop k",
    blurb: "Push (distance, point) for every point, then pop k times.",
    file: "leetcode-Problems/973-k-closest-points.html", lc: "https://leetcode.com/problems/k-closest-points-to-origin/" },
  { n: 2099, title: "Find Subsequence of Length K With the Largest Sum", diff: "easy", pattern: "Min heap of size k + sort by index",
    blurb: "Keep the k largest as (value, index), then sort by index to restore the order.",
    file: "leetcode-Problems/2099-subsequence-largest-sum.html", lc: "https://leetcode.com/problems/find-subsequence-of-length-k-with-the-largest-sum/" },
  { n: 1464, title: "Maximum Product of Two Elements in an Array", diff: "easy", pattern: "Min heap of size 2",
    blurb: "The two largest numbers give the best product. Keep them in a size-2 min heap.",
    file: "leetcode-Problems/1464-max-product-two-elements.html", lc: "https://leetcode.com/problems/maximum-product-of-two-elements-in-an-array/" },
  { n: 347, title: "Top K Frequent Elements", diff: "medium", pattern: "Count + min heap of size k",
    blurb: "Count each number, then keep the k most frequent as (frequency, number).",
    file: "leetcode-Problems/347-top-k-frequent.html", lc: "https://leetcode.com/problems/top-k-frequent-elements/" },
  { n: 1046, title: "Last Stone Weight", diff: "easy", pattern: "Max heap (store negatives)",
    blurb: "Always smash the two heaviest stones. A max heap hands them out; heapq needs negatives.",
    file: "leetcode-Problems/1046-last-stone-weight.html", lc: "https://leetcode.com/problems/last-stone-weight/" },
  { n: 3318, title: "Find X-Sum of All K-Long Subarrays I", diff: "easy", pattern: "Count + min heap of size x (per window)",
    blurb: "For every window keep the x most frequent values as (frequency, value), then add them up.",
    file: "leetcode-Problems/3318-x-sum-k-long-subarrays.html", lc: "https://leetcode.com/problems/find-x-sum-of-all-k-long-subarrays-i/" },
  { n: 373, title: "Find K Pairs with Smallest Sums", diff: "medium", pattern: "Min heap of (sum, i, j)",
    blurb: "Two sorted arrays: start with each row's first pair, pop the smallest, push the next pair in that row.",
    file: "leetcode-Problems/373-k-pairs-smallest-sums.html", lc: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/" },
  { n: 451, title: "Sort Characters By Frequency", diff: "medium", pattern: "Max heap of (-frequency, char)",
    blurb: "Count characters, heapify (-freq, char), pop the most frequent and write it freq times.",
    file: "leetcode-Problems/451-sort-characters-by-frequency.html", lc: "https://leetcode.com/problems/sort-characters-by-frequency/" },
  { n: 692, title: "Top K Frequent Words", diff: "medium", pattern: "Max heap of (-frequency, word), pop k",
    blurb: "Same count idea, but ties go alphabetically. The (-freq, word) tuple does it for free.",
    file: "leetcode-Problems/692-top-k-frequent-words.html", lc: "https://leetcode.com/problems/top-k-frequent-words/" },
];

const CONCEPTS = [
  { n: 1, group: "Heap Basics", title: "Basics", blurb: "Tree words, tree shapes, tree to array, min/max heap, heapify up and down.", file: "Heap-Basics/01-basics.html" },
  { n: 2, group: "Heap Basics", title: "Heapify (sift down)", blurb: "Fix one wrong root by sinking it down. Code and steps.", file: "Heap-Basics/02-heapify.html" },
  { n: 3, group: "Heap Basics", title: "Build Heap", blurb: "Heapify from the last parent back to index 0. O(n).", file: "Heap-Basics/03-build-heap.html" },
  { n: 4, group: "Min Heap", title: "Implement Min Heap", blurb: "Push (sift up) and pop (sift down) with your own values.", file: "Min-Heap/01-implement-min-heap.html" },
  { n: 5, group: "Min Heap", title: "Is It a Min Heap?", blurb: "Check every parent against its children.", file: "Min-Heap/02-is-min-heap.html" },
  { n: 6, group: "Max Heap", title: "Implement Max Heap", blurb: "Same code with flipped comparisons, plus the heapq negative trick.", file: "Max-Heap/01-implement-max-heap.html" },
  { n: 7, group: "Max Heap", title: "Min Heap to Max Heap", blurb: "Rebuild the same array with build-max-heap.", file: "Max-Heap/02-min-to-max-heap.html" },
  { n: 8, group: "Heapq", title: "heapq Cheat Sheet", blurb: "heapq functions and the patterns you will use on LeetCode.", file: "Heapq/01-heapq-cheatsheet.html" },
];
