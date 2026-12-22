/* 226 — invert both sides, then swap the children. The tree on screen really changes. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildInvert(root) {
  const T = Tracer(() => [root]);
  function inv(n, par, side) {
    T.enter(`invertTree(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not root: return None</code>", n); return null; }
    const r = inv(n.right, n, "R"), l = inv(n.left, n, "L");   // Python evaluates the right call first
    n.left = r;
    n.right = l;
    T.P(`both subtrees are inverted → swap the children of ${n.val}: left ↔ right`, { cur: n.id, hl: [n.id] });
    T.exit(`return ${n.val}`, n);
    return n;
  }
  T.P("Invert the right and left subtrees, then put them back swapped");
  inv(root, null, "");
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">return the root → ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

registerTree("iv", buildInvert);
