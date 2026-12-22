/* 112 — subtract on the way down; at a leaf compare. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildPathSum(root, q, target) {
  const T = Tracer(() => [root]);
  function has(n, t, par, side) {
    T.enter(`hasPathSum(${n ? n.val : "None"}, ${t})`, n, par, side);
    if (!n) { T.exit("<code>if not root: return False</code>", n); return false; }
    T.ann[n.id] = `need ${t}`;
    if (!n.left && !n.right) {
      const ok = t === n.val;
      T.P(`${n.val} is a <b>leaf</b>: is ${t} == ${n.val}? ${ok ? "Yes → True" : "No → False"}`, { cur: n.id, hl: [n.id] });
      T.exit(`return ${ok ? "True" : "False"}`, n);
      return ok;
    }
    const rem = t - n.val;
    T.P(`remaining = ${t} − ${n.val} = <span class="num">${rem}</span>`, { cur: n.id });
    if (has(n.left, rem, n, "L")) { T.exit("the left side found a path → <code>or</code> stops here, return True", n); return true; }
    const b = has(n.right, rem, n, "R");
    T.exit(`left said False, right said ${b ? "True" : "False"} → return ${b ? "True" : "False"}`, n);
    return b;
  }
  T.P(`Is there a root-to-leaf path with sum <span class="num">${target}</span>? The number under each node is how much is still needed`);
  const ans = has(root, target, null, "");
  T.res.push(ans ? "True" : "False");
  T.P(`<span class="done">return ${ans ? "True" : "False"}</span>`);
  return T.frames;
}

registerTree("ps", buildPathSum);
