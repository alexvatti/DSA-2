/* 104 — depth(node) = 1 + max(depth(left), depth(right)). Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildMaxDepth(root) {
  const T = Tracer(() => [root]);
  function depth(n, par, side) {
    T.enter(`maxDepth(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not root: return 0</code>", n); return 0; }
    const l = depth(n.left, n, "L"), r = depth(n.right, n, "R"), v = 1 + Math.max(l, r);
    T.ann[n.id] = v;
    T.exit(`return 1 + max(${l}, ${r}) = <span class="num">${v}</span>`, n);
    return v;
  }
  T.P("Ask every node: how deep is the tree below me? The answer is written under the node");
  const ans = depth(root, null, "");
  T.res.push(ans);
  T.P(`<span class="done">return ${ans}</span>`);
  return T.frames;
}

registerTree("md", buildMaxDepth);
