import { el, btn, keys, shuffle } from './common.js?v=20261224190012';
export default ({ puzzle: p, S, root, save, say, finish, isOver, tools }) => {
  S.found ||= []; S.bonus ||= [];
  let cur = '', outer = [...p.outer];
  const entry = el('div', { className: 'entry' }), hive = el('div', { className: 'hive' }), count = el('p', { className: 'soft', style: 'text-align:center' }), list = el('div', { className: 'found' });
  const pos = [[104, 0], [203, 57], [203, 171], [104, 228], [5, 171], [5, 57]];
  const pan = w => new Set(w).size === 7;
  const show = () => { entry.textContent = cur; count.textContent = `${S.found.length} of ${p.words.length} words found` + (S.bonus.length ? `, plus ${S.bonus.length} bonus` : '');
    list.replaceChildren(...[...S.found, ...S.bonus].sort().map(w => el('span', { className: S.bonus.includes(w) ? 'b' : pan(w) ? 'p' : '' }, w))); if (!list.children.length) list.textContent = 'Your words will appear here'; };
  const draw = () => hive.replaceChildren(...[...outer, p.centre].map((c, i) => { const b = btn(c, () => type(c), i === 6 ? 'mid' : ''), [x, y] = pos[i] || [104, 114]; b.style.left = `calc(${x}px*var(--k))`; b.style.top = `calc(${y}px*var(--k))`; return b; }));
  const type = c => { if (cur.length < 18) cur += c; show(); };
  const enter = () => {
    const w = cur; cur = ''; if (isOver() || !w) return show();
    if (w.length < 4) say('Words need at least four letters'); else if (!w.includes(p.centre)) say(`Use the middle letter, ${p.centre.toUpperCase()}`);
    else if (S.found.includes(w) || S.bonus.includes(w)) say('You already have that one');
    else if (p.words.includes(w)) { S.found.push(w); say(pan(w) ? 'Wonderful! All seven letters' : ['Good', 'Nice one', 'Well done'][w.length % 3]); }
    else if (p.bonus.includes(w)) { S.bonus.push(w); say('Bonus word!'); } else say('Not in the word list');
    save(); show(); if (S.found.length === p.words.length) finish('You found every word!');
  };
  const hint = () => { const m = p.words.filter(w => !S.found.includes(w)); if (!m.length) return; const w = m[Math.floor(Math.random() * m.length)]; say(`Try ${w.length} letters, starting ${w.slice(0, 2).toUpperCase()}`, true); };
  const giveUp = btn('Finish', () => {
    if (giveUp.textContent === 'Finish') { say('Finish and see the words you missed?', true); giveUp.textContent = 'Sure?'; setTimeout(() => { giveUp.textContent = 'Finish'; }, 4000); return; }
    const m = p.words.filter(w => !S.found.includes(w)); finish(`You found ${S.found.length} of ${p.words.length}`, m.length ? 'The others were: ' + m.join(', ') : ''); });
  keys(k => { if (isOver()) return; if (k === 'Enter') enter(); else if (k === 'Backspace') { cur = cur.slice(0, -1); show(); } else if ((p.outer + p.centre).includes(k.toLowerCase())) type(k.toLowerCase()); });
  root.append(entry, hive, el('div', { className: 'btns' }, btn('Delete', () => { cur = cur.slice(0, -1); show(); }), btn('Shuffle', () => { shuffle(outer); draw(); }), btn('Enter', enter, 'btn go')), count, list);
  tools(btn('Hint', hint), giveUp);
  draw(); show();
};
