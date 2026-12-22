/* 116 — perfect tree: use the next pointers of one level to connect the level below. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function nextList(root) {            // LeetCode's serialization: level by level, # at the end of each level
  const out = [];
  let lvl = root ? [root] : [];
  while (lvl.length) {
    lvl.forEach((n) => out.push(n.val));
    out.push("#");
    const nx = [];
    lvl.forEach((n) => { if (n.left) nx.push(n.left); if (n.right) nx.push(n.right); });
    lvl = nx;
  }
  return `[${out.join(",")}]`;
}

function buildConnect(root) {
  const T = Tracer(() => [root]);
  T.links = [];
  T.stackTitle = "🔎 pointers"; T.stackRow = true; T.sv = [];
  if (!root) { T.res.push("[]"); T.P("<code>root</code> is None → nothing to connect"); return T.frames; }
  const nextOf = new Map();
  const link = (a, b) => { nextOf.set(a.id, b); T.links.push([a.id, b.id]); };
  let leftmost = root;
  while (leftmost && leftmost.left) {
    T.sv = [`leftmost = ${leftmost.val}`];
    T.P(`New level. <code>leftmost = ${leftmost.val}</code>. Walk along this level with <code>head</code>, using the next pointers that already exist`, { cur: leftmost.id });
    let head = leftmost;
    while (head) {
      T.sv = [`leftmost = ${leftmost.val}`, `head = ${head.val}`];
      T.P(`<code>head = ${head.val}</code>`, { cur: head.id });
      if (head.left && head.right) {
        link(head.left, head.right);
        T.P(`<code>head.left.next = head.right</code>: ${head.left.val} → ${head.right.val} (inside one parent)`, { cur: head.id, hl: [head.left.id, head.right.id] });
        const nx = nextOf.get(head.id);
        if (nx && nx.left) {
          link(head.right, nx.left);
          T.P(`<code>head.right.next = head.next.left</code>: ${head.right.val} → ${nx.left.val} (across two parents)`, { cur: head.id, hl: [head.right.id, nx.left.id] });
        }
      }
      head = nextOf.get(head.id) || null;
    }
    leftmost = leftmost.left;
  }
  T.sv = [];
  T.res.push(nextList(root));
  T.P(`<span class="done">return root. Next pointers, level by level: ${nextList(root)}</span>`);
  return T.frames;
}

registerTree("n1", buildConnect);
