import { GAMES, isLow, load, progress, el } from './common.js?v=20261225181526';
const C = '#0f6673', K = '#d5ebee', sq = (x, y, f) => `<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="${f}"/>`;
const hex = (x, y, f) => `<path d="M${x - 11} ${y}l5.5-9.5h11l5.5 9.5-5.5 9.5h-11z" fill="${f}"/>`;
const ICON = {
  honeycomb: hex(32, 32, C) + hex(32, 11, K) + hex(32, 53, K) + hex(14, 21.5, K) + hex(50, 21.5, K) + hex(14, 42.5, K) + hex(50, 42.5, K),
  lettergrid: sq(3, 23, C) + sq(23, 23, C) + sq(43, 23, C) + sq(23, 3, K) + sq(23, 43, K),
  groups: ['#f6d365', '#a6d38a', '#9cc4ee', '#d3b1e6'].map((f, i) => `<rect x="4" y="${4 + i * 14.5}" width="56" height="12" rx="3" fill="${f}"/>`).join(''),
  crossword: [0, 1, 2].flatMap(r => [0, 1, 2].map(c => sq(3 + c * 20, 3 + r * 20, (r + c) % 2 ? K : C))).join(''),
  acrostic: [0, 1, 2].map(r => sq(3, 3 + r * 20, C) + `<rect x="25" y="${7 + r * 20}" width="${[34, 24, 30][r]}" height="10" rx="3" fill="${K}"/>`).join(''),
  stars: `<rect x="4" y="4" width="56" height="56" rx="8" fill="${K}"/><path d="M32 11l6.2 13.6 14.8 1.6-11 10 3 14.6L32 43.400l-13 7.400 3-14.600-11-10 14.800-1.600z" fill="${C}"/>`,
};
const low = [];
for (const [g, m] of Object.entries(GAMES)) {
  const left = el('small', { className: 'left' });
  const a = el('a', { href: 'play.html?game=' + g }); a.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[g]}</svg>`;
  a.append(el('span', {}, el('b', {}, m.name), el('small', {}, m.about)), left);
  document.getElementById('games').append(el('li', {}, a));
  load(g).then(d => { const p = progress(g), n = d.filter(x => !p.done.includes(x.id)).length; left.textContent = n ? `${n} to play` : 'All done';
    const sets = [...new Set(d.map(x => x.set))], out = sets.filter(s => { const a = d.filter(x => x.set === s); return isLow(a.filter(x => !p.done.includes(x.id)).length, a.length); });
    if (out.length) { low.push(m.name + (out[0] ? ` (${out.join(', ')})` : '')); document.getElementById('low').replaceChildren(el('p', { className: 'low' }, `Running out of puzzles: ${low.join(', ')}. Time to ask for more!`)); }
  }).catch(() => { left.textContent = 'Needs internet'; });
}
