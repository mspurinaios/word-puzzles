import { el, btn, keyboard, keys } from './common.js';
export default ({ puzzle: p, S, root, save, say, finish, isOver }) => {
  const sol = p.quote.toUpperCase().replace(/[^A-Z]/g, ''); S.v ||= {};
  let inQuote = false, ci = 0, at = p.clues[0].map[0], bad = new Set(); // at = position in the quotation
  const owner = {}; p.clues.forEach((c, i) => c.map.forEach(q => { owner[q] = i; }));
  const qc = {}, ac = {}, quote = el('div', { className: 'quote' }), list = el('div', { className: 'acl' }); let q = 0;
  for (const w of p.quote.split(' ')) { const s = el('span'); for (const ch of w) { if (/[a-z]/i.test(ch)) { const i = q++; qc[i] = btn('', () => { inQuote = true; at = i; ci = owner[i]; show(); }, 'cell'); s.append(qc[i]); } else s.append(ch); } quote.append(s); }
  p.clues.forEach((c, i) => { const row = el('div', { className: 'ans' }); for (const m of c.map) { ac[m] = btn('', () => { inQuote = false; at = m; ci = i; show(); }, 'cell'); row.append(ac[m]); }
    list.append(el('div', {}, el('p', {}, el('b', {}, `${i + 1}. `), c.clue), row)); });
  const run = () => inQuote ? [...sol].map((_, i) => i) : p.clues[ci].map;
  const show = () => { for (const m of [qc, ac]) for (const i in m) { const v = S.v[i] || ''; m[i].className = `cell${+i === at ? ' s' : owner[i] === ci ? ' w' : ''}${bad.has(+i) ? ' x' : ''}`; m[i].replaceChildren(el('small', {}, String(+i + 1)), v); m[i].setAttribute('aria-label', `Square ${+i + 1}, ${v || 'empty'}`); } };
  const test = () => { if ([...sol].every((c, i) => S.v[i] === c)) finish('Quotation complete!', `“${p.quote}” ${p.source}`); else if ([...sol].every((c, i) => S.v[i])) say('Full, but something isn’t right. Try Check'); };
  const put = (i, v) => { S.v[i] = v; bad.delete(i); save(); };
  const key = k => { if (isOver()) return; const r = run(), j = r.indexOf(at);
    if (k === 'Backspace') { if (S.v[at]) put(at, ''); else if (j > 0) { at = r[j - 1]; put(at, ''); } }
    else if (k === 'ArrowLeft' && j > 0) at = r[j - 1]; else if (k === 'ArrowRight' && j < r.length - 1) at = r[j + 1];
    else if ((k === 'ArrowUp' || k === 'ArrowDown') && !inQuote) { ci = (ci + (k === 'ArrowUp' ? -1 : 1) + p.clues.length) % p.clues.length; at = p.clues[ci].map[0]; }
    else if (k.length === 1) { put(at, k); if (j < r.length - 1) at = r[j + 1]; }
    if (inQuote) ci = owner[at]; show(); if (k.length === 1) test(); };
  root.append(quote, el('div', { className: 'btns' }, btn('Check', () => { if (isOver()) return; bad = new Set([...sol].map((_, i) => i).filter(i => S.v[i] && S.v[i] !== sol[i])); show(); say(bad.size ? `${bad.size} wrong letter${bad.size > 1 ? 's' : ''}` : 'All correct so far'); }), btn('Show letter', () => { if (!isOver()) key(sol[at]); })), list, keyboard(key));
  keys(key); show();
};
