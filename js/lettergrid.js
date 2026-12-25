import { el, btn, keys, shuffle } from './common.js?v=20261225181526';
export default ({ puzzle: p, S, root, save, say, finish, isOver }) => {
  S.found ||= []; S.bonus ||= []; S.shown ||= [];
  const cellsOf = w => [...w.word].map((_, i) => `${w.row + (w.dir === 'down' ? i : 0)},${w.col + (w.dir === 'down' ? 0 : i)}`);
  const cells = {}, sol = {}, order = shuffle([...p.letters]); let sel = [];
  const grid = el('div', { className: 'cells', style: `--cols:${p.cols};--rows:${p.rows}` });
  for (const w of p.words) cellsOf(w).forEach((k, i) => { sol[k] = w.word[i]; });
  for (const k in sol) { const [r, c] = k.split(','); cells[k] = el('i', { style: `grid-area:${+r + 1}/${+c + 1}` }); grid.append(cells[k]); }
  const entry = el('div', { className: 'entry' }), wheel = el('div', { className: 'wheel' }), info = el('p', { className: 'soft', style: 'text-align:center' });
  const show = () => {
    const open = new Set([...S.shown, ...p.words.filter(w => S.found.includes(w.word)).flatMap(cellsOf)]);
    for (const k in cells) { const on = open.has(k); cells[k].textContent = on ? sol[k] : ''; cells[k].className = on ? 'on' : ''; }
    entry.textContent = sel.map(i => order[i]).join(''); [...wheel.children].forEach((b, i) => b.classList.toggle('on', sel.includes(i)));
    info.textContent = `${S.found.length} of ${p.words.length} words` + (S.bonus.length ? `, plus ${S.bonus.length} bonus` : '');
    return open;
  };
  const settle = () => { // words completed by crossings or hints count as found
    const open = show(); for (const w of p.words) if (!S.found.includes(w.word) && cellsOf(w).every(k => open.has(k))) S.found.push(w.word);
    show(); save(); if (S.found.length === p.words.length) finish('Grid complete!', S.bonus.length ? `And ${S.bonus.length} bonus word${S.bonus.length > 1 ? 's' : ''}.` : ''); };
  const enter = () => {
    const w = sel.map(i => order[i]).join(''); sel = []; if (isOver() || !w) return show();
    if (S.found.includes(w) || S.bonus.includes(w)) say('You already have that one'); else if (p.words.some(x => x.word === w)) { S.found.push(w); say('Good'); }
    else if (p.bonus.includes(w)) { S.bonus.push(w); say('Bonus word!'); } else say(w.length < 3 ? 'Words need at least three letters' : 'Not in the word list');
    settle(); };
  const draw = () => { sel = []; wheel.replaceChildren(...order.map((c, i) => { const a = i / order.length * 2 * Math.PI - Math.PI / 2, b = el('button', { type: 'button' }, c); b.style.left = `calc(${145 + 98 * Math.cos(a)}px*var(--k))`; b.style.top = `calc(${145 + 98 * Math.sin(a)}px*var(--k))`;
    b.onclick = e => { if (e.detail === 0) tap(i); }; return b; })); show(); }; // detail 0 = keyboard/VoiceOver; touches are handled below
  const tap = i => { if (sel.at(-1) === i) sel.pop(); else if (!sel.includes(i)) sel.push(i); show(); };
  let drag = null;
  const at = e => [...wheel.children].findIndex(b => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < r.width * .47; });
  wheel.onpointerdown = e => { const i = at(e); if (i < 0 || isOver()) return; wheel.setPointerCapture(e.pointerId); drag = { first: i, moved: false }; };
  wheel.onpointermove = e => { if (!drag) return; const i = at(e); if (i < 0) return;
    if (!drag.moved) { if (i === drag.first) return; drag.moved = true; sel = [drag.first]; }
    if (i === sel.at(-2)) sel.pop(); else if (!sel.includes(i)) sel.push(i); show(); };
  wheel.onpointerup = () => { if (!drag) return; const d = drag; drag = null; d.moved ? enter() : tap(d.first); };
  wheel.onpointercancel = () => { drag = null; sel = []; show(); };
  keys(k => { if (isOver()) return; if (k === 'Enter') enter(); else if (k === 'Backspace') { sel.pop(); show(); } else { const i = order.findIndex((c, j) => c === k.toLowerCase() && !sel.includes(j)); if (i >= 0) { sel.push(i); show(); } } });
  const hint = () => { if (isOver()) return; const open = show(), k = shuffle(Object.keys(sol).filter(x => !open.has(x)))[0]; if (k) { S.shown.push(k); settle(); } };
  root.classList.add('lg');
  root.append(grid, info, entry, el('div', { className: 'pad' }, wheel, el('div', { className: 'btns' }, btn('Delete', () => { sel.pop(); show(); }), btn('Shuffle', () => { shuffle(order); draw(); }), btn('Hint', hint), btn('Enter', enter, 'btn go'))));
  draw();
};
