/* 108 — the middle is the root, then the same on each half. The tree grows on screen. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildSortedToBST(nums) {
  let root = null, nid = 0;
  const T = Tracer(() => [root]);
  function build(lo, hi, par, side) {
    T.ex = { lo, hi, mid: -1 };
    const fr = T.push(`build(${lo}, ${hi})`, []);
    T.P(`Call <code>build(${lo}, ${hi})</code>`, { cur: -1 });
    if (lo > hi) {
      T.P("<code>lo &gt; hi</code> → the range is empty, return None", { cur: -1, nul: par ? [par.id, side] : null });
      T.pop();
      return null;
    }
    const mid = (lo + hi) >> 1;
    T.ex = { lo, hi, mid };
    const node = mk(nums[mid], nid++);
    fr.ids = [node.id];
    if (par) par[side === "L" ? "left" : "right"] = node; else root = node;
    T.P(`mid = (${lo} + ${hi}) // 2 = ${mid} → <code>TreeNode(${nums[mid]})</code>${par ? ", the " + (side === "L" ? "left" : "right") + " child of " + par.val : ", the root"}`, { cur: node.id });
    build(lo, mid - 1, node, "L");
    build(mid + 1, hi, node, "R");
    T.ex = { lo, hi, mid };
    T.done.add(node.id);
    T.P(`both halves are built → return the node ${node.val}`, { cur: node.id });
    T.pop();
    return node;
  }
  T.P("<code>build(0, len(nums) - 1)</code>: the middle of the range becomes the root");
  build(0, nums.length - 1, null, "");
  T.ex = null;
  T.res.push(JSON.stringify(toList(root)));
  T.P(`<span class="done">return root → ${JSON.stringify(toList(root))}</span>`);
  return T.frames;
}

Loaders.sb = function () {
  if (!$("sb-input")) return;
  const nums = parseNums($("sb-input").value).map(Math.trunc).sort((a, b) => a - b).slice(0, 12);
  if (!nums.length) return;
  const strip = (f) => {
    $("sb-strip").innerHTML = nums.map((v, j) => {
      const e = f.ex, c = !e ? "" : j === e.mid ? "cur" : j >= e.lo && j <= e.hi ? "in" : "skip";
      return `<div class="nb ${c}">${v}<small>idx ${j}</small></div>`;
    }).join("");
  };
  Engine.init("sb", buildSortedToBST(nums), renderTree("sb", strip));
};
