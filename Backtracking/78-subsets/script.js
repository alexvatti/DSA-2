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

/* ---------- Problem 78: Subsets ---------- */
const L = (t, role, id) => ({ t, role, id });
const CODE = [
  L('def subsets(nums):', '', 'def'),
  L('    result = []', '', ''),
  L('    path = []', '', ''),
  L('', '', ''),
  L('    def backtrack(start):', '', 'fn'),
  L('        result.append(path.copy())          # every path IS a subset', 'save', 'save'),
  L('        for i in range(start, len(nums)):   # which number to add next?', 'loop', 'loop'),
  L('            path.append(nums[i])            # choose', 'choose', 'choose'),
  L('            backtrack(i + 1)                # explore (only later indexes)', 'explore', 'explore'),
  L('            path.pop()                      # undo', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(0)', '', 'start'),
  L('    return result', '', 'ret'),
];

function build(nums) {
  const R = Stepper.Recorder(), path = [], idx = [];
  const st = (start, cur) => ({ nums, path: path.slice(), idx: idx.slice(), start, cur: cur === undefined ? -1 : cur });
  R.stack.push(`subsets(nums=[${nums}])`);
  R.rec('def', `Return <b>every</b> subset of [${nums}] — including the empty one and the full one. ${nums.length} numbers → 2<sup>${nums.length}</sup> = ${2 ** nums.length} subsets, each exactly once.`, 'call', st(0));
  function bt(start) {
    R.stack.push(`backtrack(start=${start})  path=[${path}]`);
    R.results.push(`[${path}]`);
    R.rec('save', `No stopping condition: the current path <b>[${path}]</b> is already a valid subset, so save a copy right now.`, 'save', st(start));
    for (let i = start; i < nums.length; i++) {
      R.rec('loop', `Try nums[${i}] = <b>${nums[i]}</b> (indexes ≥ ${start} only).`, 'loop', st(start, i));
      path.push(nums[i]); idx.push(i);
      R.rec('choose', `<b>Choose</b> ${nums[i]}: path = [${path}].`, 'choose', st(start, i));
      R.rec('explore', `<b>Explore:</b> backtrack(${i + 1}) — later indexes only, so no number is reused and [1,2] is never also built as [2,1].`, 'call', st(start, i));
      bt(i + 1);
      path.pop(); idx.pop();
      R.rec('undo', `<b>Undo:</b> pop ${nums[i]}. path = [${path}]. Try the next index.`, 'undo', st(start, i));
    }
    R.rec('loop', `No index ≥ ${start} left → return to the caller.`, 'return', st(start));
    R.stack.pop();
  }
  bt(0);
  R.rec('ret', `Done: ${R.results.length} subsets.`, 'return', st(0));
  return R.steps;
}

function renderState(s, el) {
  const { nums, path, idx: used, start, cur } = s.state;
  el.innerHTML = `<div class="cells">${nums.map((v, i) => `<div class="vc ${used.includes(i) ? 'on' : ''} ${i === cur ? 'cur' : ''} ${i < start ? 'dim' : ''}"><b>${v}</b><i>idx ${i}</i></div>`).join('')}</div>
  <div class="stat"><span>path: <b>[${path}]</b></span><span>start index: <b>${start}</b></span></div>
  <div class="muted" style="font-size:13px">Green = in path · orange outline = current i · faded = index before start (not allowed).</div>`;
}

if (typeof document !== 'undefined') {
  Stepper.init({ code: CODE, render: renderState });
  const run = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const nums = document.getElementById('nums').value.split(',').map(s => s.trim()).filter(Boolean).map(Number);
    if (!nums.length || nums.length > 5 || nums.some(v => !Number.isInteger(v) || v < -10 || v > 10) || new Set(nums).size !== nums.length) {
      err.textContent = 'Enter 1 to 5 DISTINCT integers between -10 and 10, separated by commas (page demo limit is 5; LeetCode allows up to 10).'; return;
    }
    Stepper.load(build(nums));
  };
  document.getElementById('go').onclick = run;
  run();
}
if (typeof module !== 'undefined') module.exports = { build };
