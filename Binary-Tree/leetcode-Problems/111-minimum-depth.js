/* 111 — shortest path to a LEAF: a missing child must be skipped, not counted as 0. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildMinDepth(root) {
  const T = Tracer(() => [root]);
  function md(n, par, side) {
    T.enter(`minDepth(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not root: return 0</code>", n); return 0; }
    let v;
    if (!n.left) {
      T.P(`${n.val} has <b>no left child</b> → only the right side can reach a leaf: <code>1 + minDepth(right)</code>`, { cur: n.id, hl: [n.id] });
      v = 1 + md(n.right, n, "R");
    } else if (!n.right) {
      T.P(`${n.val} has <b>no right child</b> → only the left side can reach a leaf: <code>1 + minDepth(left)</code>`, { cur: n.id, hl: [n.id] });
      v = 1 + md(n.left, n, "L");
    } else {
      const l = md(n.left, n, "L"), r = md(n.right, n, "R");
      v = 1 + Math.min(l, r);
      T.ann[n.id] = v;
      T.exit(`return 1 + min(${l}, ${r}) = <span class="num">${v}</span>`, n);
      return v;
    }
    T.ann[n.id] = v;
    T.exit(`return <span class="num">${v}</span>`, n);
    return v;
  }
  T.P("Shortest path from the root to a <b>leaf</b> (a node with no children)");
  const ans = md(root, null, "");
  T.res.push(ans);
  T.P(`<span class="done">return ${ans}</span>`);
  return T.frames;
}

registerTree("mn", buildMinDepth);
