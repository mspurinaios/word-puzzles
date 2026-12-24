import { el, btn, shuffle } from './common.js?v=20261224195806';
export default ({ puzzle: p, S, root, save, say, finish, isOver }) => {
  S.solved ||= []; S.tries ||= 0; S.order ||= shuffle(p.groups.flatMap(g => g.words)); S.tried ||= [];
  let sel = [];
  const bands = el('div'), tiles = el('div', { className: 'tiles' }), submit = btn('Submit', () => go(), 'btn go'), group = w => p.groups.findIndex(g => g.words.includes(w));
  const show = () => {
    bands.replaceChildren(...S.solved.map(i => el('div', { className: 'band g' + i }, el('b', {}, p.groups[i].name), p.groups[i].words.join(', '))));
    tiles.replaceChildren(...S.order.filter(w => !S.solved.includes(group(w))).map(w => { const b = btn(w, () => { if (sel.includes(w)) sel = sel.filter(x => x !== w); else if (sel.length < 4) sel.push(w); b.classList.toggle('on', sel.includes(w)); b.setAttribute('aria-pressed', sel.includes(w)); submit.disabled = sel.length < 4; }, sel.includes(w) ? 'on' : ''); b.setAttribute('aria-pressed', sel.includes(w)); b.style.setProperty('--len', Math.max(5, w.length)); return b; }));
    submit.disabled = sel.length < 4; };
  const go = () => {
    if (isOver() || sel.length < 4) return; const key = [...sel].sort().join(); if (S.tried.includes(key)) return say('You’ve already tried those four');
    const n = p.groups.map((_, i) => sel.filter(w => group(w) === i).length), m = Math.max(...n);
    if (m === 4) { S.solved.push(n.indexOf(4)); sel = []; say('Correct!'); } else { S.tries++; S.tried.push(key); say(m === 3 ? 'So close: three of those belong together' : 'Not a group, try again'); }
    save(); show(); if (S.solved.length === 4) finish('All sorted!', S.tries ? `With ${S.tries} wrong ${S.tries > 1 ? 'guesses' : 'guess'}.` : 'No wrong guesses. Perfect!'); };
  const hint = () => { const i = p.groups.findIndex((_, j) => !S.solved.includes(j)); if (i >= 0) say(`One of the groups is: ${p.groups[i].name}`, true); };
  root.append(bands, tiles, el('div', { className: 'btns' }, btn('Shuffle', () => { shuffle(S.order); save(); show(); }), btn('Clear', () => { sel = []; show(); }), btn('Hint', hint), submit)); save(); show();
};
