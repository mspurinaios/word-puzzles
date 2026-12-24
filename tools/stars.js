// Star Battle, 10x10, two stars in every row, column and area. Shared: solver, generator, difficulty rater.
const { rng } = require('./words');
const N = 10, C = N * N, IDX = [...Array(C).keys()];
const NB = IDX.map(i => IDX.filter(j => j !== i && Math.abs(i % N - j % N) < 2 && Math.abs((i / N | 0) - (j / N | 0)) < 2));
const NEAR = NB.map(a => new Set(a));
const O4 = IDX.map(i => [i % N ? i - 1 : -1, i % N < N - 1 ? i + 1 : -1, i - N, i + N].filter(j => j >= 0 && j < C));
const PAIRS = []; for (let a = 0; a < N; a++) for (let b = a + 2; b < N; b++) PAIRS.push([a, b, (1 << a) | (1 << b)]);
// up to `max` solutions
function solve(g, max, order = PAIRS, budget = 3e5) {
  const out = [], col = Array(N).fill(0), reg = Array(N).fill(0), cur = [], left = Array.from({ length: N + 1 }, () => Array(N).fill(0));
  for (let r = N - 1; r >= 0; r--) { for (let k = 0; k < N; k++) left[r][k] = left[r + 1][k]; for (let c = 0; c < N; c++) left[r][g[r * N + c]]++; }
  const rec = (r, prev) => {
    if (out.length >= max || --budget < 0) return; if (r === N) { out.push(cur.slice()); return; }
    for (let k = 0; k < N; k++) if (2 - reg[k] > left[r][k] || 2 - col[k] > (N - r + 1) >> 1) return;
    const bad = prev | prev << 1 | prev >> 1;
    for (const [a, b, m] of order) { if (m & bad || col[a] > 1 || col[b] > 1) continue; const x = g[r * N + a], y = g[r * N + b]; if (reg[x] > 1 || reg[y] > 1 || (x === y && reg[x])) continue;
      col[a]++; col[b]++; reg[x]++; reg[y]++; cur.push(r * N + a, r * N + b); rec(r + 1, m); cur.length -= 2; col[a]--; col[b]--; reg[x]--; reg[y]--; } };
  rec(0, 0); return budget < 0 ? null : out;
}
const units = g => { const u = []; for (let k = 0; k < N; k++) u.push(IDX.filter(i => (i / N | 0) === k)); for (let k = 0; k < N; k++) u.push(IDX.filter(i => i % N === k)); for (let k = 0; k < N; k++) u.push(IDX.filter(i => g[i] === k)); return u; };
function connected(g, k) { const cs = IDX.filter(i => g[i] === k), s = new Set([cs[0]]), q = [cs[0]]; while (q.length) for (const j of O4[q.pop()]) if (g[j] === k && !s.has(j)) { s.add(j); q.push(j); } return s.size === cs.length; }
function generate(R) {
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = (solve(Array(C).fill(0).map((_, i) => i / N | 0), 1, mix([...PAIRS])) || [])[0]; if (!S) return null;
  const f = Array(C).fill(-1); S.forEach((c, i) => { f[c] = i; }); let n = C - 20; // grow 20 pieces, one per star
  while (n) { const i = Math.floor(R() * C); if (f[i] < 0) continue; const j = O4[i][Math.floor(R() * O4[i].length)]; if (f[j] < 0) { f[j] = f[i]; n--; } }
  const adj = Array.from({ length: 20 }, () => new Set()); IDX.forEach(i => O4[i].forEach(j => { if (f[i] !== f[j]) adj[f[i]].add(f[j]); }));
  const mate = Array(20).fill(-1), match = () => { const fr = IDX.slice(0, 20).filter(i => mate[i] < 0); if (!fr.length) return true; const o = i => [...adj[i]].filter(j => mate[j] < 0); fr.sort((a, b) => o(a).length - o(b).length); const a = fr[0]; for (const b of mix(o(a))) { mate[a] = b; mate[b] = a; if (match()) return true; mate[a] = mate[b] = -1; } return false; };
  if (!match()) return null;
  const id = {}; let k = 0; const g = f.map(x => { const m = Math.min(x, mate[x]); return id[m] ??= k++; }), star = new Set(S);
  for (let t = 0; t < 250; t++) { // move a square of each unwanted solution into a neighbouring area until only ours is left
    const sols = solve(g, 2, mix([...PAIRS])); if (!sols) return null; const alt = sols.find(s => s.some(c => !star.has(c))); if (!alt) return { g, sol: S };
    let ok = false;
    for (const c of mix(alt.filter(c => !star.has(c)))) { const old = g[c]; for (const r of mix([...new Set(O4[c].map(j => g[j]))].filter(r => r !== old))) { g[c] = r; if (connected(g, old)) { ok = true; break; } g[c] = old; } if (ok) break; }
    if (!ok) return null;
  }
  return null;
}
const comb = {}; const combos = n => comb[n] ||= (() => { const o = []; for (let m = 0; m < 1 << N; m++) { let c = 0; for (let x = m; x; x &= x - 1) c++; if (c === n) o.push(m); } return o; })();
// Solve the way a person would, always with the simplest step available. Returns how often each kind of step was needed.
function rate(g, cap = Infinity) { // stops early once a puzzle is clearly harder than cap
  const U = units(g), of = IDX.map(i => [i / N | 0, N + i % N, 2 * N + g[i]]), v = new Uint8Array(C);
  const room = (v, u) => { let s = 0; const e = []; for (const i of U[u]) if (v[i] === 1) s++; else if (!v[i]) e.push(i); const need = 2 - s; if (need < 0) return false; if (!need) return true; if (need === 1) return e.length > 0; return e.some((a, x) => e.some((b, y) => y > x && !NEAR[a].has(b))); };
  const put = (v, i) => { v[i] = 1; for (const j of NB[i]) { if (v[j] === 1) return false; v[j] = 2; } return true; };
  const basic = v => { for (let ch = true; ch;) { ch = false; for (let u = 0; u < 30; u++) { if (!room(v, u)) return false; let s = 0; const e = []; for (const i of U[u]) if (v[i] === 1) s++; else if (!v[i]) e.push(i); if (!e.length) continue; if (s === 2) { e.forEach(i => { v[i] = 2; }); ch = true; } else if (e.length === 2 - s) { for (const i of e) if (!put(v, i)) return false; ch = true; } } } return true; };
  const crowd = v => { let hit = 0; for (const i of IDX) { if (v[i]) continue; const w = v.slice(); put(w, i); const near = new Set([i, ...NB[i]].flatMap(j => of[j])); if ([...near].some(u => !room(w, u))) { v[i] = 2; hit++; } } return hit; };
  const sets = (v, n) => { let hit = 0; const need = U.map(u => 2 - u.filter(i => v[i] === 1).length);
    for (const d of [0, N]) { const span = Array(N).fill(0); for (const i of IDX) if (!v[i]) span[g[i]] |= 1 << (d ? i % N : i / N | 0);
      for (const m of combos(n)) { let want = 0, inside = 0, touch = 0; const A = new Set(), B = new Set(); for (let k = 0; k < N; k++) { if (m >> k & 1) want += need[d + k]; if (!span[k]) continue; if (!(span[k] & ~m)) { inside += need[20 + k]; A.add(k); } if (span[k] & m) { touch += need[20 + k]; B.add(k); } }
        if (!want) continue; for (const i of IDX) { if (v[i]) continue; const on = m >> (d ? i % N : i / N | 0) & 1; if ((inside === want && on && !A.has(g[i])) || (touch === want && !on && B.has(g[i]))) { v[i] = 2; hit++; } } if (hit) return hit; } } return hit; };
  const chain = (v, deep) => { for (const i of IDX) { if (v[i]) continue; const w = v.slice(); let ok = put(w, i) && basic(w); for (let k = 0; ok && deep && k < 40; k++) { if (crowd(w) || sets(w, 1) || sets(w, 2)) ok = basic(w); else break; } if (!ok) { v[i] = 2; return 1; } } return 0; };
  const c = { crowd: 0, s1: 0, s2: 0, s3: 0, s4: 0, chain: 0, deep: 0 };
  for (;;) { if (!basic(v)) throw Error('contradiction'); if (v.every(x => x)) break; if (c.chain * 14 + c.deep * 40 > cap) { c.stuck = true; break; }
    if (crowd(v)) c.crowd++; else if (sets(v, 1)) c.s1++; else if (sets(v, 2)) c.s2++; else if (sets(v, 3)) c.s3++; else if (sets(v, 4)) c.s4++; else if (chain(v)) c.chain++; else if (chain(v, true)) c.deep++; else { c.stuck = true; break; } }
  c.score = c.crowd + c.s1 * 2 + c.s2 * 4 + c.s3 * 7 + c.s4 * 10 + c.chain * 14 + c.deep * 40; return c;
}
module.exports = { generate, rate, solve, connected, rng, N };
if (require.main === module) { // node stars.js SEED SECONDS [MAXSCORE] -> one rated puzzle per line
  const R = rng(+process.argv[2] || 1), end = Date.now() + 1000 * (+process.argv[3] || 40), key = r => !r.stuck;
  while (Date.now() < end) { const p = generate(R); if (!p) continue; const r = rate(p.g, +process.argv[4] || 90); if (key(r)) console.log(JSON.stringify({ g: p.g.join(''), sol: p.sol, r })); }
}
