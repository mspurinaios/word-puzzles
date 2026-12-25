// Say it's time for more puzzles when 20 are left of a big batch, or when a small batch runs out.
export const isLow = (left, total) => left <= (total >= 50 ? 20 : 0);
export const GAMES = {
  honeycomb: { name: 'Honeycomb', about: 'Find all the words in seven letters', help: '<p>Make words of <b>four letters or more</b>. Every word must use the <b>middle letter</b>, and you can use a letter more than once.</p><p>At least one word uses all seven letters. Unusual words count as bonus words.</p><p><b>Hint</b> tells you how a missing word starts and how long it is.</p>' },
  lettergrid: { name: 'Letter Grid', about: 'Fill the crossword from one set of letters', help: '<p>Every word in the grid is made from the letters in the circle.</p><p><b>Slide your finger</b> across the letters, or <b>tap</b> them and press Enter. Each letter can be used once per word.</p><p>Real words that aren’t in the grid count as bonus words. <b>Hint</b> fills in one letter.</p>' },
  groups: { name: 'Four Groups', about: 'Sort 16 words into four groups of four', help: '<p>Pick <b>four words</b> that have something in common, then press Submit.</p><p>Some words look as if they fit more than one group, but there’s only one way to sort them all. You can have as many tries as you like.</p>' },
  crossword: { name: 'Crossword', about: 'Straightforward clues, no cryptic ones', help: '<p>Tap a square and type. Tap it again to switch between across and down.</p><p><b>Check</b> crosses out wrong letters. <b>Reveal</b> fills in the chosen square.</p>' },
  acrostic: { name: 'Acrostic', about: 'Answer the clues to reveal a quotation', help: '<p>Answer the clues. Each letter also goes into the quotation at the square with the <b>same number</b>, and the other way round.</p><p>The <b>first letters</b> of the answers, read downwards, spell out where the quotation comes from.</p>' },
  stars: { name: 'Star Battle', about: 'Two stars in every row, column and area', help: '<p>Put <b>two stars</b> in every row, every column and every outlined area. Stars can’t touch, not even at the corners.</p><p><b>Tap</b> a square for a dot (no star here), again for a star, and again to clear it. <b>Slide</b> to add several dots.</p><p><b>Auto-fill</b> adds dots around stars and in any row, column or area that has its two stars. It adds the stars when there are only just enough squares left. They go if you undo the mark that caused them. If you switch it off, everything already filled in stays.</p><p><b>Hint</b> shows where to look, then explains the next step, then fills it in. <b>Check</b> counts your wrong marks.</p><p>Anything shaded <b>red</b> can’t be right as it stands.</p>' },
};
export const load = g => fetch(`data/${g}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
export function progress(g) {
  let p; try { p = JSON.parse(localStorage.getItem('wp:' + g)); } catch {}
  p = { done: [], state: {}, ...p };
  p.save = () => { try { localStorage.setItem('wp:' + g, JSON.stringify({ done: p.done, state: p.state, set: p.set })); } catch {} };
  return p;
}
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e && k !== 'style' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids); return e;
}
export const btn = (text, onclick, cls = 'btn') => el('button', { className: cls, onclick, type: 'button' }, text);
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function keyboard(onKey) {
  const kb = el('div', { className: 'kb' });
  ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫'].forEach(r => kb.append(el('div', {}, ...[...r].map(k => { const b = btn(k, () => onKey(k === '⌫' ? 'Backspace' : k), k === '⌫' ? 'wide' : ''); if (k === '⌫') b.setAttribute('aria-label', 'Delete'); return b; }))));
  return kb;
}
// Clue shown above the keyboard, with arrows to the previous and next clue.
export function clueBar(step) {
  const text = el('span'), prev = btn('‹', () => step(-1), ''), next = btn('›', () => step(1), '');
  prev.setAttribute('aria-label', 'Previous clue'); next.setAttribute('aria-label', 'Next clue');
  return { bar: el('div', { className: 'bar' }, prev, text, next), text };
}
export function keys(fn) {
  // After a tap, drop focus so Enter on a real keyboard enters the word instead of pressing that button again.
  addEventListener('click', e => { if (e.detail > 0) document.activeElement?.blur(); });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : e.key;
    if (/^[A-Z]$/.test(k) || k === 'Backspace' || k.startsWith('Arrow') || (k === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A')) { e.preventDefault(); fn(k); } });
}
