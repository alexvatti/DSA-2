/* 973 K Closest Points — builds the frames. Engine, HeapSim and renderer live in ../shared.js */
"use strict";

/* ============================================================
   2. K CLOSEST POINTS (973): push all, pop k
   ============================================================ */
function buildKClosest(pts, k) {
  const labels = pts.map((p) => ({ t: `[${p}]`, s: `d = ${p[0] ** 2 + p[1] ** 2}` }));
  const S = HeapSim(labels);
  S.P(`<code>min_heap = []</code> — push all <span class="num">${pts.length}</span> points, then pop <span class="num">${k}</span>`);
  pts.forEach((p, i) => {
    S.setCur(i);
    const d = p[0] ** 2 + p[1] ** 2;
    S.P(`Point [${p}]: d = ${p[0]}² + ${p[1]}² = <span class="num">${d}</span> (no square root needed)`);
    S.push({ v: d, p });
    S.stat[i] = "in";
  });
  S.setCur(-1);
  S.P("All points are in. The root is the <strong>closest</strong> point", [0]);
  for (let t = 0; t < k; t++) {
    const top = S.pop(`Pop ${t + 1} of ${k}: root is ${S.lab(S.h[0])}, the closest remaining`, (x) => {
      const j = pts.findIndex((q, i) => q[0] === x.p[0] && q[1] === x.p[1] && S.stat[i] === "in");
      if (j >= 0) S.stat[j] = "out";
    });
    S.res.push(top.p);
    S.P(`<code>result.append([${top.p}])</code> → result = ${JSON.stringify(S.res)}`);
  }
  S.P(`<span class="done">return result = ${JSON.stringify(S.res)}</span> — the ${k} closest points`, [], [], []);
  return { frames: S.frames, labels };
}

function parsePoints(s) {
  return s.split(";")
    .map((t) => t.split(",").map((x) => parseInt(x, 10)))
    .filter((a) => a.length === 2 && a.every((x) => !Number.isNaN(x)))
    .slice(0, 10);
}

/* ---------------- Loader ---------------- */
Loaders.kc = function () {
  const pts = parsePoints($("kc-input").value);
  if (!pts.length) return;
  const data = buildKClosest(pts, readK("kc-k", pts.length));
  Engine.init("kc", data.frames, renderHeap("kc", data.labels));
};
