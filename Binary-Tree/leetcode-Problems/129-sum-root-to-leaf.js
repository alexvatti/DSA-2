/* 129 — carry current = current * 10 + val down; add the finished numbers at the leaves. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildSumNumbers(root) {
  const T = Tracer(() => [root]);
  function dfs(n, cur, par, side) {
    T.enter(`dfs(${n ? n.val : "None"}, ${cur})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return 0</code>", n); return 0; }
    const c = cur * 10 + n.val;
    T.ann[n.id] = c;
    T.P(`current = ${cur} × 10 + ${n.val} = <span class="num">${c}</span>`, { cur: n.id });
    if (!n.left && !n.right) {
      T.P(`${n.val} is a <b>leaf</b> → the number ${c} is complete`, { cur: n.id, hl: [n.id] });
      T.exit(`return ${c}`, n);
      return c;
    }
    const l = dfs(n.left, c, n, "L"), r = dfs(n.right, c, n, "R");
    T.exit(`return ${l} + ${r} = <span class="num">${l + r}</span>`, n);
    return l + r;
  }
  T.P("Going down one level adds a digit: current = current × 10 + value. The number so far is written under each node");
  const ans = dfs(root, 0, null, "");
  T.res.push(ans);
  T.P(`<span class="done">return ${ans}</span>`);
  return T.frames;
}

registerTree("sr", buildSumNumbers);
