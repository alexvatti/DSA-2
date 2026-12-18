/* ============================================================
   Heap on LeetCode — Visual Playground  (script.js)
   ------------------------------------------------------------
   Each problem builds an array of "frames". A frame is a snapshot
   (heap contents + what to highlight + an explanation line).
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
  const re = /(#.*)|\b(import|from|class|def|for|in|if|elif|else|while|return|continue|not|and|or)\b|\b(\d+)\b|\b(len|range|heappush|heappop|heapify|heapreplace)\b/g;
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
   Heap simulator: records a frame for every step
   Items are { v: sortKey, p: [x,y] | undefined }
   ============================================================ */
function HeapSim(labels) {
  const h = [], frames = [], stat = labels.map(() => ""), res = [];
  let cur = -1;
  const tk = (x) => x.tie || x.p;   // tie-break key, like comparing the 2nd item of a tuple
  const cmp = (a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; };
  const less = (a, b) => a.v < b.v || (a.v === b.v && tk(a) && tk(b) && cmp(tk(a), tk(b)) < 0);
  const lab = (x) => (x.sub ? `(${x.v}, ${x.sub})` : x.p ? `(d=${x.v}, [${x.p}])` : x.v);
  const P = (msg, hl = [], sw = [], ok = []) =>
    frames.push({ h: h.slice(), hl, sw, ok, msg, cur, stat: stat.slice(), res: res.slice() });

  function up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      P(`Compare <span class="num">${h[i].v}</span> with its parent <span class="num">${h[p].v}</span>`, [i, p]);
      if (less(h[i], h[p])) {
        [h[i], h[p]] = [h[p], h[i]];
        P(`${h[p].v} is smaller than ${h[i].v} → swap up (min heap: smaller goes up)`, [], [i, p]);
        i = p;
      } else {
        P(`Parent ${h[p].v} ≤ ${h[i].v} → stop`, [], [], [i]);
        return;
      }
    }
    P("Reached the root → stop", [], [], [0]);
  }
  function down(i) {
    for (;;) {
      const l = 2 * i + 1, r = l + 1, n = h.length;
      let b = i;
      if (l >= n) { P(`${h[i].v} has no children → stop`, [], [], [i]); return; }
      P(`Compare <span class="num">${h[i].v}</span> with its children ${h[l].v}${r < n ? " and " + h[r].v : ""}`, [i, l, r < n ? r : i]);
      if (less(h[l], h[b])) b = l;
      if (r < n && less(h[r], h[b])) b = r;
      if (b === i) { P(`${h[i].v} ≤ its children → stop`, [], [], [i]); return; }
      [h[i], h[b]] = [h[b], h[i]];
      P(`Swap with the smaller child → ${h[i].v} moves up`, [], [i, b]);
      i = b;
    }
  }
  return {
    h, frames, stat, res, lab, P,
    setCur: (i) => { cur = i; },
    push(x) { h.push(x); P(`heappush: add ${lab(x)} at the end`, [h.length - 1]); up(h.length - 1); },
    pop(msg, mark) {
      const top = h[0], n = h.length;
      P(msg, [0]);
      [h[0], h[n - 1]] = [h[n - 1], h[0]];
      P("heappop 1/3: swap the root with the last item", [], [0, n - 1]);
      h.pop();
      if (mark) mark(top);
      P(`heappop 2/3: remove ${lab(top)} from the end, then sift the new root down`);
      if (h.length) down(0);
      return top;
    },
  };
}

/* ============================================================
   Renderer: tree view (SVG) + list view + number strip + log
   ============================================================ */
function renderHeap(id, labels) {
  const pos = (j) => {
    const L = Math.floor(Math.log2(j + 1));
    return [((j - (2 ** L - 1) + 0.5) / 2 ** L) * 560, 26 + L * 62];
  };
  return (f, i, total) => {
    const n = f.h.length;
    const c = (j) => (f.sw.includes(j) ? "s" : f.ok.includes(j) ? "k" : f.hl.includes(j) ? "h" : "");
    let g = "";
    for (let j = 1; j < n; j++) {
      const [x, y] = pos(j), [a, b] = pos((j - 1) >> 1);
      g += `<line class="e" x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`;
    }
    for (let j = 0; j < n; j++) {
      const [x, y] = pos(j), it = f.h[j], sb = it.sub !== undefined ? it.sub : it.p ? `[${it.p}]` : "";
      g += `<circle class="n ${c(j)}" cx="${x}" cy="${y}" r="20"/><text class="t" x="${x}" y="${y + 5}">${it.v}</text>` +
           `<text class="ix" x="${x + 27}" y="${y - 14}">${j}</text>` +
           (sb ? `<text class="ix" x="${x}" y="${y + 34}">${sb}</text>` : "");
    }
    if (!n) g = `<text class="ix" x="280" y="110" style="font-size:14px">empty heap</text>`;
    $(id + "-tree").innerHTML = `<svg viewBox="0 0 560 270">${g}</svg>`;

    const cm = { s: "swp", k: "okc", h: "cmp" };
    $(id + "-list").innerHTML = n
      ? f.h.map((it, j) =>
          `<div class="cell tall ${cm[c(j)] || ""}"><span class="idx">${j}</span>${it.v}` +
          ((it.sub !== undefined ? it.sub : it.p ? `[${it.p}]` : "") ? `<span class="sub">${it.sub !== undefined ? it.sub : "[" + it.p + "]"}</span>` : "") + `</div>`).join("")
      : "<em>[ ] empty</em>";

    $(id + "-strip").innerHTML = labels
      .map((l, j) => `<div class="nb ${f.stat[j]} ${j === f.cur ? "cur" : ""}">${l.t}<small>${l.s || "idx " + j}</small></div>`)
      .join("");

    const r = $(id + "-res");
    if (r) r.innerHTML = f.res.map((p) => `<span class="triplet">${Array.isArray(p) ? "[" + p + "]" : p}</span>`).join("");

    $(id + "-log").innerHTML = `<span class="num">Step ${i + 1}/${total}</span> — ${f.msg}`;
  };
}


function readK(id, max) {
  const k = Math.max(1, Math.min(parseInt($(id).value, 10) || 1, max));
  $(id).value = k;
  return k;
}

const Loaders = {};   // each problem file adds its own: Loaders.xx = function () {...}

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
