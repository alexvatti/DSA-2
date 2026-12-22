/* Concept visualizers: explore (tree words), build (tree in code), size (recursion), order (pre/in/post), bfs (level order), bs (BST).
   One file shared by all concept pages; each loader does nothing if its inputs are not on the page. */
"use strict";

const Ctx = { od: { mode: "pre" }, bs: { root: null, nid: 100 }, ex: null, exSel: 0 };
const reg = (key, fn) => { Loaders[key] = function () { if ($(key + "-input")) fn(); }; };

/* ---------- 1. tree words: click a node ---------- */
function exDraw() {
  const root = Ctx.ex, id = Ctx.exSel, info = new Map();
  (function walk(n, par, d) { if (!n) return; info.set(n.id, { n, par, d }); walk(n.left, n, d + 1); walk(n.right, n, d + 1); })(root, null, 0);
  const ht = (n) => (n ? 1 + Math.max(ht(n.left), ht(n.right)) : -1);
  const size = (n) => (n ? 1 + size(n.left) + size(n.right) : 0);
  const all = [...info.values()], n = all.length, leaves = all.filter((x) => !x.n.left && !x.n.right).length;
  let msg = "Empty tree: <code>root = None</code>";
  let f = { roots: [], cur: -1, hl: [], done: [], path: [], ann: {}, nul: null, stack: [], res: [], msg, plain: true };
  if (root) {
    const { n: nd, par, d } = info.get(id), kids = [nd.left, nd.right].filter(Boolean);
    const sib = par ? (par.left === nd ? par.right : par.left) : null;
    const type = !par ? (kids.length ? "the <b>root</b> (also an internal node)" : "the root and a leaf") : kids.length ? "an <b>internal</b> node" : "a <b>leaf</b>";
    msg = `Node <b>${nd.val}</b> is ${type}.<br>Parent: ${par ? par.val : "none"} · Children: ${kids.length ? kids.map((k) => k.val).join(", ") : "none"} · Sibling: ${sib ? sib.val : "none"}<br>` +
      `Depth = <b>${d}</b> (edges from the root) · Height of this node = <b>${ht(nd)}</b> (edges down to its deepest leaf) · Subtree size = ${size(nd)}<br>` +
      `Whole tree: n = ${n}, edges = ${n - 1}, leaves = ${leaves}, internal = ${n - leaves}, height = ${ht(root)}, levels = ${ht(root) + 1}`;
    f = { roots: [root], cur: id, hl: par ? [par.id] : [], done: kids.map((k) => k.id), path: [], ann: {}, nul: null, stack: [], res: [], msg, plain: true };
  } else f.msg = msg;
  renderTree("ex")(f, 0, 1);
}
reg("ex", () => { Ctx.ex = parseTree($("ex-input").value); Ctx.exSel = 0; exDraw(); });
document.addEventListener("click", (e) => {
  const g = e.target.closest && e.target.closest("#ex-tree [data-id]");
  if (g) { Ctx.exSel = +g.dataset.id; exDraw(); }
});

/* ---------- 2. tree in code: LeetCode list -> tree, with a queue ---------- */
function buildFromList(text) {
  const vals = parseVals(text);
  let root = null, id = 0;
  const T = Tracer(() => [root]);
  T.stackTitle = "📬 queue (front on the left)"; T.stackRow = true; T.sv = [];
  if (!vals.length || vals[0] === null) { T.P("The list is empty or starts with <code>null</code> → the tree is empty: <code>root = None</code>"); return T.frames; }
  T.P(`values = [${vals.map((v) => (v === null ? "null" : v)).join(", ")}]. The first value is the root, then every node takes the <b>next two values</b> as its left and right child`);
  root = mk(vals[0], id++);
  const q = [root];
  T.sv = q.map((x) => x.val);
  T.P(`First value ${root.val} → <code>root = TreeNode(${root.val})</code>. Put it in the queue`, { cur: root.id });
  let i = 1;
  while (q.length && i < vals.length) {
    const n = q.shift();
    T.sv = q.map((x) => x.val);
    T.P(`Take <b>${n.val}</b> out of the queue. The next two values are its left and right child`, { cur: n.id });
    for (const side of ["left", "right"]) {
      if (i >= vals.length) break;
      const v = vals[i++];
      if (v === null || id >= 15) {
        T.P(`value #${i - 1} is <code>null</code> → ${n.val} has no ${side} child`, { cur: n.id, nul: [n.id, side === "left" ? "L" : "R"] });
      } else {
        const c = mk(v, id++);
        n[side] = c; q.push(c);
        T.sv = q.map((x) => x.val);
        T.P(`value #${i - 1} = ${v} → a new node, the ${side} child of ${n.val}. Add it to the queue`, { cur: c.id, hl: [n.id] });
      }
    }
  }
  T.sv = q.map((x) => x.val);
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">The queue is empty or the values ran out → the tree is built</span>`);
  return T.frames;
}
reg("bd", () => Engine.init("bd", buildFromList($("bd-input").value), renderTree("bd")));

/* ---------- 3. recursion pattern: size(node) = 1 + size(left) + size(right) ---------- */
function buildSize(root) {
  const T = Tracer(() => [root]);
  function size(n, par, side) {
    T.enter(`size(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<b>1. base case</b>: <code>if not node: return 0</code>", n); return 0; }
    const l = size(n.left, n, "L"), r = size(n.right, n, "R"), v = 1 + l + r;
    T.ann[n.id] = v;
    T.exit(`<b>4. combine</b>: 1 + ${l} + ${r} = <span class="num">${v}</span>`, n);
    return v;
  }
  T.P("size(node) = number of nodes in the tree below and including this node. The answer is written under each node when it returns");
  const ans = size(root, null, "");
  T.res.push(ans);
  T.P(`<span class="done">return ${ans}</span>`);
  return T.frames;
}
reg("rc", () => Engine.init("rc", buildSize(parseTree($("rc-input").value)), renderTree("rc")));

/* ---------- 4. preorder / inorder / postorder ---------- */
function buildOrder(root, mode) {
  const T = Tracer(() => [root]);
  function dfs(n, par, side) {
    T.enter(`dfs(${n ? n.val : "None"})`, n, par, side);
    if (!n) { T.exit("<code>if not node: return</code> — nothing here", n); return; }
    const visit = (why) => { T.res.push(n.val); T.P(`<b>visit</b> ${n.val} (${why}) → result = [${T.res}]`, { cur: n.id, hl: [n.id] }); };
    if (mode === "pre") visit("first, before both sides");
    dfs(n.left, n, "L");
    if (mode === "in") visit("left side finished, now the node");
    dfs(n.right, n, "R");
    if (mode === "post") visit("both sides finished, so the node is last");
    T.exit(`done with ${n.val}, return`, n);
  }
  const names = { pre: "Preorder: node, left, right", in: "Inorder: left, node, right", post: "Postorder: left, right, node" };
  T.P(`<b>${names[mode]}</b>. The only difference between the three is where the <code>visit</code> line sits`);
  dfs(root, null, "");
  T.P(`<span class="done">return [${T.res}]</span>`);
  return T.frames;
}
reg("od", () => Engine.init("od", buildOrder(parseTree($("od-input").value), Ctx.od.mode), renderTree("od")));
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  Ctx.od.mode = b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === b));
  Loaders.od();
}));

/* ---------- 5. BFS level order with a queue ---------- */
function buildBFS(root) {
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
    out.push(level); T.res.push(`[${level}]`);
    T.P(`Level ${lvl} finished → result = ${JSON.stringify(out)}`);
    lvl++;
  }
  T.sv = [];
  T.P(`<span class="done">The queue is empty → return ${JSON.stringify(out)}</span>`);
  return T.frames;
}
reg("bf", () => Engine.init("bf", buildBFS(parseTree($("bf-input").value)), renderTree("bf")));

/* ---------- 6. BST: search, insert, inorder (the tree persists between operations) ---------- */
function bstSearch(x) {
  const T = Tracer(() => [Ctx.bs.root]);
  function s(n, par, side) {
    T.enter(`search(${n ? n.val : "None"}, ${x})`, n, par, side);
    if (!n) { T.exit(`reached <b>None</b> → ${x} is not in the tree`, n); return null; }
    if (x === n.val) { T.P(`${x} == ${n.val} → <b>found it</b>`, { cur: n.id, hl: [n.id] }); T.exit("return this node", n); return n; }
    const left = x < n.val;
    T.P(`${x} ${left ? "&lt;" : "&gt;"} ${n.val} → ${left ? "everything on the right is bigger, so go <b>left</b>" : "everything on the left is smaller, so go <b>right</b>"}`, { cur: n.id });
    const r = left ? s(n.left, n, "L") : s(n.right, n, "R");
    T.exit("return what the child returned", n);
    return r;
  }
  T.P(`Search for <b>${x}</b>: compare, then go to <b>one</b> side only`);
  const r = s(Ctx.bs.root, null, "");
  T.res.push(r ? "found" : "not found");
  T.P(`<span class="done">${r ? "found" : "not found"}</span>`);
  return T.frames;
}
function bstInsert(x) {
  const T = Tracer(() => [Ctx.bs.root]);
  let created = null;
  function ins(n, par, side) {
    T.enter(`insert(${n ? n.val : "None"}, ${x})`, n, par, side);
    if (!n) {
      const c = mk(x, Ctx.bs.nid++); created = c;
      T.P(`reached <b>None</b> → create <code>TreeNode(${x})</code> here`, { nul: par ? [par.id, side] : null });
      T.exit(`return the new node ${x}`, c);
      return c;
    }
    if (x === n.val) { T.exit(`${x} is already in the tree → nothing to do`, n); return n; }
    const left = x < n.val;
    T.P(`${x} ${left ? "&lt;" : "&gt;"} ${n.val} → go ${left ? "left" : "right"}`, { cur: n.id });
    if (left) n.left = ins(n.left, n, "L"); else n.right = ins(n.right, n, "R");
    if (created && (n.left === created || n.right === created)) {
      T.P(`<code>node.${left ? "left" : "right"} = </code> the new node → ${x} is now the ${left ? "left" : "right"} child of ${n.val}`, { cur: created.id, hl: [created.id] });
      created = null;
    }
    T.exit(`return ${n.val}`, n);
    return n;
  }
  T.P(`Insert <b>${x}</b>: walk down like a search; the first empty spot is where it belongs`);
  Ctx.bs.root = ins(Ctx.bs.root, null, "");
  T.res.push(`inserted ${x}`);
  T.P(`<span class="done">${x} is in the tree</span>`);
  return T.frames;
}
reg("bs", () => {
  Ctx.bs.root = parseTree($("bs-input").value); Ctx.bs.nid = 100;
  const T = Tracer(() => [Ctx.bs.root]);
  T.P("BST loaded. Left side smaller, right side bigger, at every node. Try Search, Insert or Inorder", { plain: true });
  Engine.init("bs", T.frames, renderTree("bs"));
});
document.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => {
  if (!$("bs-x")) return;
  const op = b.dataset.op, v = parseInt($("bs-x").value, 10);
  let frames;
  if (op === "inorder") frames = buildOrder(Ctx.bs.root, "in");
  else if (Number.isNaN(v)) return;
  else frames = op === "search" ? bstSearch(v) : bstInsert(v);
  Engine.init("bs", frames, renderTree("bs"));
}));
