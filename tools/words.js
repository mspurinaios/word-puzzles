// British word lists. level: lower = more common (10..70)
const wl = require('wordlist-english');
const BLOCK = new Set(require('./blocked.json'));
exports.upTo = level => {
  const out = new Set();
  for (const k of Object.keys(wl)) {
    const m = k.match(/^english(?:\/(\w+))?\/(\d+)$/);
    if (!m || +m[2] > level || (m[1] && m[1] !== 'british')) continue;
    for (const w of wl[k]) if (/^[a-z]{3,}$/.test(w) && !BLOCK.has(w)) out.add(w);
  }
  return [...out];
};
exports.rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
