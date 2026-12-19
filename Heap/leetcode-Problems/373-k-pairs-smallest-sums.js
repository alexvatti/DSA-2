/* 373 — min heap of (sum, i, j): start with the first column, pop the smallest, push the next pair in the same row. Engine/HeapSim/renderer: ../assets/shared.js */
"use strict";

function buildKPairs(nums1, nums2, k) {
  const n1 = nums1.length;
  // strip: nums1 boxes first, then nums2 boxes
  const labels = [...nums1.map((v, i) => ({ t: v, s: "nums1[" + i + "]" })), ...nums2.map((v, j) => ({ t: v, s: "nums2[" + j + "]" }))];
  const S = HeapSim(labels);
  const item = (i, j) => ({ v: nums1[i] + nums2[j], sub: `${nums1[i]}+${nums2[j]}`, tie: [i, j] });
  S.P(`<code>min_heap = []</code> — items are (sum, i, j) for the pair nums1[i] + nums2[j]. Start with each row's smallest pair (j = 0) for the first <span class="num">${Math.min(k, n1)}</span> rows`);
  for (let i = 0; i < Math.min(k, n1); i++) {
    S.setCur(i);
    S.push(item(i, 0));
    S.stat[i] = "in";
  }
  S.setCur(-1);
  while (S.h.length && S.res.length < k) {
    nums2.forEach((_, j) => { S.stat[n1 + j] = ""; });
    const top = S.pop(`Pop the smallest sum: root ${S.lab(S.h[0])}`, (t) => {
      S.setCur(t.tie[0]);
      S.stat[n1 + t.tie[1]] = "out";
    });
    const [i, j] = top.tie;
    S.res.push([nums1[i], nums2[j]]);
    S.P(`<code>result.append([${nums1[i]}, ${nums2[j]}])</code> → ${S.res.length} of ${k} pairs`);
    if (j + 1 < nums2.length) {
      S.P(`Next pair in row ${i}: nums1[${i}] + nums2[${j + 1}] = ${nums1[i]} + ${nums2[j + 1]}. Push it`);
      S.push(item(i, j + 1));
    } else {
      S.P(`Row ${i} has no next pair (j + 1 is past the end of nums2). Nothing to push`);
    }
  }
  S.setCur(-1);
  S.P(`<span class="done">return ${JSON.stringify(S.res)}</span>`);
  return { frames: S.frames, labels };
}

Loaders.kp = function () {
  const a = parseNums($("kp-input").value).map(Math.trunc).sort((x, y) => x - y).slice(0, 6);
  const b = parseNums($("kp-input2").value).map(Math.trunc).sort((x, y) => x - y).slice(0, 6);
  if (!a.length || !b.length) return;
  const data = buildKPairs(a, b, readK("kp-k", Math.min(a.length * b.length, 10)));
  Engine.init("kp", data.frames, renderHeap("kp", data.labels));
};
