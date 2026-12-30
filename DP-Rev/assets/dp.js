/* Top-down: recursion tree. Bottom-up: DP table. Played with the shared Engine. */
"use strict";
let mode = "top";
["top", "bottom"].forEach((m) => ($("code-" + m).textContent = PROBLEM[m]));
function trace(text) {
  const p = PROBLEM;
  const a = text.split(",").map((x) => (p.text ? x.trim() : Number(x.trim())));
  const ok = p.text ? a.length === 2 && a[1].length <= 10 : a.every((x) => Number.isInteger(x) && x >= 0) && (p.list ? a.length >= 2 && a.length <= 9 : a.length === 1 && a[0] >= 1 && a[0] <= 9);
  const nodes = [], frames = [];
  if (!ok) return { nodes, frames: [{ msg: "Use up to 9 whole numbers separated by commas (one number for n). For s,t keep t within 10 letters.", state: [], dp: [], res: null }] };
  const runs = p.runs ? p.runs(a) : [a];
  const state = [];
  let dp = [], cur = -1;
  const snap = (msg, res = null) => frames.push({ msg, res, cur, state: state.map((s) => s && { ...s }), dp: dp.map((v) => v ?? null).map((v) => (v === null ? null : String(v))) });
  const add = (label, parent) => { const id = nodes.length; nodes.push({ id, label, kids: [] }); if (parent) parent.kids.push(nodes[id]); state[id] = { kind: "wait", text: "…" }; cur = id; return nodes[id]; };
  const set = (node, kind, text) => { state[node.id] = { kind, text }; cur = node.id; };
  const top = runs.length > 1 ? add("circle", null) : null;
  const results = runs.map((arr) => {
    const n = p.size(arr);
    dp = Array(n + 1).fill(null);
    if (mode === "bottom") {
      for (let i = 0; i <= n; i++) {
        let v = p.base(i, arr);
        const base = v !== undefined;
        if (!base) v = p.join(i, p.kids(i).map((k) => (k < 0 ? p.base(k, arr) : dp[k])), arr);
        dp[i] = v;
        snap(`${base ? "Base case" : "Build"}: dp[${i}] = ${v}`);
      }
      return dp[n];
    }
    return (function solve(i, parent) {
      const node = add(`solve(${i})`, parent);
      snap(`Call <code>solve(${i})</code>`);
      let v = p.base(i, arr);
      if (v !== undefined) { if (i >= 0) dp[i] = v; set(node, "base", `base ${v}`); snap(`Base case: return ${v}`); return v; }
      if (dp[i] !== null) { set(node, "done", `memo ${dp[i]}`); snap(`Memo hit: dp[${i}] = ${dp[i]}`); return dp[i]; }
      const vals = p.kids(i).map((k) => solve(k, node));
      v = dp[i] = p.join(i, vals, arr);
      set(node, "done", `= ${v}`); snap(`solve(${i}) gets ${vals.join(" and ")} → store dp[${i}] = ${v}`);
      return v;
    })(n, top);
  });
  let ans = results.length > 1 ? Math.max(...results) : results[0];
  if (p.answer) ans = p.answer(ans, a);
  if (top && mode === "top") set(top, "done", `max ${ans}`);
  snap(`<span class="done">return ${ans}</span>`, String(ans));
  return { nodes, frames };
}
function draw(nodes, f) {
  if (mode === "bottom") return '<p class="legend">Bottom-up is a loop, so there is no recursion tree. Watch the DP table.</p>';
  let leaf = 0, depth = 0;
  const pos = [];
  const place = (n, d) => { depth = Math.max(depth, d); const xs = n.kids.map((k) => place(k, d + 1)); const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : leaf++ * 104 + 54; pos[n.id] = [x, d * 86 + 8]; return x; };
  if (!nodes.length) return "";
  place(nodes[0], 0);
  const W = Math.max(leaf * 104 + 8, 260), H = depth * 86 + 70, shift = (W - (leaf * 104 + 8)) / 2;
  const fill = { base: "#90ee90", done: "#87ceeb", wait: "#eef1ff" };
  let edges = "", boxes = "";
  nodes.forEach((n) => {
    const s = f.state[n.id];
    if (!s) return;
    const [x, y] = pos[n.id];
    n.kids.forEach((k) => { if (f.state[k.id]) edges += `<path d="M${x} ${y + 48} V${y + 66} H${pos[k.id][0]} V${pos[k.id][1]}" fill="none" stroke="#475569" stroke-width="2"/>`; });
    boxes += `<g ${n.id === f.cur ? 'class="now"' : ""}><rect x="${x - 46}" y="${y}" width="92" height="48" rx="8" fill="${fill[s.kind]}" stroke="${n.id === f.cur ? "#f59e0b" : "#6366f1"}" stroke-width="${n.id === f.cur ? 4 : 2}"/><text x="${x}" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${n.label}</text><text x="${x}" y="${y + 39}" text-anchor="middle" font-size="12" fill="#1e293b">${s.text}</text></g>`;
  });
  return `<svg width="${W}" height="${H}" style="display:block;margin:auto;max-width:none"><g transform="translate(${shift} 0)">${edges}${boxes}</g></svg>`;
}
Loaders.io = () => {
  const { nodes, frames } = trace($("io-input").value);
  Engine.init("io", frames, (f, i, total) => {
    const box = $("io-tree");
    box.innerHTML = draw(nodes, f);
    const now = box.querySelector(".now rect");
    if (now) { box.scrollLeft = now.getAttribute("x") - box.clientWidth / 2 + 46; box.scrollTop = now.getAttribute("y") - box.clientHeight / 2; }
    $("io-strip").innerHTML = f.dp.map((v, k) => `<div class="dpcell ${v !== null ? "done" : ""}"><small>${k}</small>${v ?? "?"}</div>`).join("");
    $("io-log").innerHTML = `<span class="num">Step ${i + 1}/${total}</span> — ${f.msg}`;
    $("io-res").innerHTML = f.res === null ? "" : `<span class="triplet">${f.res}</span>`;
  });
};
$("full").addEventListener("click", () => { Engine.stop("io"); Engine.show("io", 1e9); });
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  mode = b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === b));
  Loaders.io();
}));
