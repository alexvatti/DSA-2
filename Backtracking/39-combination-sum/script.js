/* Shared step-through engine. Problem scripts build an array of steps by running the
   real algorithm with a Recorder; this file only draws them. */
const Stepper = (() => {
  let steps = [], i = 0, timer = null, cfg = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function Recorder() {
    const r = { steps: [], stack: [], results: [] };
    r.rec = (line, msg, kind, state) => {
      if (r.steps.length >= 3000) throw new Error('TOO_MANY_STEPS');
      r.steps.push({ idx: r.steps.length, line, msg, kind: kind || 'call', stack: r.stack.slice(), results: r.results.slice(), state: state || {} });
    };
    return r;
  }

  function setCode(code) {
    const c = { code };
    const pre = $('code');
    pre.innerHTML = c.code.map((l, n) => {
      const roles = (l.role || '').split(' ').filter(Boolean)
        .map(r => `<span class="rb r-${r}">${r}</span>`).join('');
      const rs = (l.role || '').split(' ').filter(Boolean);
      /* save / prune / explore change from problem to problem; loop / choose / undo do not */
      const cm = rs.some(x => x === 'save' || x === 'prune' || x === 'explore') ? 'diff' : rs.length ? 'common' : '';
      return `<div class="cl" data-id="${l.id || ''}"><span class="cm cm-${cm}" title="${cm === 'common' ? 'same in all five problems' : cm === 'diff' ? 'differs between problems' : ''}"></span><u>${n + 1}</u><span class="rbs">${roles}</span><span class="tx">${esc(l.t)}</span></div>`;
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

/* ---------- Problem 39: Combination Sum ---------- */
const L = (t, role, id) => ({ t, role, id });
const CODE = [
  L('def combination_sum(candidates, target):', '', 'def'),
  L('    candidates.sort()                           # sorted → we can stop early', 'prune', 'sort'),
  L('    result = []', '', ''),
  L('    path = []', '', ''),
  L('', '', ''),
  L('    def backtrack(start, remaining):', '', 'fn'),
  L('        if remaining == 0:                      # exact sum reached', 'save', 'base'),
  L('            result.append(path.copy())          # copy, path keeps changing', 'save', 'save'),
  L('            return', 'save', 'save_ret'),
  L('        for i in range(start, len(candidates)):', 'loop', 'loop'),
  L('            if candidates[i] > remaining:       # too big, and all later ones are bigger', 'prune', 'prune'),
  L('                break', 'prune', 'brk'),
  L('            path.append(candidates[i])          # choose', 'choose', 'choose'),
  L('            backtrack(i, remaining - candidates[i])  # explore (i, not i+1: reuse allowed)', 'explore', 'explore'),
  L('            path.pop()                          # undo', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(0, target)', '', 'start'),
  L('    return result', '', 'ret'),
];

function build(cands, target) {
  const R = Stepper.Recorder(), path = [];
  const c = cands.slice().sort((a, b) => a - b), n = c.length;
  const nodes = [];
  const mk = (parent, kind, label, s1, s2) => {
    const nd = { id: nodes.length, parent, kind, label, s1, s2, kids: [], born: R.steps.length, hitAt: Infinity, closed: Infinity, hit: false, sub: false };
    nodes.push(nd); if (parent !== null) nodes[parent].kids.push(nd.id); return nd;
  };
  let focus = 0;
  const st = (start, rem, cur, found) => ({ c, target, path: path.slice(), start, rem, cur: cur === undefined ? -1 : cur, focus, found: !!found });
  mk(null, 'node', 'start', 'Σ0', 'left ' + target);
  R.stack.push(`combination_sum(candidates=[${cands}], target=${target})`);
  R.rec('def', `Find every <b>unique</b> combination of numbers from [${cands}] that adds up to <b>${target}</b>. A number may be used <b>any number of times</b>, and [2,3] and [3,2] are the same combination, so we must produce it once.`, 'call', st(0, target));
  R.rec('sort', `Sort the candidates → [${c}]. Because they are in increasing order, the moment one candidate is too big, every candidate after it is too big as well.`, 'prune', st(0, target));
  function bt(start, rem, me) {
    const saved = R.results.length;
    focus = me;
    R.stack.push(`backtrack(start=${start}, remaining=${rem})  path=[${path}]`);
    if (rem === 0) {
      nodes[me].hit = true; nodes[me].hitAt = R.steps.length;
      R.rec('base', `remaining = 0 → the path [${path}] adds up to exactly ${target}.`, 'save', st(start, rem));
      R.results.push(`[${path}]`);
      R.rec('save', `Save a <b>copy</b> of [${path}] (the live path list is about to be changed by undo).`, 'save', st(start, rem));
      R.stack.pop(); return;
    }
    for (let i = start; i < n; i++) {
      const v = c[i];
      focus = me;
      R.rec('loop', `Try index i = <b>${i}</b> → candidate <b>${v}</b> (remaining = ${rem}).`, 'loop', st(start, rem, i));
      if (v > rem) {
        const later = n - i - 1;
        const cut = mk(me, 'cut', '✗ ' + v, `${v} > ${rem}`, 'too big');
        focus = cut.id;
        R.rec('prune', `${v} &gt; remaining ${rem} → too big. ${later > 0 ? `Candidates ${c.slice(i + 1)} are even bigger, so none of them can fit either.` : 'No larger candidates are left.'}`, 'prune', st(start, rem, i));
        R.rec('brk', `<b>Break</b> out of the loop: the rest of the range is <b>pruned</b>.`, 'prune', st(start, rem, i));
        focus = me;
        break;
      }
      path.push(v);
      const sum = path.reduce((a, b) => a + b, 0);
      R.rec('choose', `<b>Choose</b> ${v}: path = [${path}], remaining after this = ${rem} − ${v} = ${rem - v}.`, 'choose', st(start, rem, i));
      R.rec('explore', `<b>Explore:</b> backtrack(${i}, ${rem - v}). We pass <b>i</b>, not i+1, so ${v} may be picked again, but we never go back to a smaller index.`, 'call', st(start, rem, i));
      const child = mk(me, 'node', '+' + v, 'Σ' + sum, 'left ' + (rem - v));
      bt(i, rem - v, child.id);
      focus = me;
      path.pop();
      R.rec('undo', `<b>Undo:</b> pop ${v}. path = [${path}]. Now try the next candidate.`, 'undo', st(start, rem, i));
    }
    focus = me;
    nodes[me].closed = R.steps.length;
    R.rec('loop', `No more candidates to try here → return to the caller.`, 'return', st(start, rem, undefined, R.results.length > saved));
    R.stack.pop();
  }
  bt(0, target, 0);
  R.rec('ret', `Done: ${R.results.length} combination(s) add up to ${target}.`, 'return', st(0, target));
  const dfs = id => { const nd = nodes[id]; let h = nd.hit; for (const k of nd.kids) if (dfs(k)) h = true; nd.sub = h; return h; };
  dfs(0);
  R.steps.tree = nodes;
  return R.steps;
}

/* ---------- state panel (next to the code) ---------- */
function renderState(s, el) {
  const { c, target, path, start, rem, cur } = s.state;
  const cells = c.map((v, j) => {
    const used = path.filter(x => x === v).length;
    return `<div class="vc ${used ? 'on' : ''} ${j === cur ? 'cur' : ''} ${j < start || v > rem ? 'dim' : ''}"><b>${v}</b><i>${used ? '×' + used : 'idx ' + j}</i></div>`;
  }).join('');
  const sum = path.reduce((a, b) => a + b, 0);
  el.innerHTML = `<div class="cells">${cells}</div>
  <div class="stat"><span>path: <b>[${path}]</b></span><span>sum: <b>${sum} / ${target}</b></span><span>remaining: <b>${rem}</b></span><span>allowed from index: <b>${start}</b></span></div>
  <div class="muted" style="font-size:13px">Green = in path (×times used) · orange outline = current i · faded = before start index, or bigger than remaining.</div>`;
  renderHuman(s);
  updateTree(s.idx, s.state.focus);
}

/* ---------- human view ---------- */
function humanText(s) {
  const { c, target, path, rem, cur, found } = s.state;
  const sum = path.reduce((a, b) => a + b, 0), v = cur >= 0 ? c[cur] : null;
  switch (s.line) {
    case 'def': return `🎯 Goal: make <b>${target}</b> by adding items from [${c}]. Any item can be used again and again.`;
    case 'sort': return `📏 Line the items up from smallest to biggest: [${c}]. Now "too big" is easy to spot.`;
    case 'loop':
      if (s.kind === 'return') return found
        ? `↩️ Every item from here has been tried. Go back one level.`
        : `🚫 <b>No ways from here.</b> Nothing left fits, and nothing was saved below this point. Go back and pop the previous item.`;
      return `👉 <b>Select</b> ${v}. Sum so far is ${sum}, so there is ${rem} left to fill.`;
    case 'prune': return `❌ Adding ${v} would give ${sum + v}, which is <b>greater than ${target}</b> (${v} &gt; ${rem} left). It overshoots, so don't keep it.`;
    case 'brk': return `⏭️ Items after ${v} are even bigger, so they overshoot too. Stop here: <b>no way</b> to finish using ${v} or anything bigger.`;
    case 'choose': return `➕ <b>Add</b> ${v}: ${sum - v} + ${v} = <b>${sum}</b>. ${sum === target ? 'Exactly the target!' : `Still ${target - sum} short.`}`;
    case 'explore': return `🔁 <b>Repeat with the same item:</b> ${v} may be taken again, with ${rem - v} left to fill.`;
    case 'base': return `✅ Sum is exactly <b>${target}</b>. [${path}] is a valid combination.`;
    case 'save': return `💾 Write down [${path}] in the answer list.`;
    case 'undo': { const nx = c[cur + 1]; return `↩️ <b>Remove (pop)</b> ${v}. Sum goes back to ${sum}. ${nx !== undefined ? `<b>Move to the next item:</b> ${nx}.` : 'There is no next item in the list.'}`; }
    case 'ret': return s.results.length ? `🏁 Done: <b>${s.results.length}</b> way(s) to make ${target}.` : `🏁 Done: <b>no ways</b> to make ${target}.`;
  }
  return '';
}
function renderHuman(s) {
  const $ = id => document.getElementById(id);
  const { c, target, path } = s.state;
  const sum = path.reduce((a, b) => a + b, 0), left = Math.max(0, target - sum);
  const segs = path.map(v => `<div class="seg s${c.indexOf(v) % 5}" style="flex:${v}" title="${v}">${v}</div>`).join('');
  $('meter').innerHTML = `<div class="mbar">${segs}${left ? `<div class="seg left" style="flex:${left}">${left} left</div>` : ''}</div>
    <div class="eq">${path.length ? path.join(' + ') : '0'} = <b>${sum}</b> &nbsp;/&nbsp; target <b>${target}</b></div>`;
  const m = $('hmsg'); m.className = 'vmsg hmsg k-' + s.kind; m.innerHTML = humanText(s);
  $('hctr').textContent = $('ctr').textContent;
  $('h-prev').disabled = $('prev').disabled; $('h-next').disabled = $('next').disabled;
}

/* ---------- live recursion tree ---------- */
let TREE = null, GEL = [], EEL = [];
function drawTree(nodes) {
  TREE = nodes;
  let leaf = 0, maxD = 0;
  const go = (id, d) => {
    const nd = nodes[id]; nd.d = d; maxD = Math.max(maxD, d);
    if (!nd.kids.length) nd.x = leaf++;
    else { nd.kids.forEach(k => go(k, d + 1)); nd.x = (nodes[nd.kids[0]].x + nodes[nd.kids[nd.kids.length - 1]].x) / 2; }
  };
  go(0, 0);
  const W = 66, H = 48, GX = 12, GY = 30, PAD = 10, e = Stepper.esc;
  nodes.forEach(nd => { nd.px = PAD + nd.x * (W + GX); nd.py = PAD + nd.d * (H + GY); });
  const width = PAD * 2 + leaf * (W + GX) - GX, height = PAD * 2 + (maxD + 1) * (H + GY) - GY;
  const edges = nodes.filter(nd => nd.parent !== null).map(nd => {
    const p = nodes[nd.parent];
    return `<line id="te${nd.id}" class="te" x1="${p.px + W / 2}" y1="${p.py + H}" x2="${nd.px + W / 2}" y2="${nd.py}"/>`;
  }).join('');
  const boxes = nodes.map(nd => `<g id="tn${nd.id}" class="tn" transform="translate(${nd.px},${nd.py})"><rect width="${W}" height="${H}" rx="9"/><text class="t1" x="${W / 2}" y="18">${e(nd.label)}</text><text class="t2" x="${W / 2}" y="32">${e(nd.s1)}</text><text class="t3" x="${W / 2}" y="43">${e(nd.s2)}</text></g>`).join('');
  document.getElementById('tree').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Recursion tree">${edges}${boxes}</svg>`;
  GEL = nodes.map(nd => document.getElementById('tn' + nd.id));
  EEL = nodes.map(nd => document.getElementById('te' + nd.id));
}
function updateTree(idx, focus) {
  if (!TREE) return;
  const onpath = new Set();
  for (let id = focus; id !== null && id !== undefined; id = TREE[id].parent) onpath.add(id);
  TREE.forEach((nd, id) => {
    const vis = nd.born <= idx;
    const noway = nd.kind === 'node' && !nd.sub && nd.closed <= idx;
    const cls = 'tn' + (vis ? '' : ' hide') + (nd.kind === 'cut' ? ' cut' : '') + (nd.hit && idx >= nd.hitAt ? ' hit' : '') + (noway ? ' noway' : '') + (onpath.has(id) ? ' onpath' : '') + (id === focus ? ' focus' : '');
    GEL[id].setAttribute('class', cls);
    if (EEL[id]) EEL[id].setAttribute('class', 'te' + (vis ? '' : ' hide') + (onpath.has(id) ? ' onpath' : ''));
  });
  const f = TREE[focus], w = document.getElementById('treewrap');
  if (f && w) { w.scrollLeft = f.px + 33 - w.clientWidth / 2; w.scrollTop = f.py - w.clientHeight / 2; }
}

if (typeof document !== 'undefined') {
  Stepper.init({ code: CODE, render: renderState });
  const g = id => document.getElementById(id);
  g('h-prev').onclick = () => g('prev').click();
  g('h-next').onclick = () => g('next').click();
  g('h-reset').onclick = () => g('reset').click();
  g('h-play').onclick = () => g('play').click();
  new MutationObserver(() => { g('h-play').textContent = g('play').textContent; }).observe(g('play'), { childList: true, characterData: true, subtree: true });
  const run = () => {
    const err = g('err'); err.textContent = '';
    const raw = g('cands').value.split(',').map(x => x.trim()).filter(x => x !== '');
    const cands = raw.map(Number), target = +g('target').value;
    if (!cands.length || cands.length > 5 || cands.some(v => !Number.isInteger(v) || v < 2 || v > 40) || new Set(cands).size !== cands.length) {
      err.textContent = 'Candidates: 1 to 5 distinct integers between 2 and 40, separated by commas (page demo limit is 5; LeetCode allows 30).'; return;
    }
    if (!Number.isInteger(target) || target < 1 || target > 20) {
      err.textContent = 'Target must be an integer from 1 to 20 (page demo limit; LeetCode allows up to 40).'; return;
    }
    try { const steps = build(cands, target); drawTree(steps.tree); Stepper.load(steps); }
    catch (e) { err.textContent = e.message === 'TOO_MANY_STEPS' ? 'That input produces too many steps to step through. Try fewer candidates, bigger candidates, or a smaller target.' : e.message; }
  };
  g('go').onclick = run;
  run();
}
if (typeof module !== 'undefined') module.exports = { build };
