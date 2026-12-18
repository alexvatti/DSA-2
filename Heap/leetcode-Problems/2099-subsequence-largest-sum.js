/* 2099 — min heap of (value, index), size k, then sort by index. Engine/HeapSim/renderer: ../assets/shared.js */
"use strict";

function buildSubsequence(nums, k) {
  const labels = nums.map((v, i) => ({ t: v, s: "i=" + i }));
  const S = HeapSim(labels);
  S.P(`<code>min_heap = []</code> — keep the <span class="num">${k}</span> largest as (value, index)`);
  nums.forEach((x, i) => {
    S.setCur(i);
    S.P(`Next number: <span class="num">${x}</span> at index ${i}`);
    S.push({ v: x, sub: "i=" + i, tie: [i] });
    S.stat[i] = "in";
    if (S.h.length > k) {
      S.pop(`Heap has ${S.h.length} &gt; k = ${k} items → pop the smallest: root ${S.lab(S.h[0])}`, (t) => { S.stat[t.tie[0]] = "out"; });
    }
  });
  S.setCur(-1);
  S.P(`Loop done. The heap holds the ${k} largest: ${S.h.map((x) => S.lab(x)).join(", ")}. Heap order is not the original order`, [], [], S.h.map((_, j) => j));
  const kept = S.h.slice().sort((a, b) => a.tie[0] - b.tie[0]);
  kept.forEach((x) => S.res.push(x.v));
  S.P(`Sort by index → <span class="done">return [${kept.map((x) => x.v)}]</span>`, [], [], S.h.map((_, j) => j));
  return { frames: S.frames, labels };
}

Loaders.ks = function () {
  const nums = parseNums($("ks-input").value).map(Math.trunc).slice(0, 12);
  if (!nums.length) return;
  const data = buildSubsequence(nums, readK("ks-k", nums.length));
  Engine.init("ks", data.frames, renderHeap("ks", data.labels));
};
