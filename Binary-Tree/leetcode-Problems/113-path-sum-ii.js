/* 113 — one shared path list: append going down, save a copy at a matching leaf, pop going back up. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildPathSum2(root, q, target) {
  const T = Tracer(() => [root]);
  const path = [], result = [];
  function dfs(n, rem, par, side) {
    T.enter(`dfs(${n ? n.val : "None"}, ${rem})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return</code>", n); return; }
    path.push(n.val);
    rem -= n.val;
    T.ann[n.id] = `rem ${rem}`;
    T.P(`<code>path.append(${n.val})</code> → path = [${path}], remaining = ${rem}`, { cur: n.id });
    if (!n.left && !n.right) {
      if (rem === 0) {
        result.push(path.slice());
        T.res.push(`[${path}]`);
        T.P(`leaf and remaining = 0 → save a <b>copy</b> of the path: [${path}]`, { cur: n.id, hl: [n.id] });
      } else {
        T.P(`leaf, but remaining = ${rem} ≠ 0 → not a match`, { cur: n.id });
      }
    }
    dfs(n.left, rem, n, "L");
    dfs(n.right, rem, n, "R");
    path.pop();
    T.P(`<code>path.pop()</code> → path = [${path}] (backtrack: undo the choice)`, { cur: n.id });
    T.exit(`return from dfs(${n.val})`, n);
  }
  T.P(`Find every root-to-leaf path with sum <span class="num">${target}</span>. The number under a node is what is still needed after it`);
  dfs(root, target, null, "");
  T.P(`<span class="done">return ${JSON.stringify(result)}</span>`);
  return T.frames;
}

registerTree("p2", buildPathSum2);
