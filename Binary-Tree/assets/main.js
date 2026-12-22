/* Main page: tabs, problem finder (search + difficulty filter), concept list */
"use strict";
const $ = (id) => document.getElementById(id);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
let diff = "all";

function renderProblems() {
  const q = $("search").value.toLowerCase().trim();
  const list = PROBLEMS.filter((p) =>
    (diff === "all" || p.diff === diff) &&
    (!q || `${p.n} ${p.title} ${p.pattern} ${p.blurb}`.toLowerCase().includes(q)));
  $("count").textContent = `${list.length} of ${PROBLEMS.length} problems`;
  $("plist").innerHTML = list.length ? list.map((p) =>
    `<div class="row"><span class="num">#${p.n}</span><a class="title" href="${p.file}">${p.title}</a>` +
    `<span class="diff ${p.diff}">${cap(p.diff)}</span><span class="badge same">${p.pattern}</span>` +
    `<a class="lc-link" href="${p.lc}" target="_blank" rel="noopener">🔗 LeetCode</a>` +
    `<a class="btn primary" href="${p.file}">Open ▶</a><div class="why">${p.blurb}</div></div>`).join("")
    : '<div class="empty">No problem matches. Clear the search or the filter.</div>';
}
function renderConcepts() {
  let last = "", html = "";
  CONCEPTS.forEach((c) => {
    if (c.group !== last) { html += `<h3 class="group">📁 ${c.group}</h3>`; last = c.group; }
    html += `<div class="row"><span class="num">${c.n}</span><a class="title" href="${c.file}">${c.title}</a>` +
      `<a class="btn primary" href="${c.file}">Open ▶</a><div class="why">${c.blurb}</div></div>`;
  });
  $("clist").innerHTML = html;
}
function showTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "panel-" + name));
}
$("tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  showTab(b.dataset.tab);
  history.replaceState(null, "", "#" + b.dataset.tab);
});
document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
  diff = c.dataset.diff;
  document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c));
  renderProblems();
}));
$("search").addEventListener("input", renderProblems);
document.querySelector('[data-tab="problems"]').textContent = `🧩 Problems (${PROBLEMS.length})`;
document.querySelector('[data-tab="concepts"]').textContent = `📚 Concepts (${CONCEPTS.length})`;
renderProblems();
renderConcepts();
showTab(location.hash === "#concepts" ? "concepts" : "problems");
