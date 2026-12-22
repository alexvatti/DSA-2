/* 105 — the next preorder value is the root of the range; its inorder position splits left | right. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildFromPreIn(pre, ino) {
  let root = null, nid = 0, pi = 0;
  const idx = new Map(ino.map((v, i) => [v, i]));
  const T = Tracer(() => [root]);
  function build(lo, hi, par, side) {
    T.ex = { pi, lo, hi, mid: -1 };
    const fr = T.push(`build(${lo}, ${hi})`, []);
    T.P(`Call <code>build(${lo}, ${hi})</code>`, { cur: -1 });
    if (lo > hi) {
      T.P("<code>lo &gt; hi</code> → the range is empty, return None", { cur: -1, nul: par ? [par.id, side] : null });
      T.pop();
      return null;
    }
    const val = pre[pi++], mid = idx.get(val);
    T.ex = { pi, lo, hi, mid };
    const node = mk(val, nid++);
    fr.ids = [node.id];
    if (par) par[side === "L" ? "left" : "right"] = node; else root = node;
    T.P(`next preorder value = <b>${val}</b> → the root of this range. In inorder it sits at index ${mid}, so the left part is ${lo}..${mid - 1} and the right part is ${mid + 1}..${hi}`, { cur: node.id });
    build(lo, mid - 1, node, "L");        // left FIRST: preorder is node, left, right
    build(mid + 1, hi, node, "R");
    T.ex = { pi, lo, hi, mid };
    T.done.add(node.id);
    T.P(`both parts are built → return the node ${val}`, { cur: node.id });
    T.pop();
    return node;
  }
  T.ex = { pi: 0, lo: 0, hi: ino.length - 1, mid: -1 };
  T.P("<code>build(0, len(inorder) - 1)</code>: take the roots from preorder, split the ranges with inorder");
  build(0, ino.length - 1, null, "");
  T.ex = null;
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">return root → ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

Loaders.cp = function () {
  if (!$("cp-input")) return;
  const pre = parseNums($("cp-input").value).map(Math.trunc).slice(0, 10), ino = parseNums($("cp-input2").value).map(Math.trunc).slice(0, 10);
  const ok = pre.length && pre.length === ino.length && new Set(pre).size === pre.length && [...pre].sort((a, b) => a - b).join() === [...ino].sort((a, b) => a - b).join();
  if (!ok) {
    const T = Tracer(() => []);
    T.P("The two lists must hold the same <b>distinct</b> values (up to 10), one in preorder and one in inorder", { plain: true });
    Engine.init("cp", T.frames, renderTree("cp"));
    return;
  }
  const extra = (f) => {
    const e = f.ex;
    $("cp-strip").innerHTML = pre.map((v, j) => `<div class="nb ${!e ? "in" : j < e.pi ? "in" : j === e.pi ? "cur" : ""}">${v}<small>pre[${j}]</small></div>`).join("");
    $("cp-strip2").innerHTML = ino.map((v, j) => `<div class="nb ${!e ? "" : j === e.mid ? "cur" : j >= e.lo && j <= e.hi ? "in" : "skip"}">${v}<small>in[${j}]</small></div>`).join("");
  };
  Engine.init("cp", buildFromPreIn(pre, ino), renderTree("cp", extra));
};
