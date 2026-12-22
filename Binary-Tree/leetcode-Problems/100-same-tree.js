/* 100 — walk two trees together. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildSame(p, q) {
  const T = Tracer(() => [p, q]);
  T.labels = ["p", "q"];
  const v = (x) => (x ? x.val : "None");
  function same(a, b) {
    const label = `isSameTree(${v(a)}, ${v(b)})`, ids = [a, b].filter(Boolean).map((x) => x.id);
    T.push(label, ids);
    T.P(`Call <code>${label}</code>`, { cur: -1, hl: ids });
    let r;
    if (!a && !b) { T.P("both are None → same (True)"); r = true; }
    else if (!a || !b) { T.P("only one of them is None → different (False)", { cur: -1, hl: ids }); r = false; }
    else if (a.val !== b.val) { T.P(`${a.val} ≠ ${b.val} → different (False)`, { cur: -1, hl: ids }); r = false; }
    else {
      T.P(`${a.val} = ${b.val} → now the left pair must match <b>and</b> the right pair must match`, { cur: -1, hl: ids });
      r = same(a.left, b.left) && same(a.right, b.right);      // && stops at the first False
    }
    if (r) ids.forEach((i) => T.done.add(i));
    T.P(`return ${r ? "True" : "False"}`, { cur: -1, hl: r ? [] : ids });
    T.pop();
    return r;
  }
  T.P("Compare p and q one position at a time");
  const ans = same(p, q);
  T.res.push(ans ? "True" : "False");
  T.P(`<span class="done">return ${ans ? "True" : "False"}</span>`, { cur: -1 });
  return T.frames;
}

registerTree("st", buildSame);
