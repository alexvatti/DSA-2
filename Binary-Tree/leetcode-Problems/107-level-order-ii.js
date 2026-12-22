/* 107 — level order, then reverse the list of levels. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildLevelOrderII(root) {
  const T = Tracer(() => [root]);
  T.stackTitle = "📬 queue (front on the left)"; T.stackRow = true; T.sv = [];
  if (!root) { T.res.push("[]"); T.P("<code>if not root: return []</code>"); return T.frames; }
  const q = [root], out = [];
  T.sv = q.map((x) => x.val);
  T.P("<code>queue = deque([root])</code>", { cur: root.id });
  let lvl = 0;
  while (q.length) {
    const size = q.length, level = [];
    T.P(`<b>Level ${lvl}</b>: the queue holds ${size} node${size > 1 ? "s" : ""} → process exactly ${size}`);
    for (let s = 0; s < size; s++) {
      const n = q.shift();
      level.push(n.val); T.done.add(n.id); T.sv = q.map((x) => x.val);
      T.P(`<code>popleft()</code> → ${n.val}. level = [${level}]`, { cur: n.id });
      for (const c of [n.left, n.right]) if (c) { q.push(c); T.sv = q.map((x) => x.val); T.P(`push the child ${c.val} to the back of the queue`, { cur: n.id, hl: [c.id] }); }
    }
    
    out.push(level);
    T.res.push(`[${level}]`);
    T.P(`Level ${lvl} finished → result = ${JSON.stringify(out)}`);
    lvl++;
  }
  out.reverse(); T.res.length = 0; out.forEach((l) => T.res.push(`[${l}]`)); T.P("<code>return result[::-1]</code>: the same levels, last level first");
  T.sv = [];
  T.P(`<span class="done">The queue is empty → return ${JSON.stringify(out)}</span>`);
  return T.frames;
}

registerTree("l2", buildLevelOrderII);
