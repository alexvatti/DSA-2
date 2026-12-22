/* 98 — pass a (low, high) range down; every node must be strictly inside it. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildValidBST(root) {
  const T = Tracer(() => [root]);
  const f = (x) => (x === -Infinity ? "-∞" : x === Infinity ? "∞" : x);
  function valid(n, lo, hi, par, side) {
    T.enter(`valid(${n ? n.val : "None"}, ${f(lo)}, ${f(hi)})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return True</code>", n); return true; }
    T.ann[n.id] = `(${f(lo)}, ${f(hi)})`;
    if (!(lo < n.val && n.val < hi)) {
      T.P(`<b>${n.val}</b> is not between ${f(lo)} and ${f(hi)} → not a BST (False)`, { cur: n.id, hl: [n.id] });
      T.exit("return False", n);
      return false;
    }
    T.P(`${f(lo)} &lt; ${n.val} &lt; ${f(hi)} ✓. The left child gets (${f(lo)}, ${n.val}), the right child gets (${n.val}, ${f(hi)})`, { cur: n.id });
    if (!valid(n.left, lo, n.val, n, "L")) { T.exit("left side failed → <code>and</code> stops here, return False", n); return false; }
    const b = valid(n.right, n.val, hi, n, "R");
    T.exit(`return ${b ? "True" : "False"}`, n);
    return b;
  }
  T.P("Every node must lie inside the (low, high) range inherited from <b>all</b> its ancestors. The range is written under each node");
  const ans = valid(root, -Infinity, Infinity, null, "");
  T.res.push(ans ? "True" : "False");
  T.P(`<span class="done">return ${ans ? "True" : "False"}</span>`);
  return T.frames;
}

registerTree("vb", buildValidBST);
