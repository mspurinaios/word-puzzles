import { el, btn, keyboard, keys, clueBar } from './common.js?v=20261224190012';
export default ({ puzzle: p, S, root, save, say, finish, isOver, tools }) => {
  const sol = p.quote.toUpperCase().replace(/[^A-Z]/g, ''); S.v ||= {};
  let inQuote = false, ci = 0, at = p.clues[0].map[0], bad = new Set(); // at = position in the quotation
  const owner = {}; p.clues.forEach((c, i) => c.map.forEach(q => { owner[q] = i; }));
  const qc = {}, ac = {}, quote = el('div', { className: 'quote' }), list = el('div', { className: 'acl' }); let q = 0;
  for (const w of p.quote.split(' ')) { const s = el('span'); for (const ch of w) { if (/[a-z]/i.test(ch)) { const i = q++; qc[i] = btn('', () => { inQuote = true; at = i; ci = owner[i]; show(); }, 'cell'); s.append(qc[i]); } else s.append(ch); } quote.append(s); }
  p.clues.forEach((c, i) => { const row = el('div', { className: 'ans' }); for (const m of c.map) { ac[m] = btn('', () => { inQuote = false; at = m; ci = i; show(); }, 'cell'); row.append(ac[m]); }
    list.append(el('div', {}, el('p', {}, el('b', {}, `${i + 1}. `), c.clue), row)); });
  const go = i => { inQuote = false; ci = (i + p.clues.length) % p.clues.length; const m = p.clues[ci].map; at = m.find(x => !S.v[x]) ?? m[0]; show(); };
  const { bar, text } = clueBar(d => go(ci + d)), mini = el('div', { className: 'ans mini' }); // mini: the current answer, shown above the keys on phones
  const run = () => inQuote ? [...sol].map((_, i) => i) : p.clues[ci].map;
  const show = () => { for (const m of [qc, ac]) for (const i in m) { const v = S.v[i] || ''; m[i].className = `cell${+i === at ? ' s' : owner[i] === ci ? ' w' : ''}${bad.has(+i) ? ' x' : ''}`; m[i].replaceChildren(el('small', {}, String(+i + 1)), v); m[i].setAttribute('aria-label', `Square ${+i + 1}, ${v || 'empty'}`); }
    text.textContent = `${ci + 1}. ${p.clues[ci].clue} (${p.clues[ci].answer.length})`;
    mini.replaceChildren(...p.clues[ci].map.map(i => { const b = btn('', () => { inQuote = false; at = i; show(); }, ac[i].className); b.append(el('small', {}, String(i + 1)), S.v[i] || ''); b.setAttribute('aria-label', ac[i].getAttribute('aria-label')); return b; }));
    if (inQuote) qc[at].scrollIntoView({ block: 'nearest' }); };
  const test = () => { if ([...sol].every((c, i) => S.v[i] === c)) finish('Quotation complete!', `“${p.quote}” ${p.source}`); else if ([...sol].every((c, i) => S.v[i])) say('Full, but something isn’t right. Try Check'); };
  const put = (i, v) => { S.v[i] = v; bad.delete(i); save(); };
  const key = k => { if (isOver()) return; const r = run(), j = r.indexOf(at);
    if (k === 'Backspace') { if (S.v[at]) put(at, ''); else if (j > 0) { at = r[j - 1]; put(at, ''); } }
    else if (k === 'ArrowLeft' && j > 0) at = r[j - 1]; else if (k === 'ArrowRight' && j < r.length - 1) at = r[j + 1];
    else if ((k === 'ArrowUp' || k === 'ArrowDown') && !inQuote) { ci = (ci + (k === 'ArrowUp' ? -1 : 1) + p.clues.length) % p.clues.length; at = p.clues[ci].map[0]; }
    else if (k.length === 1) { put(at, k); if (j < r.length - 1) at = r[j + 1]; }
    if (inQuote) ci = owner[at]; show(); if (k.length === 1) test(); };
  const kb = keyboard(key); kb.prepend(bar, mini);
  tools(btn('Check', () => { if (isOver()) return; bad = new Set([...sol].map((_, i) => i).filter(i => S.v[i] && S.v[i] !== sol[i])); show(); say(bad.size ? `${bad.size} wrong letter${bad.size > 1 ? 's' : ''}` : 'All correct so far'); }), btn('Reveal', () => { if (!isOver()) key(sol[at]); }));
  root.append(quote, list, kb);
  keys(key); show();
};
