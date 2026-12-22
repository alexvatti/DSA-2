/* 257 — carry the path string down; save it at each leaf. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildPaths(root) {
  const T = Tracer(() => [root]);
  function dfs(n, path, par, side) {
    T.enter(`dfs(${n ? n.val : "None"}, "${path}")`, n, par, side);
    if (!n) { T.exit("<code>if not node: return</code>", n); return; }
    const p = path + n.val;
    T.ann[n.id] = p;
    T.P(`<code>path += str(${n.val})</code> → "${p}"`, { cur: n.id });
    if (!n.left && !n.right) {
      T.res.push(`"${p}"`);
      T.P(`${n.val} is a <b>leaf</b> → save the path "${p}"`, { cur: n.id, hl: [n.id] });
      T.exit("return", n);
      return;
    }
    dfs(n.left, p + "->", n, "L");
    dfs(n.right, p + "->", n, "R");
    T.exit(`both sides done, return`, n);
  }
  T.P('<code>result = []</code>. <code>dfs(root, "")</code> builds the path as it goes down');
  dfs(root, "", null, "");
  T.P(`<span class="done">return [${T.res}]</span>`);
  return T.frames;
}

registerTree("bp", buildPaths);
