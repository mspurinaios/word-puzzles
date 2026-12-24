// node check.js -> validates every puzzle in ../data
const D = n => require(`../data/${n}.json`), assert = require('assert');
const cnt = w => [...w].reduce((o, c) => (o[c] = (o[c] || 0) + 1, o), {});
const uniq = (a, m) => assert.equal(new Set(a).size, a.length, m);
for (const n of ['honeycomb', 'lettergrid', 'groups', 'crossword', 'acrostic', 'stars']) { uniq(D(n).map(p => p.id), n + ' ids'); console.log(n, D(n).length); }
for (const p of D('honeycomb')) { const S = new Set(p.outer + p.centre); assert.equal(S.size, 7); uniq([...p.words, ...p.bonus], p.id);
  for (const w of [...p.words, ...p.bonus]) assert(w.length > 3 && w.includes(p.centre) && [...w].every(c => S.has(c)), w); assert(p.words.some(w => new Set(w).size === 7)); }
for (const p of D('lettergrid')) { const g = {}, B = cnt(p.letters); uniq([...p.words.map(w => w.word), ...p.bonus], p.id);
  for (const w of [...p.words.map(w => w.word), ...p.bonus]) assert(Object.entries(cnt(w)).every(([c, n]) => B[c] >= n), w);
  for (const { word, row, col, dir } of p.words) [...word].forEach((c, i) => { const r = row + (dir === 'down' ? i : 0), q = col + (dir === 'across' ? i : 0), k = r + ',' + q; assert(r < p.rows && q < p.cols && (!g[k] || g[k] === c)); g[k] = c; });
  const runs = []; for (const d of [0, 1]) for (let a = 0; a < 12; a++) { let s = ''; for (let b = 0; b < 13; b++) { const c = g[d ? b + ',' + a : a + ',' + b]; if (c) s += c; else { if (s.length > 1) runs.push(s); s = ''; } } }
  assert.deepEqual(runs.sort(), p.words.map(w => w.word).sort()); }
for (const p of D('groups')) { assert.equal(p.groups.length, 4); p.groups.forEach(g => assert.equal(g.words.length, 4)); uniq(p.groups.flatMap(g => g.words), p.id); }
for (const p of D('crossword')) { const runs = [], g = p.rows; g.forEach(r => assert.equal(r.length, g.length));
  for (const lines of [g, g.map((_, i) => g.map(r => r[i]).join(''))]) for (const l of lines) runs.push(...l.split('#').filter(x => x.length > 1));
  uniq(runs, p.id); assert.deepEqual([...runs].sort(), Object.keys(p.clues).sort());
  const f = g.join(''); assert([...f].every((c, i) => (c === '#') === (f[f.length - 1 - i] === '#')), 'symmetry'); }
for (const p of D('acrostic')) { const L = p.quote.toUpperCase().replace(/[^A-Z]/g, ''), used = p.clues.flatMap(c => c.map); uniq(used, p.id); assert.equal(used.length, L.length);
  p.clues.forEach(c => [...c.answer].forEach((x, i) => assert.equal(L[c.map[i]], x))); console.log('  initials:', p.clues.map(c => c.answer[0]).join('')); }
const { solve, connected } = require('./stars');
for (const p of D('stars')) { const g = [...p.areas].map(Number); assert.equal(g.length, 100); for (let k = 0; k < 10; k++) assert(g.includes(k) && connected(g, k), p.id + ' area ' + k);
  const s = solve(g, 2, undefined, 1e8); assert.equal(s && s.length, 1, p.id + ' must have exactly one solution'); assert.deepEqual([...s[0]].sort((a, b) => a - b), [...p.stars].sort((a, b) => a - b)); }
console.log('all puzzles valid');
