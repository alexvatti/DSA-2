const L = (t, role, id) => ({ t, role, id });
const PROBLEMS = {
  '401-binary-watch': { title: '401 Binary Watch', code: [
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
] },
  '1863-subset-xor': { title: '1863 Subset XOR Totals', code: [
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
] },
  '1863-v2': { title: '1863 Subset XOR — v2 (subsets first)', code: [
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
] },
  '77-combinations': { title: '77 Combinations', code: [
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
] },
  '78-subsets': { title: '78 Subsets', code: [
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
] }
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const COMMON = ['loop', 'choose', 'explore', 'undo'], DIFF = ['save', 'prune'];
function cat(line) {
  const r = (line.role || '').split(' ').filter(Boolean);
  if (r.some(x => DIFF.includes(x))) return 'diff';
  if (r.some(x => COMMON.includes(x))) return 'common';
  return 'setup';
}
function draw(sel, key, mode) {
  const el = document.getElementById(sel);
  el.innerHTML = PROBLEMS[key].code.map((l, n) => {
    const roles = (l.role || '').split(' ').filter(Boolean).map(r => `<span class="rb r-${r}">${r}</span>`).join('');
    const c = cat(l), dim = mode !== 'all' && mode !== c && l.t.trim() !== '';
    return `<div class="cl c-${c}${dim ? ' faded' : ''}"><u>${n + 1}</u><span class="rbs">${roles}</span><span class="tx">${esc(l.t)}</span></div>`;
  }).join('');
}
function render() {
  const a = document.getElementById('selA').value, b = document.getElementById('selB').value;
  const mode = document.querySelector('input[name=mode]:checked').value;
  draw('codeA', a, mode); draw('codeB', b, mode);
}
if (typeof document !== 'undefined') {
  const opts = Object.keys(PROBLEMS).map(k => `<option value="${k}">${PROBLEMS[k].title}</option>`).join('');
  ['selA', 'selB'].forEach((id, n) => { const s = document.getElementById(id); s.innerHTML = opts; s.selectedIndex = n === 0 ? 3 : 2; s.onchange = render; });
  document.querySelectorAll('input[name=mode]').forEach(r => r.onchange = render);
  render();
}
