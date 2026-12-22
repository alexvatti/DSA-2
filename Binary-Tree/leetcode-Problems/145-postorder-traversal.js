/* 145 — visit the node AFTER the two recursive calls. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildPostorder(root) {
  const T = Tracer(() => [root]);
  function dfs(n, par, side) {
    T.enter(`dfs(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return</code> — nothing here", n); return; }
    const visit = (why) => { T.res.push(n.val); T.P(`<b>visit</b> ${n.val} (${why}) → result = [${T.res}]`, { cur: n.id, hl: [n.id] }); };
    
    dfs(n.left, n, "L");
    
    dfs(n.right, n, "R");
    visit("both sides finished, so the node is last");
    T.exit(`done with ${n.val}, return`, n);
  }
  T.P("<code>result = []</code>. Walk the tree with <code>dfs(root)</code>");
  dfs(root, null, "");
  T.P(`<span class="done">return [${T.res}]</span>`);
  return T.frames;
}

registerTree("po", buildPostorder);
