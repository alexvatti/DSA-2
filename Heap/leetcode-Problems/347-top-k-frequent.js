/* 347 — Counter, then min heap of (frequency, number), size k. Engine/HeapSim/renderer: ../assets/shared.js */
"use strict";

function buildTopK(nums, k) {
  const cnt = new Map();
  nums.forEach((x) => cnt.set(x, (cnt.get(x) || 0) + 1));
  const items = [...cnt.entries()];                      // [number, frequency]
  const labels = items.map(([n, f]) => ({ t: n, s: "×" + f }));
  const S = HeapSim(labels);
  S.P(`<code>Counter(nums)</code> = {${items.map(([n, f]) => n + ": " + f).join(", ")}} — keep the <span class="num">${k}</span> most frequent`);
  items.forEach(([n, f], i) => {
    S.setCur(i);
    S.P(`Next: number <span class="num">${n}</span> appears ${f} time${f > 1 ? "s" : ""} → push (freq=${f}, num=${n})`);
    S.push({ v: f, sub: "num " + n, tie: [n] });
    S.stat[i] = "in";
    if (S.h.length > k) {
      S.pop(`Heap has ${S.h.length} &gt; k = ${k} items → pop the least frequent: root ${S.lab(S.h[0])}`, (t) => {
        const j = items.findIndex(([n2]) => n2 === t.tie[0]);
        if (j >= 0) S.stat[j] = "out";
      });
    }
  });
  S.setCur(-1);
  S.h.forEach((x) => S.res.push(x.tie[0]));
  S.P(`<span class="done">return [${S.h.map((x) => x.tie[0])}]</span> — the numbers left in the heap are the ${k} most frequent`, [], [], S.h.map((_, j) => j));
  return { frames: S.frames, labels };
}

Loaders.tk = function () {
  const nums = parseNums($("tk-input").value).map(Math.trunc).slice(0, 12);
  if (!nums.length) return;
  const distinct = new Set(nums).size;
  const data = buildTopK(nums, readK("tk-k", distinct));
  Engine.init("tk", data.frames, renderHeap("tk", data.labels));
};
