/* Shared step-through engine. Problem scripts build an array of steps by running the
   real algorithm with a Recorder; this file only draws them. */
const Stepper = (() => {
  let steps = [], i = 0, timer = null, cfg = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function Recorder() {
    const r = { steps: [], stack: [], results: [] };
    r.rec = (line, msg, kind, state) => {
      if (r.steps.length >= 6000) throw new Error('TOO_MANY_STEPS');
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
      const cm = l.cm || (rs.some(x => x === 'save' || x === 'prune' || x === 'explore') ? 'diff' : rs.length ? 'common' : '');
      return `<div class="cl" data-id="${l.id || ''}"><span class="cm cm-${cm}" title="${cm === 'common' ? 'same in all six problems' : cm === 'diff' ? 'differs between problems' : ''}"></span><u>${n + 1}</u><span class="rbs">${roles}</span><span class="tx">${esc(l.t)}</span></div>`;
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

/* ---------- Problem 46: Permutations ---------- */
const L = (t, role, id, cm) => ({ t, role, id, cm });
const CODE = [
  L('def permute(nums):', '', 'def'),
  L('    result = []', '', ''),
  L('    path = []', '', ''),
  L('    used = [False] * len(nums)                  # which items are already in path', '', 'usedinit', 'diff'),
  L('', '', ''),
  L('    def backtrack():', '', 'fn'),
  L('        if len(path) == len(nums):              # every slot filled', 'save', 'base'),
  L('            result.append(path.copy())          # copy, path keeps changing', 'save', 'save'),
  L('            return', 'save', 'save_ret'),
  L('        for i in range(len(nums)):              # any item may go in this slot', 'loop', 'loop', 'diff'),
  L('            if used[i]: continue                # already in path → skip', 'prune', 'skip'),
  L('            used[i] = True                      # choose: mark it used', 'choose', 'mark', 'diff'),
  L('            path.append(nums[i])                # choose: fill the slot', 'choose', 'choose'),
  L('            backtrack()                         # explore (no start: order matters)', 'explore', 'explore'),
  L('            path.pop()                          # undo: empty the slot', 'undo', 'undo'),
  L('            used[i] = False                     # undo: mark it free again', 'undo', 'unmark', 'diff'),
  L('', '', ''),
  L('    backtrack()', '', 'start'),
  L('    return result', '', 'ret'),
];

function build(nums) {
  const R = Stepper.Recorder(), path = [], n = nums.length, used = nums.map(() => false);
  const nodes = [];
  const mk = (parent, kind, label, s1, s2) => {
    const nd = { id: nodes.length, parent, kind, label, s1, s2, kids: [], born: R.steps.length, hitAt: Infinity, closed: Infinity, hit: false, sub: false };
    nodes.push(nd); if (parent !== null) nodes[parent].kids.push(nd.id); return nd;
  };
  let focus = 0;
  const st = (cur, found) => ({ nums, n, path: path.slice(), used: used.slice(), cur: cur === undefined ? -1 : cur, focus, found: !!found });
  mk(null, 'node', 'start', '[ ]', `0/${n} filled`);
  R.stack.push(`permute(nums=[${nums}])`);
  R.rec('def', `Arrange all <b>${n}</b> numbers of [${nums}] in <b>every possible order</b>. Order matters, so ${n > 1 ? `[${nums[0]},${nums[1]}] and [${nums[1]},${nums[0]}] are two different answers` : 'there is just one arrangement'}. We expect ${n}! = <b>${[...Array(n).keys()].reduce((a, k) => a * (k + 1), 1)}</b> results.`, 'call', st());
  function bt(me) {
    const saved = R.results.length;
    focus = me;
    R.stack.push(`backtrack()  path=[${path}]`);
    if (path.length === n) {
      nodes[me].hit = true; nodes[me].hitAt = R.steps.length;
      R.rec('base', `len(path) = ${path.length} = len(nums) → every slot is filled.`, 'save', st());
      R.results.push(`[${path}]`);
      R.rec('save', `Save a <b>copy</b> of [${path}] (the live path list is about to be changed by undo).`, 'save', st());
      R.stack.pop(); return;
    }
    for (let i = 0; i < n; i++) {
      const v = nums[i];
      focus = me;
      R.rec('loop', `Slot ${path.length + 1} of ${n}: try index i = <b>${i}</b> → item <b>${v}</b>.`, 'loop', st(i));
      if (used[i]) {
        R.rec('skip', `used[${i}] is True → ${v} is already in [${path}]. <b>Skip</b> it: an item can appear only once per answer.`, 'prune', st(i));
        continue;
      }
      used[i] = true;
      R.rec('mark', `<b>Choose (1/2):</b> mark ${v} as used.`, 'choose', st(i));
      path.push(v);
      R.rec('choose', `<b>Choose (2/2):</b> put ${v} in slot ${path.length}: path = [${path}].`, 'choose', st(i));
      R.rec('explore', `<b>Explore:</b> backtrack() for slot ${path.length + 1}. There is <b>no start</b> argument: the next loop scans from index 0 again, because an earlier item may go later (order matters).`, 'call', st(i));
      const child = mk(me, 'node', '+' + v, path.join(','), `slot ${path.length}/${n}`);
      bt(child.id);
      focus = me;
      path.pop();
      R.rec('undo', `<b>Undo (1/2):</b> pop ${v}. path = [${path}].`, 'undo', st(i));
      used[i] = false;
      R.rec('unmark', `<b>Undo (2/2):</b> mark ${v} as free again, otherwise later answers could never use it. Now try the next item.`, 'undo', st(i));
    }
    focus = me;
    nodes[me].closed = R.steps.length;
    R.rec('loop', `Every item has been tried for this slot → return to the caller.`, 'return', st(undefined, R.results.length > saved));
    R.stack.pop();
  }
  bt(0);
  R.rec('ret', `Done: ${R.results.length} permutation(s) = ${n}!.`, 'return', st());
  const dfs = id => { const nd = nodes[id]; let h = nd.hit; for (const k of nd.kids) if (dfs(k)) h = true; nd.sub = h; return h; };
  dfs(0);
  R.steps.tree = nodes;
  return R.steps;
}

/* ---------- state panel (next to the code) ---------- */
function renderState(s, el) {
  const { nums, n, path, used, cur } = s.state;
  const cells = nums.map((v, j) => `<div class="vc ${used[j] ? 'on' : ''} ${j === cur ? 'cur' : ''}"><b>${v}</b><i>${used[j] ? 'used' : 'idx ' + j}</i></div>`).join('');
  el.innerHTML = `<div class="cells">${cells}</div>
  <div class="stat"><span>path: <b>[${path}]</b></span><span>filled: <b>${path.length} / ${n}</b></span><span>used: <b>[${used.map(u => (u ? 'T' : 'F'))}]</b></span></div>
  <div class="muted" style="font-size:13px">Green = used (in path) · orange outline = current i · the loop always scans every index.</div>`;
  renderHuman(s);
  updateTree(s.idx, s.state.focus);
}

/* ---------- human view ---------- */
function humanText(s) {
  const { nums, n, path, cur } = s.state;
  const v = cur >= 0 ? nums[cur] : null, nx = cur >= 0 ? nums[cur + 1] : undefined;
  switch (s.line) {
    case 'def': return `🎯 Goal: put all <b>${n}</b> items [${nums}] into ${n} slots, in every possible order. Order matters.`;
    case 'loop':
      if (s.kind === 'return') return path.length === 0 && s.idx > 0
        ? `🏁 Every item has been tried for the first slot. Nothing is left to explore.`
        : `↩️ Every item has been tried for slot ${path.length + 1}. Go back one level and pop the previous item.`;
      return `👀 Slot ${path.length + 1} of ${n}: look at item <b>${v}</b>. Is it still free?`;
    case 'skip': return `⛔ ${v} is already used in [${path}] → <b>skip</b> it. Each item can be used only once per answer.`;
    case 'mark': return `🔒 ${v} is free. <b>Mark it used.</b>`;
    case 'choose': return `➕ <b>Put ${v} in slot ${path.length}</b>: [${path}]. ${path.length === n ? 'All slots are full!' : `${n - path.length} slot(s) still empty.`}`;
    case 'explore': return path.length === n
      ? `🔁 Look at the next slot: there is none left, so this arrangement is complete.`
      : `🔁 <b>Repeat for slot ${path.length + 1}</b>, and <b>scan the items from the start again</b>. An item that came earlier may go later: that is what "order matters" means.`;
    case 'base': return `✅ All ${n} slots are filled: [${path}] is one permutation.`;
    case 'save': return `💾 Write down [${path}] in the answer list.`;
    case 'undo': return `↩️ <b>Remove (pop)</b> ${v} from the last slot.`;
    case 'unmark': return `🔓 Mark ${v} as free again. ${nx !== undefined ? `<b>Move to the next item:</b> ${nx}.` : 'There is no next item, so this slot is finished.'}`;
    case 'ret': return `🏁 Done: <b>${s.results.length}</b> permutation(s).`;
  }
  return '';
}
function renderHuman(s) {
  const $ = id => document.getElementById(id);
  const { nums, n, path, used, cur } = s.state;
  const slots = Array.from({ length: n }, (_, k) => path[k] !== undefined
    ? `<div class="slot f s${nums.indexOf(path[k]) % 5}">${path[k]}</div>`
    : `<div class="slot${k === path.length ? ' next' : ''}"></div>`).join('');
  const pool = nums.map((v, j) => `<div class="pit ${used[j] ? 'used' : ''} ${j === cur ? 'cur' : ''}">${v}<i>${used[j] ? 'in use' : 'free'}</i></div>`).join('');
  $('meter').innerHTML = `<div class="rowlbl">Slots, filled left to right (order matters)</div><div class="slots">${slots}</div>
    <div class="rowlbl">Items</div><div class="pool">${pool}</div>
    <div class="eq">path = [${path}] &nbsp;·&nbsp; filled <b>${path.length}/${n}</b></div>`;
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
  const boxes = nodes.map(nd => `<g id="tn${nd.id}" class="tn" transform="translate(${nd.px},${nd.py})"><rect width="${W}" height="${H}" rx="9"/><text class="t1" x="${W / 2}" y="18">${e(nd.label)}</text><text class="t2" x="${W / 2}" y="32"${nd.s1.length > 9 ? ' textLength="58" lengthAdjust="spacingAndGlyphs"' : ''}>${e(nd.s1)}</text><text class="t3" x="${W / 2}" y="43">${e(nd.s2)}</text></g>`).join('');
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
    const cls = 'tn' + (vis ? '' : ' hide') + (nd.hit && idx >= nd.hitAt ? ' hit' : '') + (onpath.has(id) ? ' onpath' : '') + (id === focus ? ' focus' : '');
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
    const raw = g('nums').value.split(',').map(x => x.trim()).filter(x => x !== '');
    const nums = raw.map(Number);
    if (!nums.length || nums.length > 5 || nums.some(v => !Number.isInteger(v) || v < -10 || v > 10) || new Set(nums).size !== nums.length) {
      err.textContent = 'nums: 1 to 5 distinct integers between -10 and 10, separated by commas (page demo limit is 5; LeetCode allows 6).'; return;
    }
    try { const steps = build(nums); drawTree(steps.tree); Stepper.load(steps); }
    catch (e) { err.textContent = e.message === 'TOO_MANY_STEPS' ? 'That input produces too many steps to step through. Try fewer numbers.' : e.message; }
  };
  g('go').onclick = run;
  run();
}
if (typeof module !== 'undefined') module.exports = { build };
