/* 110 — height(node) returns -1 as soon as something is unbalanced. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildBalanced(root) {
  const T = Tracer(() => [root]);
  function height(n, par, side) {
    T.enter(`height(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return 0</code>", n); return 0; }
    const l = height(n.left, n, "L");
    if (l === -1) { T.ann[n.id] = "✗"; T.exit("left side is unbalanced → return -1 (stop early)", n); return -1; }
    const r = height(n.right, n, "R");
    if (r === -1) { T.ann[n.id] = "✗"; T.exit("right side is unbalanced → return -1 (stop early)", n); return -1; }
    if (Math.abs(l - r) > 1) {
      T.ann[n.id] = "✗";
      T.P(`|${l} − ${r}| = ${Math.abs(l - r)} &gt; 1 → <b>not balanced at ${n.val}</b>`, { cur: n.id, hl: [n.id] });
      T.exit("return -1", n);
      return -1;
    }
    const v = 1 + Math.max(l, r);
    T.ann[n.id] = v;
    T.exit(`|${l} − ${r}| ≤ 1 → return 1 + max(${l}, ${r}) = <span class="num">${v}</span>`, n);
    return v;
  }
  T.P("height() returns the height, or <b>-1</b> if the subtree is not balanced");
  const h = height(root, null, "");
  T.res.push(h !== -1 ? "True" : "False");
  T.P(`<span class="done">return height(root) != -1 → ${h !== -1 ? "True" : "False"}</span>`);
  return T.frames;
}

registerTree("bl", buildBalanced);
