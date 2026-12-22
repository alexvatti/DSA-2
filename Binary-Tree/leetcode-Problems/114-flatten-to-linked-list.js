/* 114 — in place: for each node, move the left subtree to the right and hook the old right subtree after its rightmost node. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildFlatten(root) {
  const T = Tracer(() => [root]);
  T.stackTitle = "🔎 pointers"; T.stackRow = true; T.sv = [];
  let node = root;
  T.P("Plan: for every node, slide its left subtree to the right side. The old right subtree is hooked after the <b>rightmost</b> node of that left subtree");
  while (node) {
    T.sv = [`node = ${node.val}`];
    T.P(`<code>node = ${node.val}</code>`, { cur: node.id });
    if (node.left) {
      let rm = node.left;
      T.sv = [`node = ${node.val}`, `rightmost = ${rm.val}`];
      T.P(`${node.val} has a left subtree. Find the <b>rightmost</b> node of that subtree, starting at ${rm.val}`, { cur: node.id, hl: [rm.id] });
      while (rm.right) {
        rm = rm.right;
        T.sv = [`node = ${node.val}`, `rightmost = ${rm.val}`];
        T.P(`go right → rightmost = ${rm.val}`, { cur: node.id, hl: [rm.id] });
      }
      rm.right = node.right;
      T.P(`<code>rightmost.right = node.right</code>: the old right subtree now hangs after ${rm.val}`, { cur: node.id, hl: [rm.id] });
      node.right = node.left;
      node.left = null;
      T.P("<code>node.right = node.left</code> and <code>node.left = None</code>: the left subtree now sits on the right", { cur: node.id });
    } else {
      T.P(`${node.val} has no left child → nothing to move`, { cur: node.id });
    }
    node = node.right;
  }
  T.sv = ["node = None"];
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">node is None → done. The tree is a chain: ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

registerTree("fl", buildFlatten);
