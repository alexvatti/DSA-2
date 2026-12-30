/* Main page: tabs, problem finder (search + difficulty filter), concept list */
"use strict";
const $ = (id) => document.getElementById(id);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
let diff = "all";

function renderProblems() {
  const q = $("search").value.toLowerCase().trim();
  const list = PROBLEMS.filter((p) => (diff === "all" || p.diff === diff) && (!q || `${p.n} ${p.title} ${p.group} ${p.blurb}`.toLowerCase().includes(q)));
  $("count").textContent = `${list.length} of ${PROBLEMS.length} problems`;
  $("plist").innerHTML = GROUPS.map(([key, name]) => {
    const items = list.filter((p) => p.group === key);
    if (!items.length && (q || diff !== "all")) return "";
    return `<h3 class="group">📁 ${name}</h3>` + (items.length ? items.map((p) =>
      `<div class="row"><span class="num">${p.n}</span><a class="title" href="${p.file}">${p.title}</a><span class="diff ${p.diff}">${cap(p.diff)}</span><a class="btn primary" href="${p.file}">Open ▶</a><div class="why">${p.blurb}</div></div>`).join("") : '<div class="empty">Coming soon</div>');
  }).join("");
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
renderProblems();
showTab(location.hash === "#concepts" ? "concepts" : "problems");
