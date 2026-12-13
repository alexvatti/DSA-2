/* Shared step-through engine. Problem scripts build an array of steps by running the
   real algorithm with a Recorder; this file only draws them. */
const Stepper = (() => {
  let steps = [], i = 0, timer = null, cfg = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function Recorder() {
    const r = { steps: [], stack: [], results: [] };
    r.rec = (line, msg, kind, state) =>
      r.steps.push({ line, msg, kind: kind || 'call', stack: r.stack.slice(), results: r.results.slice(), state: state || {} });
    return r;
  }

  function setCode(code) {
    const c = { code };
    const pre = $('code');
    pre.innerHTML = c.code.map((l, n) => {
      const roles = (l.role || '').split(' ').filter(Boolean)
        .map(r => `<span class="rb r-${r}">${r}</span>`).join('');
      const rs = (l.role || '').split(' ').filter(Boolean);
      const cm = rs.some(x => x === 'save' || x === 'prune') ? 'diff' : rs.length ? 'common' : '';
      return `<div class="cl" data-id="${l.id || ''}"><span class="cm cm-${cm}" title="${cm === 'common' ? 'common to all four problems' : cm === 'diff' ? 'differs between problems' : ''}"></span><u>${n + 1}</u><span class="rbs">${roles}</span><span class="tx">${esc(l.t)}</span></div>`;
    }).join('');
  }
  function init(c) {
    cfg = c; setCode(c.code);
    $('next').onclick = () => go(i + 1);
    $('prev').onclick = () => go(i - 1);
    $('reset').onclick = () => { stop(); go(0); };
    $('end').onclick = () => { stop(); go(steps.length - 1); };
    $('play').onclick = () => (timer ? stop() : play());
    document.addEventListener('keydown', e => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    });
  }
  function load(s) { stop(); steps = s; i = 0; show(); }
  function go(n) { i = Math.max(0, Math.min(steps.length - 1, n)); show(); }
  function play() {
    $('play').textContent = '⏸ Pause';
    timer = setInterval(() => { if (i >= steps.length - 1) stop(); else go(i + 1); }, +$('speed').value);
  }
  function stop() { if (timer) clearInterval(timer); timer = null; $('play').textContent = '▶ Auto-play'; }

  function show() {
    const s = steps[i];
    document.querySelectorAll('#code .cl').forEach(d => d.classList.toggle('hl', d.dataset.id === s.line));
    const hl = document.querySelector('#code .cl.hl'), pre = $('code');
    if (hl) pre.scrollTop = Math.max(0, hl.offsetTop - pre.clientHeight / 2);
    const m = $('msg'); m.className = 'vmsg k-' + s.kind; m.innerHTML = s.msg;
    $('stack').innerHTML = s.stack.slice().reverse()
      .map((f, k) => `<div class="fr${k === 0 ? ' top' : ''}">${esc(f)}</div>`).join('') || '<div class="muted">(empty)</div>';
    const prev = i > 0 ? steps[i - 1].results.length : 0;
    $('results').innerHTML = s.results.map((r, k) => `<span class="chip${k >= prev && s.results.length > prev ? ' new' : ''}">${esc(r)}</span>`).join('') || '<span class="muted">(nothing saved yet)</span>';
    $('rc').textContent = s.results.length;
    $('ctr').textContent = `Step ${i + 1} / ${steps.length}`;
    $('prev').disabled = i === 0; $('next').disabled = i === steps.length - 1;
    cfg.render(s, $('state'));
  }
  return { Recorder, init, setCode, load, esc };
})();

/* ---------- Problem 77: Combinations ---------- */
const L = (t, role, id) => ({ t, role, id });
const CODE = [
  L('def combine(n, k):', '', 'def'),
  L('    result = []', '', ''),
  L('    path = []', '', ''),
  L('', '', ''),
  L('    def backtrack(start):', '', 'fn'),
  L('        if len(path) == k:                      # k numbers picked', 'save', 'base'),
  L('            result.append(path.copy())          # copy, path keeps changing', 'save', 'save'),
  L('            return', 'save', 'save_ret'),
  L('        need = k - len(path)                    # slots still empty', 'prune', 'need'),
  L('        for i in range(start, n - need + 2):    # stop early if too few numbers left', 'loop prune', 'loop'),
  L('            path.append(i)                      # choose', 'choose', 'choose'),
  L('            backtrack(i + 1)                    # explore (never go back)', 'explore', 'explore'),
  L('            path.pop()                          # undo', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(1)', '', 'start'),
  L('    return result', '', 'ret'),
];

function build(n, k) {
  const R = Stepper.Recorder(), path = [];
  const st = (start, hi, cur) => ({ n, k, path: path.slice(), start, hi, cur: cur === undefined ? -1 : cur });
  R.stack.push(`combine(n=${n}, k=${k})`);
  R.rec('def', `Pick <b>${k}</b> different numbers from 1..${n}. Order does not matter: [1,2] and [2,1] are the same combination, so we must produce it once.`, 'call', st(1, n));
  function bt(start) {
    R.stack.push(`backtrack(start=${start})  path=[${path}]`);
    if (path.length === k) {
      R.rec('base', `len(path) = ${path.length} = k → a complete combination.`, 'save', st(start, n));
      R.results.push(`[${path}]`);
      R.rec('save', `Save a <b>copy</b> of [${path}] (the live path list is about to be changed by undo).`, 'save', st(start, n));
      R.stack.pop(); return;
    }
    const need = k - path.length, hi = n - need + 1;
    R.rec('need', `need = ${k} − ${path.length} = <b>${need}</b> more number(s). The last start value that can still finish is n − need + 1 = <b>${hi}</b>; anything bigger leaves too few numbers after it.${hi < n ? ` So ${hi + 1}..${n} is <b>pruned</b>.` : ''}`, 'prune', st(start, hi));
    for (let i = start; i <= hi; i++) {
      R.rec('loop', `Try i = <b>${i}</b> (range ${start}..${hi}).`, 'loop', st(start, hi, i));
      path.push(i);
      R.rec('choose', `<b>Choose</b> ${i}: path = [${path}].`, 'choose', st(start, hi, i));
      R.rec('explore', `<b>Explore:</b> backtrack(${i + 1}). Starting at i+1 means only larger numbers follow, so each set is built in increasing order exactly once.`, 'call', st(start, hi, i));
      bt(i + 1);
      path.pop();
      R.rec('undo', `<b>Undo:</b> pop ${i}. path = [${path}]. Now try the next number.`, 'undo', st(start, hi, i));
    }
    R.rec('loop', `Range ${start}..${hi} exhausted → return to the caller.`, 'return', st(start, hi));
    R.stack.pop();
  }
  bt(1);
  R.rec('ret', `Done: ${R.results.length} combination(s) = C(${n},${k}).`, 'return', st(1, n));
  return R.steps;
}

function renderState(s, el) {
  const { n, k, path, start, hi, cur } = s.state;
  const cells = Array.from({ length: n }, (_, j) => j + 1).map(v =>
    `<div class="vc ${path.includes(v) ? 'on' : ''} ${v === cur ? 'cur' : ''} ${v < start || v > hi ? 'dim' : ''}"><b>${v}</b></div>`).join('');
  el.innerHTML = `<div class="cells">${cells}</div>
  <div class="stat"><span>path: <b>[${path}]</b></span><span>filled: <b>${path.length} / ${k}</b></span><span>allowed range: <b>${start}..${hi}</b></span></div>
  <div class="muted" style="font-size:13px">Green = in path · orange outline = current i · faded = outside the allowed range.</div>`;
}

if (typeof document !== 'undefined') {
  Stepper.init({ code: CODE, render: renderState });
  const run = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const n = +document.getElementById('n').value, k = +document.getElementById('k').value;
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 1 || n > 7 || k < 1 || k > n) {
      err.textContent = 'Need integers with 1 ≤ k ≤ n ≤ 7 (page demo limit is 7; LeetCode allows n up to 20).'; return;
    }
    Stepper.load(build(n, k));
  };
  document.getElementById('go').onclick = run;
  run();
}
if (typeof module !== 'undefined') module.exports = { build };
