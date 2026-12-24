// node gen-acrostic.js "QUOTE" INITIALS SEED -> answers that use exactly the quote's letters (simulated annealing)
const { upTo, rng } = require('./words');
const [, , quote, ini, seed = 1] = process.argv, R = rng(+seed);
const A = s => { const a = new Int8Array(26); for (const c of s.toLowerCase()) if (/[a-z]/.test(c)) a[c.charCodeAt(0) - 97]++; return a; };
const I = ini.toLowerCase().replace(/[^a-z]/g, ''), T = A(quote), pool = {};
for (const w of upTo(35)) if (w.length > 3 && w.length < 11) { const a = A(w); if (a.every((n, i) => n <= T[i])) (pool[w[0]] ||= []).push([w, a]); }
console.log('letters', T.reduce((x, y) => x + y), 'answers', I.length);
const pick = c => pool[c][Math.floor(R() * pool[c].length)], end = Date.now() + 40000; let shown = 0;
while (Date.now() < end && shown < 6) {
  const cur = [...I].map(pick), d = new Int16Array(26); for (let j = 0; j < 26; j++) d[j] = cur.reduce((s, x) => s + x[1][j], 0) - T[j];
  let cost = d.reduce((s, x) => s + Math.abs(x), 0);
  for (let it = 0, n = 1500000; it < n && cost; it++) {
    const t = 2.5 * (1 - it / n) + 0.25, i = Math.floor(R() * I.length), o = cur[i], p = pick(I[i]); let nc = 0;
    for (let j = 0; j < 26; j++) nc += Math.abs(d[j] - o[1][j] + p[1][j]);
    if (nc <= cost || R() < Math.exp((cost - nc) / t)) { for (let j = 0; j < 26; j++) d[j] += p[1][j] - o[1][j]; cur[i] = p; cost = nc; }
  }
  const ws = cur.map(x => x[0]); if (!cost && new Set(ws).size === ws.length) { console.log(ws.join(' ')); shown++; }
}
