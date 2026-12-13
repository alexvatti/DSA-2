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

/* ---------- Problem 1863: Sum of All Subset XOR Totals ---------- */
const L = (t, role, id) => ({ t, role, id });
const CODE = [
  L('def subsetXORSum(nums):', '', 'def'),
  L('    total = 0', '', 'init'),
  L('', '', ''),
  L('    def backtrack(start, cur_xor):', '', 'fn'),
  L('        nonlocal total', '', ''),
  L('        total += cur_xor                    # every call IS one subset', 'save', 'save'),
  L('        for i in range(start, len(nums)):   # which number to add next?', 'loop', 'loop'),
  L('            backtrack(i + 1, cur_xor ^ nums[i])   # add nums[i], go on', 'choose explore', 'call'),
  L('            # undo: nothing to do, cur_xor was passed by value', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(0, 0)                         # empty subset, xor = 0', '', 'start'),
  L('    return total', '', 'ret'),
];
const CODE_V2 = [
  L('def subsetXORSum(nums):', '', 'def'),
  L('    subsets = []', '', ''),
  L('    path = []', '', ''),
  L('', '', ''),
  L('    def backtrack(start):                   # PHASE 1: find every subset', '', 'fn'),
  L('        subsets.append(path.copy())         # every path IS a subset', 'save', 'save'),
  L('        for i in range(start, len(nums)):   # which number to add next?', 'loop', 'loop'),
  L('            path.append(nums[i])            # choose', 'choose', 'choose'),
  L('            backtrack(i + 1)                # explore', 'explore', 'explore'),
  L('            path.pop()                      # undo', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(0)', '', 'start'),
  L('', '', ''),
  L('    total = 0                               # PHASE 2: XOR each subset', '', 'p2init'),
  L('    for subset in subsets:', '', 'p2for'),
  L('        x = 0', '', 'p2x'),
  L('        for v in subset:', '', 'p2in'),
  L('            x ^= v', '', 'p2xor'),
  L('        total += x', '', 'p2add'),
  L('    return total', '', 'ret'),
];
const bin = x => x.toString(2).padStart(5, '0');

function build(nums) {
  const R = Stepper.Recorder(), path = [], idx = [];
  let total = 0;
  const st = (x, ch) => ({ nums, path: path.slice(), idx: idx.slice(), x, total, cur: ch === undefined ? -1 : ch });
  R.stack.push(`subsetXORSum(nums=[${nums}])`);
  R.rec('def', `We must add up the XOR of <b>every</b> subset of [${nums}] (the empty subset counts, its XOR is 0). There are 2<sup>${nums.length}</sup> = ${2 ** nums.length} subsets.`, 'call', st(0));
  R.rec('init', 'total = 0 — the running answer.', 'call', st(0));
  function bt(start, x) {
    R.stack.push(`backtrack(start=${start}, cur_xor=${x})`);
    const old = total; total += x;
    R.results.push(`[${path}] → ${x}`);
    R.rec('save', `The path <b>[${path}]</b> is a subset with XOR = <b>${x}</b>. total: ${old} + ${x} = <b>${total}</b>.`, 'save', st(x));
    for (let i = start; i < nums.length; i++) {
      R.rec('loop', `Try adding nums[${i}] = <b>${nums[i]}</b> (only indexes ≥ ${start}, so each number is used at most once and no subset repeats).`, 'loop', st(x, i));
      path.push(nums[i]); idx.push(i);
      R.rec('call', `<b>Choose + explore:</b> ${x} ^ ${nums[i]} = <b>${x ^ nums[i]}</b>. Recurse with start=${i + 1}.`, 'choose', st(x, i));
      bt(i + 1, x ^ nums[i]);
      path.pop(); idx.pop();
      R.rec('undo', `Back from nums[${i}]. <b>Undo</b> is automatic: our cur_xor is still ${x} (the child worked on its own copy).`, 'undo', st(x, i));
    }
    R.rec('loop', `No more numbers from index ${start} on → return to the caller.`, 'return', st(x));
    R.stack.pop();
  }
  bt(0, 0);
  R.rec('ret', `Every subset visited. Answer = <b>${total}</b>.`, 'return', st(0));
  return R.steps;
}

function build2(nums) {
  const R = Stepper.Recorder(), path = [], idx = [], subs = [];
  const st = (o) => Object.assign({ v2: true, nums, path: path.slice(), idx: idx.slice(), cur: -1, phase: 1, count: subs.length }, o || {});
  R.stack.push(`subsetXORSum(nums=[${nums}])`);
  R.rec('def', `Two phases. <b>Phase 1</b>: find every subset (exactly the Subsets algorithm). <b>Phase 2</b>: take each subset and XOR its numbers, then add up.`, 'call', st());
  function bt(start) {
    R.stack.push(`backtrack(start=${start})  path=[${path}]`);
    subs.push(path.slice()); R.results.push(`[${path}]`);
    R.rec('save', `Save a copy of <b>[${path}]</b> into <code>subsets</code> (${subs.length} found so far). No XOR yet — we only <i>collect</i>.`, 'save', st());
    for (let i = start; i < nums.length; i++) {
      R.rec('loop', `Try nums[${i}] = <b>${nums[i]}</b> (indexes ≥ ${start}).`, 'loop', st({ cur: i }));
      path.push(nums[i]); idx.push(i);
      R.rec('choose', `<b>Choose</b> ${nums[i]}: path = [${path}].`, 'choose', st({ cur: i }));
      R.rec('explore', `<b>Explore:</b> backtrack(${i + 1}).`, 'call', st({ cur: i }));
      bt(i + 1);
      path.pop(); idx.pop();
      R.rec('undo', `<b>Undo:</b> pop ${nums[i]}. path = [${path}].`, 'undo', st({ cur: i }));
    }
    R.rec('loop', `No index ≥ ${start} left → return.`, 'return', st());
    R.stack.pop();
  }
  bt(0);
  R.rec('p2init', `<b>Phase 1 done:</b> ${subs.length} subsets collected. <b>Phase 2:</b> total = 0, then XOR each subset separately.`, 'call', st({ phase: 2, total: 0 }));
  let total = 0;
  R.stack.push('phase 2: for subset in subsets');
  for (const sub of subs) {
    R.rec('p2for', `Next subset: <b>[${sub}]</b>.`, 'loop', st({ phase: 2, sub, total, x: null }));
    R.rec('p2x', `x = 0 (XOR identity — the empty subset stays 0).`, 'call', st({ phase: 2, sub, total, x: 0 }));
    let x = 0;
    for (const v of sub) {
      R.rec('p2xor', `x ^= ${v} → ${x} ^ ${v} = <b>${x ^ v}</b>.`, 'choose', st({ phase: 2, sub, total, x: x ^ v }));
      x ^= v;
    }
    R.rec('p2add', `XOR of [${sub}] = <b>${x}</b>. total: ${total} + ${x} = <b>${total + x}</b>.`, 'save', st({ phase: 2, sub, total: total + x, x }));
    total += x;
  }
  R.stack.pop();
  R.rec('ret', `Every subset processed. Answer = <b>${total}</b> (same as version 1).`, 'return', st({ phase: 2, total, x: null }));
  return R.steps;
}

function renderState(s, el) {
  if (s.state.v2) return renderV2(s, el);
  const { nums, path, idx: used, x, total, cur } = s.state;
  el.innerHTML = `<div class="cells">${nums.map((v, i) => `<div class="vc ${used.includes(i) ? 'on' : ''} ${i === cur ? 'cur' : ''}"><b>${v}</b><i>idx ${i}</i></div>`).join('')}</div>
  <div class="stat"><span>path: <b>[${path}]</b></span><span>cur_xor: <b>${x}</b> = <b class="bits">${bin(x)}</b></span><span>total: <b>${total}</b></span></div>`;
}

function renderV2(s, el) {
  const { nums, path, idx: used, cur, phase, count, sub, total, x } = s.state;
  if (phase === 1) {
    el.innerHTML = `<div class="stat"><b>PHASE 1 — find subsets</b></div><div class="cells">${nums.map((v, i) => `<div class="vc ${used.includes(i) ? 'on' : ''} ${i === cur ? 'cur' : ''}"><b>${v}</b><i>idx ${i}</i></div>`).join('')}</div>
    <div class="stat"><span>path: <b>[${path}]</b></span><span>subsets collected: <b>${count}</b></span></div>`;
  } else {
    const chain = sub ? (sub.length ? sub.join(' ^ ') : '(empty)') : '—';
    el.innerHTML = `<div class="stat"><b>PHASE 2 — XOR each subset</b></div>
    <div class="stat"><span>subset: <b>${sub ? '[' + sub + ']' : '—'}</b></span><span>${chain}</span></div>
    <div class="stat"><span>x = <b>${x == null ? '—' : x}</b> ${x == null ? '' : '= <b class="bits">' + bin(x) + '</b>'}</span><span>total: <b>${total}</b></span></div>`;
  }
}

if (typeof document !== 'undefined') {
  Stepper.init({ code: CODE, render: renderState });
  const run = () => {
    const v2 = document.getElementById('ver').value === '2';
    Stepper.setCode(v2 ? CODE_V2 : CODE);
    const err = document.getElementById('err'); err.textContent = '';
    const nums = document.getElementById('nums').value.split(',').map(s => s.trim()).filter(Boolean).map(Number);
    if (!nums.length || nums.length > 6 || nums.some(v => !Number.isInteger(v) || v < 1 || v > 20)) {
      err.textContent = 'Enter 1 to 6 integers between 1 and 20, separated by commas (page demo limit is 6; LeetCode allows up to 12).'; return;
    }
    Stepper.load(v2 ? build2(nums) : build(nums));
  };
  document.getElementById('ver').onchange = run;
  document.getElementById('go').onclick = run;
  document.querySelectorAll('.jump button[data-ver]').forEach(b => b.onclick = () => {
    document.getElementById('ver').value = b.dataset.ver; run();
    document.getElementById('ver').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  run();
}
if (typeof module !== 'undefined') module.exports = { build, build2 };
