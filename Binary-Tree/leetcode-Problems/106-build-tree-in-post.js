/* 106 — the LAST postorder value is the root; read postorder backwards, so build the RIGHT side first. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildFromInPost(ino, post) {
  let root = null, nid = 0, pi = post.length - 1;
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
    const val = post[pi--], mid = idx.get(val);
    T.ex = { pi, lo, hi, mid };
    const node = mk(val, nid++);
    fr.ids = [node.id];
    if (par) par[side === "L" ? "left" : "right"] = node; else root = node;
    T.P(`<code>postorder.pop()</code> = <b>${val}</b> → the root of this range. In inorder it sits at index ${mid}: left part ${lo}..${mid - 1}, right part ${mid + 1}..${hi}`, { cur: node.id });
    build(mid + 1, hi, node, "R");        // right FIRST: postorder backwards is node, right, left
    build(lo, mid - 1, node, "L");
    T.ex = { pi, lo, hi, mid };
    T.done.add(node.id);
    T.P(`both parts are built → return the node ${val}`, { cur: node.id });
    T.pop();
    return node;
  }
  T.ex = { pi, lo: 0, hi: ino.length - 1, mid: -1 };
  T.P("<code>build(0, len(inorder) - 1)</code>: pop roots from the END of postorder, split the ranges with inorder");
  build(0, ino.length - 1, null, "");
  T.ex = null;
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">return root → ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

Loaders.ci = function () {
  if (!$("ci-input")) return;
  const ino = parseNums($("ci-input").value).map(Math.trunc).slice(0, 10), post = parseNums($("ci-input2").value).map(Math.trunc).slice(0, 10);
  const ok = ino.length && ino.length === post.length && new Set(ino).size === ino.length && [...ino].sort((a, b) => a - b).join() === [...post].sort((a, b) => a - b).join();
  if (!ok) {
    const T = Tracer(() => []);
    T.P("The two lists must hold the same <b>distinct</b> values (up to 10), one in inorder and one in postorder", { plain: true });
    Engine.init("ci", T.frames, renderTree("ci"));
    return;
  }
  const extra = (f) => {
    const e = f.ex;
    $("ci-strip").innerHTML = ino.map((v, j) => `<div class="nb ${!e ? "" : j === e.mid ? "cur" : j >= e.lo && j <= e.hi ? "in" : "skip"}">${v}<small>in[${j}]</small></div>`).join("");
    $("ci-strip2").innerHTML = post.map((v, j) => `<div class="nb ${!e ? "in" : j > e.pi ? "in" : j === e.pi ? "cur" : ""}">${v}<small>post[${j}]</small></div>`).join("");
  };
  Engine.init("ci", buildFromInPost(ino, post), renderTree("ci", extra));
};
