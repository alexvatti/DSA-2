/* 96 — dp[nodes] = sum of dp[root-1] * dp[nodes-root]. The tree shows one example shape for the root being tried. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildNumTrees(n) {
  const dp = new Array(n + 1).fill(0);
  dp[0] = dp[1] = 1;
  let shown = null, nid = 0;
  const T = Tracer(() => (shown ? [shown] : []));
  T.stackTitle = "🧮 sum for this size"; T.stackRow = false; T.sv = [];
  const shape = (i, j) => {        // one example BST: root j, the smaller values as a left chain, the bigger ones as a right chain
    const lc = (k) => (k >= 1 ? { val: k, id: nid++, left: lc(k - 1), right: null } : null);
    const rc = (k) => (k <= i ? { val: k, id: nid++, left: null, right: rc(k + 1) } : null);
    const r = mk(j, nid++);
    r.left = lc(j - 1);
    r.right = rc(j + 1);
    return r;
  };
  T.ex = { dp: dp.slice(), i: 1 };
  T.P("<code>dp[k]</code> = how many different BSTs can be built with <b>k</b> nodes. An empty tree and a single node each have exactly one shape: dp[0] = dp[1] = 1");
  for (let nodes = 2; nodes <= n; nodes++) {
    let total = 0;
    const terms = [];
    for (let root = 1; root <= nodes; root++) {
      const a = dp[root - 1], b = dp[nodes - root];
      total += a * b;
      terms.push(`${a}×${b}`);
      shown = shape(nodes, root);
      T.ann[shown.id] = `${a}×${b}`;
      T.ex = { dp: dp.slice(), i: nodes };
      T.sv = [`dp[${nodes}] so far = ${terms.join(" + ")} = ${total}`];
      T.P(`${nodes} nodes, root <b>${root}</b>: the left side has ${root - 1} node(s) → dp[${root - 1}] = ${a} shapes, the right side has ${nodes - root} node(s) → dp[${nodes - root}] = ${b} shapes. Together ${a} × ${b} = ${a * b}. (The tree shows one example shape with this root)`, { cur: shown.id });
    }
    dp[nodes] = total;
    T.ex = { dp: dp.slice(), i: nodes };
    T.sv = [`dp[${nodes}] = ${terms.join(" + ")} = ${total}`];
    T.P(`<code>dp[${nodes}] = ${terms.join(" + ")} = <span class="num">${total}</span></code>`, { cur: -1 });
  }
  T.res.push(dp[n]);
  T.P(`<span class="done">return dp[${n}] = ${dp[n]}</span>`, { cur: -1 });
  return T.frames;
}

Loaders.nt = function () {
  if (!$("nt-input")) return;
  const n = Math.max(1, Math.min(parseInt($("nt-input").value, 10) || 1, 9));
  $("nt-input").value = n;
  const strip = (f) => {
    const e = f.ex;
    $("nt-strip").innerHTML = (e ? e.dp : []).map((v, k) => `<div class="nb ${k === e.i && k > 1 ? "cur" : k < e.i || k <= 1 ? "in" : ""}">${k > 1 && k > e.i ? "?" : v}<small>dp[${k}]</small></div>`).join("");
  };
  Engine.init("nt", buildNumTrees(n), renderTree("nt", strip));
};
