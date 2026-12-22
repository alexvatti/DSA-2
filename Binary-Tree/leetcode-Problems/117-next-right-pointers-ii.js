/* 117 — any tree: chain the children of each level with a tail pointer. Engine/Tracer/renderer: ../assets/shared.js */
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

function buildConnect2(root) {
  const T = Tracer(() => [root]);
  T.links = [];
  T.stackTitle = "🔎 pointers"; T.stackRow = true; T.sv = [];
  if (!root) { T.res.push("[]"); T.P("<code>root</code> is None → nothing to connect"); return T.frames; }
  const nextOf = new Map();
  const link = (a, b) => { nextOf.set(a.id, b); T.links.push([a.id, b.id]); };
  let head = root;
  while (head) {
    let first = null, tail = null;
    T.sv = [`head = ${head.val}`, "tail = dummy"];
    T.P(`New level. Walk it with <code>head</code>; a <code>dummy</code> node and a <code>tail</code> pointer chain the children of this level into the next level`, { cur: head.id });
    let h = head;
    while (h) {
      T.sv = [`head = ${h.val}`, `tail = ${tail ? tail.val : "dummy"}`];
      T.P(`<code>head = ${h.val}</code>`, { cur: h.id });
      for (const c of [h.left, h.right]) {
        if (!c) continue;
        if (tail) {
          link(tail, c);
          T.P(`<code>tail.next = ${c.val}</code>: ${tail.val} → ${c.val}`, { cur: h.id, hl: [tail.id, c.id] });
        } else {
          first = c;
          T.P(`first child of the next level: ${c.val} (this is <code>dummy.next</code>)`, { cur: h.id, hl: [c.id] });
        }
        tail = c;
      }
      h = nextOf.get(h.id) || null;
    }
    head = first;
  }
  T.sv = [];
  T.res.push(nextList(root));
  T.P(`<span class="done">return root. Next pointers, level by level: ${nextList(root)}</span>`);
  return T.frames;
}

registerTree("n2", buildConnect2);
