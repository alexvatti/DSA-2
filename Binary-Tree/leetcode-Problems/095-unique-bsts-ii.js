/* 95 — gen(lo, hi): for every root, combine every left tree with every right tree. The tree area shows what the latest call returned. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildUniqueTrees(n) {
  let shown = [], nid = 0;
  const T = Tracer(() => shown);
  function gen(lo, hi) {
    const lab = `gen(${lo}, ${hi})`;
    T.push(lab, []);
    T.P(`Call <code>${lab}</code>: build every BST that uses the numbers ${lo}..${hi}`);
    if (lo > hi) {
      shown = [];
      T.P("<code>lo &gt; hi</code> → the only option is the empty tree <b>None</b>. Return <code>[None]</code> (one option, not zero)");
      T.pop();
      return [null];
    }
    const trees = [];
    for (let r = lo; r <= hi; r++) {
      T.P(`Try <b>${r}</b> as the root: the left side uses ${lo}..${r - 1}, the right side uses ${r + 1}..${hi}`);
      const L = gen(lo, r - 1), Rr = gen(r + 1, hi);
      for (const l of L) for (const rt of Rr) { const nd = mk(r, nid++); nd.left = l; nd.right = rt; trees.push(nd); }
      shown = trees.slice();
      T.P(`root ${r}: ${L.length} left option(s) × ${Rr.length} right option(s) = ${L.length * Rr.length} tree(s). Trees collected in this call: ${trees.length}`);
    }
    shown = trees.slice();
    T.P(`<code>${lab}</code> returns <b>${trees.length}</b> tree(s) (shown above)`);
    T.pop();
    return trees;
  }
  T.P(`<code>gen(1, ${n})</code> builds every BST with the values 1..${n}. The pictures show the trees returned by the latest call`);
  const all = gen(1, n);
  shown = all;
  all.forEach((t) => T.res.push(JSON.stringify(toList(t))));
  T.P(`<span class="done">return ${all.length} tree(s)</span>`);
  return T.frames;
}

Loaders.ut = function () {
  if (!$("ut-input")) return;
  const n = Math.max(1, Math.min(parseInt($("ut-input").value, 10) || 1, 4));
  $("ut-input").value = n;
  Engine.init("ut", buildUniqueTrees(n), renderTree("ut"));
};
