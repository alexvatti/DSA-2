/* 215 Kth Largest Element — builds the frames. Engine, HeapSim and renderer live in ../shared.js */
"use strict";

/* ============================================================
   1. KTH LARGEST (215): min heap of size k
   ============================================================ */
function buildKthLargest(nums, k) {
  const S = HeapSim(nums.map((v) => ({ t: v, s: "" })));
  S.P(`<code>min_heap = []</code> — we keep only the <span class="num">${k}</span> largest numbers`);
  nums.forEach((x, i) => {
    S.setCur(i);
    S.P(`Next number: <span class="num">${x}</span>`);
    if (S.h.length < k) {
      S.P(`size ${S.h.length} &lt; k = ${k} → heap not full, just push ${x}`);
      S.push({ v: x });
      S.stat[i] = "in";
    } else {
      const r = S.h[0].v;
      S.P(`Heap is full. Root ${r} = smallest of the ${k} largest so far`, [0]);
      S.P(`Is ${x} &lt; root ${r} ?`, [0]);
      if (x < r) {
        S.stat[i] = "skip";
        S.P(`Yes → ${x} is smaller than all ${k} kept numbers, it can never be the answer. <code>continue</code> (ignore)`);
      } else {
        S.pop(`No → ${r} is the smallest of the top ${k} and ${x} beats it. <code>heappop</code> removes ${r}`, (t) => {
          const j = nums.findIndex((v, q) => v === t.v && S.stat[q] === "in");
          if (j >= 0) S.stat[j] = "out";
        });
        S.push({ v: x });
        S.stat[i] = "in";
      }
    }
  });
  S.setCur(-1);
  S.P(`<span class="done">return min_heap[0] = ${S.h[0].v}</span> — the smallest of the ${k} largest is the ${ord(k)} largest`, [], [], [0]);
  return { frames: S.frames, labels: nums.map((v) => ({ t: v, s: "" })) };
}


/* ---------------- Loader ---------------- */
Loaders.kl = function () {
  const nums = parseNums($("kl-input").value).map(Math.trunc).slice(0, 12);
  if (!nums.length) return;
  const data = buildKthLargest(nums, readK("kl-k", nums.length));
  Engine.init("kl", data.frames, renderHeap("kl", data.labels));
};
