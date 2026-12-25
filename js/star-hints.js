// Finds the simplest next step from the current marks, and explains it. Pure logic: nothing leaves the page.
const N = 10, IDX = [...Array(N * N).keys()], STAR = 1, DOT = 2, row = i => i / N | 0, col = i => i % N;
const near = (a, b) => a !== b && Math.abs(row(a) - row(b)) < 2 && Math.abs(col(a) - col(b)) < 2, NB = IDX.map(i => IDX.filter(j => near(i, j)));
const COLOUR = ['blue', 'yellow', 'purple', 'green'];
const COMBOS = [1, 2, 3, 4].map(n => [...Array(1 << N).keys()].filter(m => m.toString(2).replace(/0/g, '').length === n));
const list = a => a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const look = (v, u) => { const free = u.filter(i => !v[i]), need = 2 - u.filter(i => v[i] === STAR).length; return { free, need, ok: need <= 0 ? need === 0 : need === 1 ? free.length > 0 : free.some(a => free.some(b => a < b && !near(a, b))) }; };

// units: 10 rows, 10 columns, 10 areas. tint: colour number of each area. wrong: squares whose marks to work around.
// Returns { stages: [{ text, focus, ring, stars, dots }], put, targets } or null.
export function nextHint(v, areas, units, tint, wrong = new Set()) {
  const unit = u => u < N ? `row ${u + 1}` : u < 2 * N ? `column ${u - N + 1}` : `the highlighted ${COLOUR[tint[u - 2 * N]]} area`;
  const Unit = u => unit(u)[0].toUpperCase() + unit(u).slice(1), short = need => need === 2 ? 'its two stars' : 'its second star';
  const found = [], add = (cost, seen, targets, put, stages) => { targets = targets.filter(i => !v[i] && !wrong.has(i)); if (targets.length && !seen.some(i => wrong.has(i))) found.push({ cost: cost + seen.length / 1000, targets, put, stages: stages(targets) }); };
  const of = i => [row(i), N + col(i), 2 * N + +areas[i]], it = t => t.length > 1 ? 'the ringed squares are dots' : 'the ringed square is a dot';

  // the basics (auto-fill normally does these)
  for (const i of IDX) if (v[i] === STAR) add(0, [i], NB[i], DOT, t => [{ text: 'Look around this star.', focus: [i] }, { text: `Stars can’t touch, so ${it(t)}.`, focus: [i, ...NB[i]], ring: t }]);
  units.forEach((cells, u) => { const { free, need } = look(v, cells); if (!free.length) return;
    if (!need) add(.1, cells, free, DOT, t => [{ text: `Look at ${unit(u)}.`, focus: cells }, { text: `${Unit(u)} already has its two stars, so ${it(t)}.`, focus: cells, ring: t }]);
    else if (free.length === need) add(.2, cells, free, STAR, t => [{ text: `Look at ${unit(u)}.`, focus: cells }, { text: `${Unit(u)} has only just enough squares left for ${short(need)}, so ${t.length > 1 ? 'the ringed squares are stars' : 'the ringed square is a star'}.`, focus: cells, ring: t }]); });
  if (found.length) return found.sort((a, b) => a.cost - b.cost)[0];

  // what follows if square c is a star, one event at a time, remembering why each square was filled
  const suppose = c => {
    const w = v.slice(), why = {}, ev = [];
    const star = (i, e) => { w[i] = STAR; why[i] = e; for (const j of NB[i]) if (!w[j]) { w[j] = DOT; why[j] = e; } };
    const because = cells => [...new Set(cells.filter(i => why[i] !== undefined).map(i => why[i]))];
    ev.push({ kind: 'if', from: [] }); star(c, 0);
    for (;;) {
      let best = null;
      units.forEach((cells, u) => { if (look(w, cells).ok) return; const need = new Set(), dig = e => { if (!need.has(e)) { need.add(e); ev[e].from.forEach(dig); } }; because(cells).forEach(dig); if (!best || need.size < best.events.length) best = { u, events: [...need].sort((a, b) => a - b) }; });
      if (best) return { ...best, ev, why, w };
      let moved = false;
      for (let u = 0; u < units.length && !moved; u++) { const { free, need } = look(w, units[u]); if (!free.length) continue;
        if (!need) { ev.push({ kind: 'full', u, from: because(units[u].filter(i => w[i] === STAR)) }); free.forEach(i => { w[i] = DOT; why[i] = ev.length - 1; }); moved = true; }
        else if (free.length === need) { ev.push({ kind: 'force', u, free, from: because(units[u]) }); free.forEach(i => star(i, ev.length - 1)); moved = true; } }
      if (!moved) return null;
    }
  };
  const crowd = {};
  for (const c of IDX) { if (v[c]) continue; const w = v.slice(); w[c] = STAR; NB[c].forEach(j => { if (!w[j]) w[j] = DOT; });
    const bad = [...new Set([c, ...NB[c]].flatMap(of))].filter(u => !look(w, units[u]).ok); bad.forEach(u => (crowd[u] ||= []).push(c));
    if (bad.length) continue;
    const s = suppose(c); if (!s) continue;
    const seen = [c, ...units[s.u], ...s.events.flatMap(e => s.ev[e].u === undefined ? [] : units[s.ev[e].u])];
    add(3 + 2 * (s.events.length - 1), seen, [c], DOT, () => {
      const shown = [], stars = () => IDX.filter(i => s.w[i] === STAR && shown.includes(s.why[i])), dots = () => IDX.filter(i => s.w[i] === DOT && shown.includes(s.why[i]));
      const out = [{ text: 'Look in this area. Pick a square and ask: what if it were a star?', focus: units[2 * N + +areas[c]] }];
      for (const e of s.events) { const x = s.ev[e]; shown.push(e);
        out.push({ text: x.kind === 'if' ? 'What if the ringed square were a star?' : x.kind === 'full' ? `${Unit(x.u)} would then have its two stars, so the rest of it is out.` : `${Unit(x.u)} would have only just enough squares left, so ${x.free.length > 1 ? 'both would be stars' : 'the last one would be a star'}.`, focus: x.kind === 'if' ? [c, ...NB[c]] : units[x.u], ring: [c], stars: stars(), dots: dots() }); }
      const { need } = look(v, units[s.u]);
      out.push({ text: `But now ${unit(s.u)} can’t fit ${short(need)}. So the ringed square can’t be a star: it’s a dot.`, focus: units[s.u], ring: [c], stars: stars(), dots: dots() });
      return out; }); }
  for (const u in crowd) { const { need } = look(v, units[u]);
    add(1, units[u], crowd[u], DOT, t => [{ text: `Look at ${unit(+u)}, and the squares around it.`, focus: units[u] }, { text: `If ${t.length > 1 ? 'any of the ringed squares' : 'the ringed square'} were a star, ${unit(+u)} couldn’t fit ${short(need)}. So ${it(t)}.`, focus: units[u], ring: t }]); }

  // counting: some areas use up every star that some rows (or columns) still need, or the other way round
  const need = units.map(u => look(v, u).need);
  for (const [k, combos] of COMBOS.entries()) {
    const cost = [2, 4, 7, 10][k];
    for (const d of [0, N]) { const line = i => d ? col(i) : row(i), span = Array(N).fill(0); for (const i of IDX) if (!v[i]) span[areas[i]] |= 1 << line(i);
      for (const m of combos) {
        const on = [...Array(N).keys()].filter(x => m >> x & 1), want = on.reduce((s, x) => s + need[d + x], 0); if (!want || on.some(x => !need[d + x])) continue;
        const open = [...Array(N).keys()].filter(a => need[2 * N + a]), A = open.filter(a => !(span[a] & ~m)), B = open.filter(a => span[a] & m), sum = a => a.reduce((s, x) => s + need[2 * N + x], 0);
        const lines = `${d ? 'column' : 'row'}${on.length > 1 ? 's' : ''} ${list(on.map(x => x + 1))}`, them = a => a.length > 1 ? `the ${a.length} highlighted areas` : 'the highlighted area', cells = a => a.flatMap(x => units[2 * N + x]), stars = `${want} star${want > 1 ? 's' : ''}`;
        if (sum(A) === want) add(cost, [...cells(A), ...on.flatMap(x => units[d + x])], IDX.filter(i => !v[i] && m >> line(i) & 1 && !A.includes(+areas[i])), DOT, t => [
          { text: `Compare ${lines} with ${them(A)}. Count the stars each still needs.`, focus: cells(A) },
          { text: `What’s left of ${them(A)} is all in ${lines}. ${A.length > 1 ? 'They need' : 'It needs'} ${stars}, which is all ${lines} can take. So ${it(t)}.`, focus: [...cells(A), ...t], ring: t }]);
        if (sum(B) === want) add(cost + .5, [...cells(B), ...on.flatMap(x => units[d + x])], IDX.filter(i => !v[i] && !(m >> line(i) & 1) && B.includes(+areas[i])), DOT, t => [
          { text: `Look at ${lines}. Which areas can their stars come from?`.replace('their', on.length > 1 ? 'their' : 'its'), focus: on.flatMap(x => units[d + x]) },
          { text: `${lines[0].toUpperCase() + lines.slice(1)} still need${on.length > 1 ? '' : 's'} ${stars}, and only ${them(B)} can supply them. That takes every star ${B.length > 1 ? 'those areas have' : 'that area has'}, so ${it(t)}.`.replace('supply them', want > 1 ? 'supply them' : 'supply it'), focus: [...cells(B)], ring: t }]);
      } } }
  return found.sort((a, b) => a.cost - b.cost)[0] || null;
}
