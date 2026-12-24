// node gen-words.js bee SEED | grid SEED  -> prints one candidate
const { upTo, rng } = require('./words');
const [, , mode, seed = 1] = process.argv, R = rng(+seed);
const common = upTo(40), all = upTo(70);
const pick = a => a[Math.floor(R() * a.length)];
if (mode === 'bee') {
  const pans = common.filter(w => new Set(w).size === 7 && !/s/.test(w));
  for (;;) {
    const L = [...new Set(pick(pans))], c = pick(L), S = new Set(L);
    const ok = w => w.length > 3 && w.includes(c) && [...w].every(x => S.has(x));
    const words = common.filter(ok);
    if (words.length < 25 || words.length > 45) continue;
    const W = new Set(words);
    console.log(JSON.stringify({ centre: c, outer: L.filter(x => x !== c).join(''), words: words.sort(), bonus: all.filter(w => ok(w) && !W.has(w)).sort() }));
    break;
  }
} else {
  const cnt = w => { const o = {}; for (const c of w) o[c] = (o[c] || 0) + 1; return o; };
  const bases = common.filter(w => w.length === 6);
  const N = 10;
  for (;;) {
    const base = pick(bases), B = cnt(base);
    const ok = w => w.length <= 6 && Object.entries(cnt(w)).every(([c, n]) => (B[c] || 0) >= n);
    const cand = common.filter(ok);
    if (cand.length < 12 || cand.length > 40) continue;
    const rest = cand.filter(w => w !== base).sort((a, b) => b.length - a.length || R() - .5);
    let best = null;
    for (let t = 0; t < 200; t++) {
      const g = new Map(), k = (r, c) => r + ',' + c, placed = [];
      let b = [0, 0, 0, 0];
      const put = (w, r, c, d) => { [...w].forEach((x, i) => g.set(d ? k(r + i, c) : k(r, c + i), x)); placed.push({ w, r, c, d });
        b = [Math.min(b[0], r), Math.min(b[1], c), Math.max(b[2], d ? r + w.length - 1 : r), Math.max(b[3], d ? c : c + w.length - 1)]; };
      put(base, 0, 0, 0);
      const order = [...rest].sort((a, b) => b.length - a.length + (R() - .5) * 3);
      for (const w of order) {
        if (placed.length >= 9) break;
        const opts = [];
        for (const [key, ch] of g) for (let i = 0; i < w.length; i++) if (w[i] === ch) for (const d of [0, 1]) {
          const [y, x] = key.split(',').map(Number), r = d ? y - i : y, c = d ? x : x - i;
          const at = j => d ? [r + j, c] : [r, c + j];
          if (g.has(k(...at(-1))) || g.has(k(...at(w.length)))) continue;
          let good = true, fresh = 0;
          for (let j = 0; j < w.length && good; j++) { const [p, q] = at(j), e = g.get(k(p, q));
            if (e) { if (e !== w[j]) good = false; } else { fresh++; if (d ? g.has(k(p, q - 1)) || g.has(k(p, q + 1)) : g.has(k(p - 1, q)) || g.has(k(p + 1, q))) good = false; } }
          if (!good || !fresh) continue;
          const h = Math.max(b[2], d ? r + w.length - 1 : r) - Math.min(b[0], r) + 1, wd = Math.max(b[3], d ? c : c + w.length - 1) - Math.min(b[1], c) + 1;
          if (h <= N && wd <= N) opts.push({ r, c, d });
        }
        if (opts.length) { const o = pick(opts); put(w, o.r, o.c, o.d); }
      }
      if (placed.length >= 8 && (!best || placed.length > best.words.length)) best = { letters: base, rows: b[2] - b[0] + 1, cols: b[3] - b[1] + 1, words: placed.map(p => ({ word: p.w, row: p.r - b[0], col: p.c - b[1], dir: p.d ? 'down' : 'across' })) };
    }
    if (!best) continue;
    const used = new Set(best.words.map(x => x.word));
    best.bonus = all.filter(w => ok(w) && !used.has(w)).sort();
    console.log(JSON.stringify(best)); break;
  }
}
