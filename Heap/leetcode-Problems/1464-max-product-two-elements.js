/* 1464 — min heap of size 2 (the 215 pattern with k = 2). Engine/HeapSim/renderer: ../assets/shared.js */
"use strict";

function buildMaxProduct(nums) {
  const labels = nums.map((v, i) => ({ t: v, s: "idx " + i }));
  const S = HeapSim(labels);
  S.P(`<code>min_heap = []</code> — keep only the <span class="num">2</span> largest numbers`);
  nums.forEach((x, i) => {
    S.setCur(i);
    S.P(`Next number: <span class="num">${x}</span>`);
    S.push({ v: x });
    S.stat[i] = "in";
    if (S.h.length > 2) {
      S.pop(`Heap has ${S.h.length} &gt; 2 items → pop the smallest: root ${S.lab(S.h[0])}`, (t) => {
        const j = nums.findIndex((v, q) => v === t.v && S.stat[q] === "in");
        if (j >= 0) S.stat[j] = "out";
      });
    }
  });
  S.setCur(-1);
  const [a, b] = S.h.map((x) => x.v);
  const prod = (a - 1) * (b - 1);
  S.P(`<code>a, b = min_heap</code> → a = ${a}, b = ${b}. These are the two largest`, [], [], [0, 1]);
  S.res.push(`(${a}−1) × (${b}−1) = ${prod}`);
  S.P(`<span class="done">return (${a} - 1) * (${b} - 1) = ${prod}</span>`, [], [], [0, 1]);
  return { frames: S.frames, labels };
}

Loaders.mp = function () {
  const nums = parseNums($("mp-input").value).map(Math.trunc).slice(0, 12);
  if (nums.length < 2) return;
  const data = buildMaxProduct(nums);
  Engine.init("mp", data.frames, renderHeap("mp", data.labels));
};
