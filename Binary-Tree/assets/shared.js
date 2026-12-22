/* ============================================================
   Binary Tree — Visual Playground  (script.js)
   ------------------------------------------------------------
   Each problem builds an array of "frames". A frame is a snapshot
   (tree snapshot + call stack + what to highlight + an explanation line).
   The tiny Engine renders frames and supports prev/next/play/reset.
   ============================================================ */



/* ---------------- Helpers ---------------- */
function parseNums(str) {
  return str
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "")
    .map(Number)
    .filter((n) => !Number.isNaN(n));
}

function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
}

/* ============================================================
   Generic engine: stores frames per visualizer and renders them
   ============================================================ */
const Engine = {
  state: {}, // vis -> { frames, idx, timer, render }

  init(vis, frames, renderFn) {
    this.stop(vis);
    this.state[vis] = { frames, idx: 0, timer: null, render: renderFn };
    this.show(vis, 0);
  },

  show(vis, idx) {
    const s = this.state[vis];
    if (!s) return;
    s.idx = Math.max(0, Math.min(idx, s.frames.length - 1));
    s.render(s.frames[s.idx], s.idx, s.frames.length);
  },

  next(vis) {
    const s = this.state[vis];
    if (!s) return;
    if (s.idx >= s.frames.length - 1) { this.stop(vis); return; }
    this.show(vis, s.idx + 1);
  },

  prev(vis) {
    const s = this.state[vis];
    if (!s) return;
    this.show(vis, s.idx - 1);
  },

  play(vis) {
    const s = this.state[vis];
    if (!s) return;
    this.stop(vis);
    s.timer = setInterval(() => {
      if (s.idx >= s.frames.length - 1) { this.stop(vis); return; }
      this.next(vis);
    }, 900);
  },

  stop(vis) {
    const s = this.state[vis];
    if (s && s.timer) { clearInterval(s.timer); s.timer = null; }
  },

  reset(vis) {
    this.stop(vis);
    this.show(vis, 0);
  },
};


const $ = (id) => document.getElementById(id);
const ord = (n) => n + (["th","st","nd","rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : Math.min(n % 10, 4) % 4] || "th");

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---------------- Tiny Python syntax highlighter ---------------- */
function highlightPython() {
  const re = /(#.*)|\b(import|from|class|def|for|in|if|elif|else|while|return|continue|not|and|or|None|True|False|is)\b|\b(\d+)\b|\b(len|range|max|min|abs|str|isinstance|append|popleft|deque)\b/g;
  document.querySelectorAll("code[data-py]").forEach((c) => {
    c.innerHTML = esc(c.textContent)
      .replace(re, (m, cm, kw, nm, fn) =>
        cm ? `<span class="cm">${cm}</span>` :
        kw ? `<span class="kw">${kw}</span>` :
        nm ? `<span class="nm">${nm}</span>` :
        `<span class="fn">${fn}</span>`)
      .replace(/(<span class="kw">def<\/span> )(\w+)/g, '$1<span class="fn">$2</span>');
  });
}


/* ============================================================
   Binary tree helpers
   ============================================================ */
const Loaders = {};   // each page registers its own: Loaders.xx = function () {...}
const mk = (v, id) => ({ val: v, id, left: null, right: null });

/* "3,9,20,null,null,15,7"  ->  list of numbers / null (LeetCode level-order format) */
function parseVals(text) {
  return String(text).replace(/[\[\]\s"']/g, "").split(",").filter((x) => x !== "").slice(0, 31)
    .map((x) => (/^(null|none|n|#)$/i.test(x) || Number.isNaN(parseInt(x, 10)) ? null : parseInt(x, 10)));
}
/* build the tree the way LeetCode does: a queue, two values per node (max 15 nodes) */
function parseTree(text, idStart = 0) {
  const vals = parseVals(text);
  if (!vals.length || vals[0] === null) return null;
  let id = idStart, count = 1, i = 1;
  const root = mk(vals[0], id++), q = [root];
  while (q.length && i < vals.length) {
    const n = q.shift();
    for (const side of ["left", "right"]) {
      if (i >= vals.length) break;
      const v = vals[i++];
      if (v !== null && count < 15) { n[side] = mk(v, id++); q.push(n[side]); count++; }
    }
  }
  return root;
}
const cloneTree = (n) => (n ? { val: n.val, id: n.id, left: cloneTree(n.left), right: cloneTree(n.right) } : null);
function toList(root) {          // back to LeetCode level-order list
  if (!root) return [];
  const out = [], q = [root];
  while (q.length) { const n = q.shift(); if (n) { out.push(n.val); q.push(n.left, n.right); } else out.push(null); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/* x = position in an inorder walk, y = depth: a tidy layout for any shape */
function layoutRoots(roots) {
  let x = 0, maxD = 0;
  const nodes = [], offs = [];
  roots.forEach((r) => {
    const start = x;
    (function go(n, d) { if (!n) return; go(n.left, d + 1); n.x = x++; n.y = d; if (d > maxD) maxD = d; nodes.push(n); go(n.right, d + 1); })(r, 0);
    offs.push([start, x - 1]);
    x += 1;
  });
  return { nodes, offs, count: x, maxD };
}

/* ============================================================
   Tracer: records one frame per step of a recursive solution
   ============================================================ */
function Tracer(getRoots) {
  const frames = [], stack = [], done = new Set(), res = [], ann = {};
  let cur = -1, lastNul = null;
  const o = {};
  const snap = (msg, x = {}) => frames.push({
    msg, roots: getRoots().filter(Boolean).map(cloneTree),
    cur: x.cur !== undefined ? x.cur : cur, hl: x.hl || [], nul: x.nul !== undefined ? x.nul : null,
    stack: o.sv || stack.map((s) => s.label), path: stack.reduce((a, s) => a.concat(s.ids), []),
    done: [...done], ann: Object.assign({}, ann), links: (o.links || []).map((x) => x.slice()), res: res.slice(), labels: o.labels, ex: o.ex,
    stackTitle: o.stackTitle, stackRow: !!o.stackRow, plain: !!x.plain,
  });
  Object.assign(o, {
    frames, res, done, ann, P: snap,
    setCur(i) { cur = i; },
    push(label, ids) { const it = { label, ids: ids || [] }; stack.push(it); return it; },
    pop() { stack.pop(); },
    enter(label, node, parent, side) {
      stack.push({ label, ids: node ? [node.id] : [] });
      cur = node ? node.id : -1;
      lastNul = !node && parent ? [parent.id, side] : null;
      snap(`Call <code>${label}</code>`, { nul: lastNul });
    },
    exit(msg, node) {
      if (node) done.add(node.id);
      snap(msg, { cur: node ? node.id : -1, nul: node ? null : lastNul });
      stack.pop();
      const t = stack[stack.length - 1];
      cur = t && t.ids.length ? t.ids[0] : -1;
    },
  });
  return o;
}

/* ============================================================
   Renderer: tree (SVG) + call stack / queue + result chips + log
   ============================================================ */
function renderTree(id, extra) {
  const sx = 48, sy = 60;
  return (f, i, total) => {
    const L = layoutRoots(f.roots), px = (n) => 28 + n.x * sx, py = (n) => 38 + n.y * sy;
    const W = Math.max(240, 56 + Math.max(0, L.count - 1) * sx), H = 38 + L.maxD * sy + 34 + (f.links && f.links.length ? 18 : 0);
    const pos = new Map(L.nodes.map((n) => [n.id, n]));
    let g = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6366f1"/></marker></defs>`;
    L.nodes.forEach((n) => [n.left, n.right].forEach((c) => {
      if (c) g += `<line class="e" x1="${px(n)}" y1="${py(n)}" x2="${px(c)}" y2="${py(c)}"/>`;
    }));
    (f.links || []).forEach(([a, b]) => {          // dashed arrows for "next" pointers
      const A = pos.get(a), B = pos.get(b);
      if (A && B) g += `<path d="M${px(A)} ${py(A) + 19} Q${(px(A) + px(B)) / 2} ${py(A) + 54} ${px(B)} ${py(B) + 19}" fill="none" stroke="#6366f1" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#ah)"/>`;
    });
    (f.labels || []).forEach((t, k) => {
      const o = L.offs[k];
      if (o) g += `<text class="ix" style="font-size:13px" x="${28 + ((o[0] + o[1]) / 2) * sx}" y="14">${t}</text>`;
    });
    L.nodes.forEach((n) => {
      const c = n.id === f.cur ? "h" : f.hl.includes(n.id) ? "s" : f.done.includes(n.id) ? "k" : f.path.includes(n.id) ? "p" : "";
      g += `<g data-id="${n.id}"><circle class="n ${c}" cx="${px(n)}" cy="${py(n)}" r="19"/><text class="t" x="${px(n)}" y="${py(n) + 5}">${n.val}</text></g>`;
      if (f.ann[n.id] !== undefined) g += `<text class="ann" x="${px(n)}" y="${py(n) + 34}">${f.ann[n.id]}</text>`;
    });
    if (f.nul && pos.has(f.nul[0])) {
      const p = pos.get(f.nul[0]);
      g += `<text class="nul" x="${px(p) + (f.nul[1] === "L" ? -24 : 24)}" y="${py(p) + 40}">None</text>`;
    }
    if (!L.nodes.length) g = `<text class="ix" x="120" y="40" style="font-size:14px">empty tree (root = None)</text>`;
    $(id + "-tree").innerHTML = `<svg viewBox="0 0 ${W} ${H}">${g}</svg>`;
    const st = $(id + "-stack");
    if (st) {
      st.className = "stackbox" + (f.stackRow ? " row" : "");
      st.innerHTML = f.stack.length
        ? f.stack.map((s, j) => `<div class="fr ${j === f.stack.length - 1 ? "top" : ""}">${s}</div>`).join("")
        : "<em>empty</em>";
    }
    const ttl = $(id + "-stacktitle");
    if (ttl && f.stackTitle) ttl.textContent = f.stackTitle;
    const r = $(id + "-res");
    if (r) r.innerHTML = f.res.map((x) => `<span class="triplet">${x}</span>`).join("");
    const lg = $(id + "-log");
    if (lg) lg.innerHTML = f.plain ? f.msg : `<span class="num">Step ${i + 1}/${total}</span> — ${f.msg}`;
    if (extra) extra(f);
  };
}

/* most problem pages: root from <key>-input, optional 2nd tree <key>-input2, optional number <key>-x */
function registerTree(key, build, extra) {
  Loaders[key] = function () {
    if (!$(key + "-input")) return;
    const root = parseTree($(key + "-input").value);
    const q = $(key + "-input2") ? parseTree($(key + "-input2").value, 100) : null;
    const x = $(key + "-x") ? parseInt($(key + "-x").value, 10) || 0 : 0;
    Engine.init(key, build(root, q, x), renderTree(key, extra));
  };
}

/* ---------------- Button wiring ---------------- */
document.querySelectorAll("[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const vis = btn.dataset.vis;
    switch (btn.dataset.action) {
      case "load": Loaders[vis](); break;
      case "next": Engine.next(vis); break;
      case "prev": Engine.prev(vis); break;
      case "play": Engine.play(vis); break;
      case "reset": Engine.reset(vis); break;
      case "example":
        $(vis + "-input").value = btn.dataset.input;
        if ($(vis + "-k")) $(vis + "-k").value = btn.dataset.k;
        if (btn.dataset.x && $(vis + "-x")) $(vis + "-x").value = btn.dataset.x;
        if (btn.dataset.input2 && $(vis + "-input2")) $(vis + "-input2").value = btn.dataset.input2;
        Loaders[vis]();
        $(vis + "-strip").scrollIntoView({ behavior: "smooth", block: "center" });
        break;
    }
  });
});

/* ---------------- Auto-load on first paint ---------------- */
window.addEventListener("DOMContentLoaded", () => {
  highlightPython();
  Object.values(Loaders).forEach((fn) => fn());
});
