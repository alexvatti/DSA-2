/* DP visualizer: turns a problem into frames and plays them with the shared Engine */
"use strict";
const DP = { p: problems[0], mode: "top" };
function traceDP(p, mode, text) {
  const a = p.parse ? p.parse(text) : String(text).split(",").map((x) => Number(x.trim()));
  const ok = p.valid ? p.valid(a) : a.every((x) => Number.isInteger(x) && x >= 0) && (p.list ? a.length >= 2 && a.length <= 12 : a.length === 1 && a[0] >= 1 && a[0] <= 12);
  if (!ok) return [{ msg: p.help || (p.list ? "Enter 2 to 12 whole numbers separated by commas." : "Enter a whole number from 1 to 12."), dp: [], cur: -1, stack: [], res: null }];
  const n = p.size(a), dp = Array(n + 1).fill(null), frames = [], stack = [];
  const snap = (cur, msg, res = null) => frames.push({ cur, msg, res, dp: dp.map((v) => (v === null ? null : String(v))), stack: [...stack] });
  const calc = (i) => p.join(dp[i - 1], dp[i - 2], i, a);
  const from = (i) => `dp[${i - 1}]=${dp[i - 1]}` + (p.one ? "" : ` and dp[${i - 2}]=${dp[i - 2]}`);
  if (mode === "top") (function solve(i) {
    stack.push(`solve(${i})`); snap(i, `Call <code>solve(${i})</code>`);
    if (dp[i] !== null) snap(i, `Memo hit: ${dp[i]}. No recursion needed`);
    else if (i < p.base.length) { dp[i] = p.base[i](a); snap(i, `Base case: ${dp[i]}`); }
    else { solve(i - 1); if (!p.one) solve(i - 2); dp[i] = calc(i); snap(i, `Use ${from(i)} → store ${dp[i]}`); }
    stack.pop();
  })(n);
  else for (let i = 0; i <= n; i++) {
    const base = i < p.base.length;
    dp[i] = base ? p.base[i](a) : calc(i);
    snap(i, base ? `Base case: dp[${i}] = ${dp[i]}` : `dp[${i}] uses ${from(i)} → ${dp[i]}`);
  }
  const ans = String(p.answer ? p.answer(dp[n], a) : dp[n]);
  snap(n, `<span class="done">return ${ans}</span>`, ans);
  return frames;
}
function renderDP(f, i, total) {
  $("io-strip").innerHTML = f.dp.map((v, k) => `<div class="dpcell ${k === f.cur ? "hot" : v !== null ? "done" : ""}"><small>${k}</small>${v ?? "?"}</div>`).join("");
  $("io-stack").innerHTML = f.stack.length ? f.stack.map((s, j) => `<div class="fr ${j === f.stack.length - 1 ? "top" : ""}">${s}</div>`).join("")
    : `<em>${DP.mode === "top" ? "empty" : "bottom-up uses a loop, no call stack"}</em>`;
  $("io-log").innerHTML = `<span class="num">Step ${i + 1}/${total}</span> — ${f.msg}`;
  $("io-res").innerHTML = f.res === null ? "" : `<span class="triplet">${f.res}</span>`;
}
Loaders.io = () => Engine.init("io", traceDP(DP.p, DP.mode, $("io-input").value), renderDP);
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  DP.mode = b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === b));
  Loaders.io();
}));
