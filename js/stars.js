import { el, btn, keys } from './common.js?v=20261225181526';
import { nextHint } from './star-hints.js?v=20261225181526';
const N = 10, C = N * N, IDX = [...Array(C).keys()], row = i => i / N | 0, col = i => i % N;
const near = (a, b) => a !== b && Math.abs(row(a) - row(b)) < 2 && Math.abs(col(a) - col(b)) < 2;
const NB = IDX.map(i => IDX.filter(j => near(i, j)));
const STAR = 1, DOT = 2;
export const unitsOf = g => [row, col, i => +g[i]].flatMap(f => [...Array(N).keys()].map(k => IDX.filter(i => f(i) === k)));
// Everything that follows from the player's own marks. It only looks at the marks, never at the solution,
// so changing or undoing a mark also takes back whatever was filled in because of it.
export function autofill(marks, units) {
  const v = marks.slice();
  for (let changed = true; changed;) {
    changed = false; const set = (i, x) => { if (!v[i]) { v[i] = x; changed = true; } };
    for (const i of IDX) if (v[i] === STAR) NB[i].forEach(j => set(j, DOT)); // around a star
    for (const u of units) {
      const stars = u.filter(i => v[i] === STAR).length, free = u.filter(i => !v[i]);
      if (stars >= 2) free.forEach(i => set(i, DOT)); // already has its two stars
      else if (free.length === 2 - stars && !free.some(a => free.some(b => near(a, b)))) { free.forEach(i => set(i, STAR)); if (free.length) break; } // only just enough squares left
    }
  }
  return v;
}
// Rows, columns or areas that break the rules or can no longer hold two stars, and stars that touch
export function problems(v, units) {
  const bad = new Set();
  for (const u of units) { const stars = u.filter(i => v[i] === STAR), free = u.filter(i => !v[i]), need = 2 - stars.length;
    if (need < 0 || free.length < need || (need === 2 && !free.some(a => free.some(b => a !== b && !near(a, b))))) u.forEach(i => bad.add(i)); }
  for (const i of IDX) if (v[i] === STAR && NB[i].some(j => v[j] === STAR)) bad.add(i);
  return bad;
}
// Colour the areas so that no two neighbours match
function colours(g) {
  const next = [...Array(N)].map(() => new Set()), c = [];
  for (const i of IDX) for (const j of [col(i) < N - 1 ? i + 1 : i, i + N < C ? i + N : i]) if (g[i] !== g[j]) { next[g[i]].add(+g[j]); next[g[j]].add(+g[i]); }
  const go = k => { if (k === N) return true; for (let x = 0; x < 4; x++) if (![...next[k]].some(n => c[n] === x)) { c[k] = x; if (go(k + 1)) return true; c[k] = undefined; } return false; };
  go(0); return c;
}
// All the lines in one drawing on top of the squares, so they join up with no gaps
function lines(g) {
  let bold = '';
  for (const i of IDX) { const x = col(i), y = row(i); if (x < N - 1 && g[i] !== g[i + 1]) bold += `M${x + 1} ${y}v1`; if (y < N - 1 && g[i] !== g[i + N]) bold += `M${x} ${y + 1}h1`; }
  const thin = [...Array(N - 1).keys()].map(k => `M${k + 1} 0v${N}M0 ${k + 1}h${N}`).join('');
  return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><path class="thin" d="${thin}"/><path d="${bold}"/><rect width="${N}" height="${N}"/></svg>`;
}
export default ({ puzzle: p, S, root, save, say, finish, isOver, tools }) => {
  const units = unitsOf(p.areas), on = localStorage.getItem('wp:autofill') !== 'off'; // one setting for every puzzle
  let past = [], future = []; // for undo and redo
  S.m ||= Array(C).fill(0);
  if (!on && S.auto) S.m = autofill(S.m, units); // auto-fill was switched off in another puzzle: keep what it had filled in here
  S.auto = on;
  let v = [], at = -1;
  const grid = el('div', { className: 'stars' });
  const tint = colours(p.areas), cells = IDX.map(i => { const b = el('button', { type: 'button', className: 'a' + tint[p.areas[i]] });
    b.onclick = e => { if (e.detail === 0) tap(i); }; grid.append(b); return b; });
  grid.insertAdjacentHTML('beforeend', lines(p.areas));
  const step = (from, to) => { if (!from.length || isOver()) return; closeHint(); to.push(S.m); S.m = from.pop(); show(); save(); test(); };
  const undo = btn('Undo', () => step(past, future)), redo = btn('Redo', () => step(future, past)), auto = btn('', () => { closeHint(); if (S.auto) { S.m = v.slice(); [past, future] = [past, future].map(a => a.map(m => autofill(m, units))); } // switching off keeps everything filled in so far
    S.auto = !S.auto; try { localStorage.setItem('wp:autofill', S.auto ? 'on' : 'off'); } catch {} show(); save(); if (S.auto) test(); });
  let hint = null; // { stages, targets, put, n }
  const show = () => {
    v = S.auto ? autofill(S.m, units) : S.m; const bad = problems(v, units);
    cells.forEach((b, i) => { b.textContent = ['', '★', '•'][v[i]]; b.classList.toggle('dot', v[i] === DOT); b.classList.toggle('star', v[i] === STAR); b.classList.toggle('bad', bad.has(i));
      b.setAttribute('aria-label', `Row ${row(i) + 1}, column ${col(i) + 1}, area ${+p.areas[i] + 1}, ${['empty', 'star', 'dot'][v[i]]}`); });
    auto.textContent = `Auto: ${S.auto ? 'on' : 'off'}`; auto.setAttribute('aria-pressed', S.auto); undo.disabled = !past.length; redo.disabled = !future.length; };
  const test = () => { if (v.filter(x => x === STAR).length === 2 * N && !problems(v, units).size) { closeHint(); finish('Solved'); } };
  const change = fn => { closeHint(); past.push(S.m.slice()); future = []; fn(); show(); save(); };
  const tap = i => { if (isOver()) return;
    if (v[i] && !S.m[i]) return say('Filled in automatically. Change your own marks to clear it');
    change(() => { S.m[i] = (S.m[i] ? { [DOT]: STAR, [STAR]: 0 }[S.m[i]] : DOT); }); test(); };
  // tap: dot, star, empty. Slide: a line of dots, undone as one step
  let drag = null;
  const cellAt = e => { const r = grid.getBoundingClientRect(), x = Math.floor((e.clientX - r.x) / r.width * N), y = Math.floor((e.clientY - r.y) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  grid.onpointerdown = e => { if (isOver() || !e.isPrimary || e.button) return; drag = { first: cellAt(e), moved: false }; if (drag.first < 0) drag = null; else grid.setPointerCapture(e.pointerId); };
  grid.onpointermove = e => { if (!drag) return; const i = cellAt(e); if (i < 0 || (!drag.moved && i === drag.first)) return;
    const todo = (drag.moved ? [i] : [drag.first, i]).filter(j => !v[j]); if (!drag.moved) { closeHint(); drag.moved = true; past.push(S.m.slice()); }
    if (todo.length) { todo.forEach(j => { S.m[j] = DOT; }); show(); } };
  const end = up => () => { if (!drag) return; const d = drag; drag = null; if (d.moved) { if (String(past.at(-1)) === String(S.m)) past.pop(); else future = []; show(); save(); test(); } else if (up) tap(d.first); };
  grid.onpointerup = end(true); grid.onpointercancel = end(false);
  keys(k => { if (k === 'Backspace') undo.click(); });
  const check = () => { if (isOver()) return; const wrong = IDX.filter(i => S.m[i] && (S.m[i] === STAR) !== p.stars.includes(i)).length; say(wrong ? `${wrong} of your marks ${wrong > 1 ? 'are' : 'is'} wrong` : 'No mistakes so far'); };
  // Hints only appear when asked for. They never mention mistakes (that's what Check is for): marks that are wrong are worked around.
  const text = el('p', { role: 'status' }), more = btn('', () => { if (hint.n < hint.stages.length - 1) { hint.n++; drawHint(); } else { const { targets, put } = hint; change(() => targets.forEach(i => { S.m[i] = put; })); test(); } }, 'btn go');
  const panel = el('div', { className: 'hint', hidden: true }, el('div', { className: 'btns' }, btn('Close', () => closeHint()), more), text);
  const drawHint = () => { const s = hint.stages[hint.n], has = (a, i) => !!a && a.includes(i); grid.classList.add('hinting'); panel.hidden = false; bar.hidden = true; text.textContent = s.text;
    more.textContent = hint.n === hint.stages.length - 1 ? 'Fill it in' : hint.n ? 'Next' : 'Tell me more';
    cells.forEach((b, i) => { b.classList.toggle('focus', has(s.focus, i) || has(s.ring, i)); b.classList.toggle('ring', has(s.ring, i)); b.classList.toggle('ifstar', has(s.stars, i)); b.classList.toggle('ifdot', has(s.dots, i)); }); };
  function closeHint() { if (!hint) return; hint = null; grid.classList.remove('hinting'); panel.hidden = true; bar.hidden = false; cells.forEach(b => b.classList.remove('focus', 'ring', 'ifstar', 'ifdot')); }
  const ask = () => { if (isOver()) return; const wrong = new Set(IDX.filter(i => v[i] && (v[i] === STAR) !== p.stars.includes(i)));
    hint = nextHint(v.map((x, i) => wrong.has(i) ? 0 : x), p.areas, units, tint, wrong); if (!hint) return say('No hint from this position. Try undoing a few moves'); hint.n = 0; drawHint(); };
  tools(undo, redo);
  const bar = el('div', { className: 'btns' }, btn('Hint', ask, 'btn go'), btn('Check', check), auto, btn('Restart', () => { if (!isOver() && S.m.some(Boolean)) change(() => { S.m = Array(C).fill(0); }); }));
  root.append(grid, bar, panel);
  show();
};
