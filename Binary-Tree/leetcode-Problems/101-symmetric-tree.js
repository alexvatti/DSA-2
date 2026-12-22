/* 101 — compare mirror positions: a.left with b.right, a.right with b.left. Engine/Tracer/renderer: ../assets/shared.js */
"use strict";

function buildSymmetric(root) {
  const T = Tracer(() => [root]);
  const v = (x) => (x ? x.val : "None");
  function mirror(a, b) {
    const label = `mirror(${v(a)}, ${v(b)})`, ids = [a, b].filter(Boolean).map((x) => x.id);
    T.push(label, ids);
    T.P(`Call <code>${label}</code>`, { cur: -1, hl: ids });
    let r;
    if (!a && !b) { T.P("both are None → mirror images (True)"); r = true; }
    else if (!a || !b) { T.P("only one is None → not a mirror (False)", { cur: -1, hl: ids }); r = false; }
    else if (a.val !== b.val) { T.P(`${a.val} ≠ ${b.val} → not a mirror (False)`, { cur: -1, hl: ids }); r = false; }
    else {
      T.P(`${a.val} = ${b.val} → compare the <b>outer</b> pair (a.left, b.right) and the <b>inner</b> pair (a.right, b.left)`, { cur: -1, hl: ids });
      r = mirror(a.left, b.right) && mirror(a.right, b.left);
    }
    if (r) ids.forEach((i) => T.done.add(i));
    T.P(`return ${r ? "True" : "False"}`, { cur: -1, hl: r ? [] : ids });
    T.pop();
    return r;
  }
  T.P("A tree is symmetric if its left subtree is the mirror of its right subtree");
  const ans = root ? mirror(root.left, root.right) : true;
  T.res.push(ans ? "True" : "False");
  T.P(`<span class="done">return ${ans ? "True" : "False"}</span>`, { cur: -1 });
  return T.frames;
}

registerTree("sy", buildSymmetric);
