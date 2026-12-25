import { el, btn, keyboard, keys, clueBar } from './common.js?v=20261225180720';
export default ({ puzzle: p, S, root, save, say, finish, isOver, tools }) => {
  const n = p.rows.length, sol = p.rows.join('').toUpperCase(), black = i => sol[i] === '#'; S.v ||= {};
  const words = [], num = {}; let c = 0;
  for (let i = 0; i < n * n; i++) { if (black(i)) continue; const x = i % n, y = Math.floor(i / n), run = (d, ok) => { const r = []; for (let j = i, k = 0; ok(k) && !black(j); j += d, k++) r.push(j); return r; };
    const a = (!x || black(i - 1)) ? run(1, k => x + k < n) : [], d = (!y || black(i - n)) ? run(n, k => y + k < n) : [];
    if (a.length > 1 || d.length > 1) num[i] = ++c; if (a.length > 1) words.push({ dir: 'Across', n: c, cells: a }); if (d.length > 1) words.push({ dir: 'Down', n: c, cells: d }); }
  words.forEach(w => { w.clue = p.clues[w.cells.map(i => sol[i]).join('').toLowerCase()]; });
  words.sort((a, b) => a.dir.localeCompare(b.dir) || a.n - b.n);
  let cur = words[0], at = cur.cells[0], bad = new Set();
  const grid = el('div', { className: 'xw', style: `--n:${n}` }), { bar, text } = clueBar(d => { cur = words[(words.indexOf(cur) + d + words.length) % words.length]; at = cur.cells.find(i => !S.v[i]) ?? cur.cells[0]; show(); }), cells = {}, lines = new Map();
  for (let i = 0; i < n * n; i++) { if (black(i)) { grid.append(el('div')); continue; }
    cells[i] = btn('', () => { const ws = words.filter(w => w.cells.includes(i)); cur = i === at && ws.length > 1 ? ws.find(w => w !== cur) : ws.includes(cur) ? cur : ws[0]; at = i; show(); }, 'cell'); grid.append(cells[i]); }
  const show = () => { for (const i in cells) { const b = cells[i], v = S.v[i] || ''; b.className = `cell${+i === at ? ' s' : cur.cells.includes(+i) ? ' w' : ''}${bad.has(+i) ? ' x' : ''}`; b.replaceChildren(...(num[i] ? [el('small', {}, String(num[i]))] : []), v); b.setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}, ${v || 'empty'}`); }
    text.textContent = `${cur.n} ${cur.dir}: ${cur.clue} (${cur.cells.length})`; lines.forEach((b, w) => { b.className = w === cur ? 'w' : ''; b.style.opacity = w.cells.every(i => S.v[i]) ? .55 : 1; }); };
  const test = () => { const all = Object.keys(cells); if (all.every(i => S.v[i] === sol[i])) finish('Crossword solved!'); else if (all.every(i => S.v[i])) say('Full, but something isn’t right. Try Check'); };
  const put = (i, v) => { S.v[i] = v; bad.delete(i); save(); };
  const key = k => { if (isOver()) return; const j = cur.cells.indexOf(at);
    if (k === 'Backspace') { if (S.v[at]) put(at, ''); else if (j > 0) { at = cur.cells[j - 1]; put(at, ''); } }
    else if (k.startsWith('Arrow')) { const across = /Left|Right/.test(k), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[k], t = at + d; if (cells[t] && (!across || Math.floor(t / n) === Math.floor(at / n))) { at = t; cur = words.find(w => w.cells.includes(t) && w.dir === (across ? 'Across' : 'Down')) || words.find(w => w.cells.includes(t)); } }
    else if (k.length === 1) { put(at, k); if (j < cur.cells.length - 1) at = cur.cells[j + 1]; show(); return test(); }
    show(); };
  const lists = el('div', { className: 'lists' });
  for (const d of ['Across', 'Down']) lists.append(el('div', {}, el('h2', {}, d), ...words.filter(w => w.dir === d).map(w => { const b = btn(`${w.n}. ${w.clue} (${w.cells.length})`, () => { cur = w; at = w.cells.find(i => !S.v[i]) ?? w.cells[0]; show(); }, ''); lines.set(w, b); return b; })));
  const kb = keyboard(key); kb.prepend(bar); // clue stays in view above the keys
  tools(btn('Check', () => { if (isOver()) return; bad = new Set(Object.keys(cells).map(Number).filter(i => S.v[i] && S.v[i] !== sol[i])); show(); say(bad.size ? `${bad.size} wrong letter${bad.size > 1 ? 's' : ''}` : 'All correct so far'); }), btn('Reveal', () => { if (!isOver()) key(sol[at]); }));
  root.append(grid, lists, kb);
  keys(key); show();
};
