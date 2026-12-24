// node gen-crossword.js SEED [LEVEL] -> filled 9x9 grid, ready for clues
const { upTo, rng } = require('./words');
const R = rng(+(process.argv[2] || 1)), N = 9, words = upTo(+(process.argv[3] || 35));
const byLen = {}; for (const w of words) if (w.length <= N) (byLen[w.length] ||= []).push(w);
const slots = g => { const s = []; for (const d of [0, 1]) for (let a = 0; a < N; a++) { let run = []; for (let b = 0; b <= N; b++) { const cell = d ? b * N + a : a * N + b; if (b < N && !g[cell]) run.push(cell); else { if (run.length > 1) s.push({ d, cells: run }); run = []; } } } return s; };
for (let att = 0; ; att++) {
  const g = Array(81).fill(false);
  for (let r = 1; r < N; r += 2) for (let c = 1; c < N; c += 2) g[r * N + c] = true;
  for (let i = 0; i < 5; i++) { const p = Math.floor(R() * 81); g[p] = g[80 - p] = true; }
  const S = slots(g);
  if (S.some(s => s.cells.length < 3) || S.length < 14 || S.filter(s => s.cells.length === 9).length > 2) continue;
  const open = [...g.keys()].filter(i => !g[i]), seen = new Set([open[0]]), q = [open[0]];
  while (q.length) { const i = q.pop(); for (const j of [i - 9, i + 9, i % 9 ? i - 1 : -1, i % 9 < 8 ? i + 1 : -1]) if (j >= 0 && j < 81 && !g[j] && !seen.has(j)) { seen.add(j); q.push(j); } }
  const cov = new Set(S.flatMap(s => s.cells));
  if (seen.size !== open.length || cov.size !== open.length) continue;
  const L = Array(81).fill(''), used = new Set(); let steps = 0;
  const opts = s => byLen[s.cells.length].filter(w => !used.has(w) && s.cells.every((c, i) => !L[c] || L[c] === w[i]));
  const solve = left => {
    if (!left.length) return true; if (++steps > 400) return false;
    let best, bo; for (const s of left) { const o = opts(s); if (!o.length) return false; if (!bo || o.length < bo.length) { best = s; bo = o; } }
    bo.sort(() => R() - .5);
    for (const w of bo.slice(0, 12)) { const old = best.cells.map(c => L[c]); best.cells.forEach((c, i) => L[c] = w[i]); used.add(w); best.w = w;
      if (solve(left.filter(x => x !== best))) return true; used.delete(w); best.cells.forEach((c, i) => L[c] = old[i]); }
    return false; };
  if (!solve(S)) continue;
  const rows = []; for (let r = 0; r < N; r++) rows.push(L.slice(r * N, r * N + N).map(x => x || '#').join(''));
  console.log(rows.join('\n')); console.log(S.map(s => (s.d ? 'D ' : 'A ') + s.w).join(', ')); break;
}
