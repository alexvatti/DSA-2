/* 99 — inorder walk with prev; the drops give first and second; swap their values. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildRecover(root) {
  const T = Tracer(() => [root]);
  T.stackTitle = "🔎 variables"; T.stackRow = true;
  let first = null, second = null, prev = null;
  const vars = () => { T.sv = [`prev = ${prev ? prev.val : "None"}`, `first = ${first ? first.val : "None"}`, `second = ${second ? second.val : "None"}`]; };
  vars();
  function inorder(n, par, side) {
    T.enter(`inorder(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return</code>", n); return; }
    inorder(n.left, n, "L");
    vars();
    if (prev && prev.val > n.val) {
      if (!first) first = prev;
      second = n;
      vars();
      T.P(`visit ${n.val}: prev = ${prev.val} &gt; ${n.val} → the sorted order <b>drops</b> here. first = ${first.val} (set at the first drop only), second = ${n.val} (updated at every drop)`, { cur: n.id, hl: [prev.id, n.id] });
    } else {
      T.P(`visit ${n.val}: prev = ${prev ? prev.val : "None"} ≤ ${n.val} → the order is fine`, { cur: n.id });
    }
    prev = n;
    vars();
    inorder(n.right, n, "R");
    T.exit(`done with ${n.val}`, n);
  }
  T.P("An inorder walk of a BST must be increasing. Look for places where it goes <b>down</b>");
  inorder(root, null, "");
  if (first && second) {
    T.P(`Swap the values of first (${first.val}) and second (${second.val})`, { hl: [first.id, second.id] });
    const t = first.val; first.val = second.val; second.val = t;
    T.P("values swapped → the tree is a valid BST again", { hl: [first.id, second.id] });
  }
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">fixed tree: ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

registerTree("rb", buildRecover);
