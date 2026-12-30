/* Prev / next links at the bottom of every concept and problem page */
(function () {
  const inP = /leetcode-problems/i.test(location.pathname);
  const list = inP ? PROBLEMS : CONCEPTS;
  const cur = decodeURIComponent(location.pathname.split("/").pop());
  const i = list.findIndex((x) => x.file.split("/").pop() === cur);
  const el = document.getElementById("pager");
  if (!el || i < 0) return;
  const p = list[i - 1], n = list[i + 1], what = inP ? "problems" : "concepts";
  el.innerHTML = `<a href="../index.html#${what}">⛰️ All ${what}</a><span>` +
    (p ? `<a href="../${p.file}">◀ ${p.title}</a>` : "") +
    (n ? `<a href="../${n.file}">${n.title} ▶</a>` : "") + "</span>";
})();
