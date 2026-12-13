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

/* ---------- Problem 401: Binary Watch ---------- */
const L = (t, role, id) => ({ t, role, id });
const CODE = [
  L('def readBinaryWatch(turnedOn):', '', 'def'),
  L('    leds = [("h", 1), ("h", 2), ("h", 4), ("h", 8),', '', ''),
  L('            ("m", 1), ("m", 2), ("m", 4), ("m", 8), ("m", 16), ("m", 32)]', '', ''),
  L('    result = []', '', ''),
  L('', '', ''),
  L('    def backtrack(start, remaining, hour, minute):', '', 'fn'),
  L('        if hour > 11 or minute > 59:        # impossible time', 'prune', 'prune'),
  L('            return', 'prune', 'prune_ret'),
  L('        if remaining == 0:                  # exactly turnedOn LEDs used', 'save', 'base'),
  L('            result.append(f"{hour}:{minute:02d}")', 'save', 'save'),
  L('            return', 'save', 'save_ret'),
  L('        for i in range(start, len(leds)):   # which LED next?', 'loop', 'loop'),
  L('            kind, v = leds[i]', '', 'unpack'),
  L('            if kind == "h":', '', 'ifh'),
  L('                backtrack(i + 1, remaining - 1, hour + v, minute)   # turn on', 'choose explore', 'call_h'),
  L('            else:', '', ''),
  L('                backtrack(i + 1, remaining - 1, hour, minute + v)   # turn on', 'choose explore', 'call_m'),
  L('            # undo: nothing to do, hour/minute were passed by value', 'undo', 'undo'),
  L('', '', ''),
  L('    backtrack(0, turnedOn, 0, 0)', '', 'start'),
  L('    return result', '', 'ret'),
];
const LEDS = [['h', 1], ['h', 2], ['h', 4], ['h', 8], ['m', 1], ['m', 2], ['m', 4], ['m', 8], ['m', 16], ['m', 32]];

function build(turnedOn) {
  const R = Stepper.Recorder(), lit = [];
  const st = (h, m, rem) => ({ lit: lit.slice(), h, m, rem });
  const T = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
  R.stack.push(`readBinaryWatch(turnedOn=${turnedOn})`);
  R.rec('def', `We must find every time that can be shown with exactly <b>${turnedOn}</b> LED(s) on. Start: all 10 LEDs off.`, 'call', st(0, 0, turnedOn));
  function bt(start, rem, h, m) {
    R.stack.push(`backtrack(start=${start}, remaining=${rem}, hour=${h}, minute=${m})`);
    if (h > 11 || m > 59) {
      R.rec('prune', `hour=${h}, minute=${m} → <b>${h > 11 ? 'hour > 11' : 'minute > 59'}</b>. Turning on more LEDs only adds, so it can never become valid. <b>Prune</b>.`, 'prune', st(h, m, rem));
      R.stack.pop(); return;
    }
    if (rem === 0) {
      R.rec('base', `remaining = 0 → exactly ${turnedOn} LEDs are on. Time ${T(h, m)} is valid.`, 'save', st(h, m, rem));
      R.results.push(T(h, m));
      R.rec('save', `Save <b>"${T(h, m)}"</b> (minute padded to 2 digits, hour not padded).`, 'save', st(h, m, rem));
      R.stack.pop(); return;
    }
    for (let i = start; i < LEDS.length; i++) {
      const [k, v] = LEDS[i];
      R.rec('loop', `remaining=${rem} &gt; 0, so try LED <b>#${i}</b> (${k === 'h' ? 'hour' : 'minute'} LED worth ${v}).`, 'loop', st(h, m, rem));
      lit.push(i);
      R.rec(k === 'h' ? 'call_h' : 'call_m', `<b>Choose + explore:</b> turn LED #${i} on → ${k === 'h' ? 'hour' : 'minute'} becomes ${k === 'h' ? h + v : m + v}; recurse with start=${i + 1} (later LEDs only) and remaining=${rem - 1}.`, 'choose', st(h, m, rem));
      bt(i + 1, rem - 1, k === 'h' ? h + v : h, k === 'm' ? m + v : m);
      lit.pop();
      R.rec('undo', `Back from LED #${i}. <b>Undo</b> is automatic: the child got its own copies of hour/minute, ours are still ${h}/${m}. Next LED.`, 'undo', st(h, m, rem));
    }
    R.rec('loop', `Every LED from #${start} to #9 has been tried. Loop ends → return to the caller.`, 'return', st(h, m, rem));
    R.stack.pop();
  }
  bt(0, turnedOn, 0, 0);
  R.rec('ret', `All branches explored. Return the ${R.results.length} saved time(s).`, 'return', st(0, 0, 0));
  return R.steps;
}

function renderState(s, el) {
  const { lit, h, m, rem } = s.state, bad = h > 11 || m > 59;
  const bulb = i => `<div class="vc ${lit.includes(i) ? 'on' : ''}"><b>${LEDS[i][1]}</b><i>LED #${i}</i></div>`;
  el.innerHTML = `<div class="led"><div class="grp"><small>HOURS (4 LEDs)</small><div class="cells">${[0, 1, 2, 3].map(bulb).join('')}</div></div>
  <div class="grp"><small>MINUTES (6 LEDs)</small><div class="cells">${[4, 5, 6, 7, 8, 9].map(bulb).join('')}</div></div></div>
  <div class="stat"><span>Reading so far: <span class="clock ${bad ? 'bad' : ''}">${h}:${String(m).padStart(2, '0')}</span></span>
  <span>LEDs still to turn on: <b>${rem}</b></span></div>`;
}

if (typeof document !== 'undefined') {
  Stepper.init({ code: CODE, render: renderState });
  const run = () => Stepper.load(build(+document.getElementById('turned').value));
  document.getElementById('turned').onchange = run;
  run();
}
if (typeof module !== 'undefined') module.exports = { build };
