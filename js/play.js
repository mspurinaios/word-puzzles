import { GAMES, isLow, load, progress, el, btn } from './common.js?v=20261225180720';
const query = new URLSearchParams(location.search), g = query.get('game'), $ = id => document.getElementById(id);
if (!Object.hasOwn(GAMES, g)) location.replace('./');
else {
  $('title').textContent = GAMES[g].name; document.title = GAMES[g].name; $('how').firstElementChild.innerHTML = GAMES[g].help;
  $('help').onclick = () => $('how').showModal(); $('close').onclick = () => $('how').close();
  try {
    const [all, { default: start }] = await Promise.all([load(g), import(`./${g}.js?v=20261225180720`)]), p = progress(g);
    // Some games come in sets (Easy, Medium, Hard), each with its own run of puzzles. The last one played is remembered.
    const sets = [...new Set(all.map(x => x.set).filter(Boolean))], set = [query.get('set'), p.set, sets[0]].find(x => sets.includes(x));
    if (set && set !== p.set) { p.set = set; p.save(); }
    const data = set ? all.filter(x => x.set === set) : all, here = `play.html?game=${g}${set ? '&set=' + set : ''}`, left = () => data.filter(x => !p.done.includes(x.id));
    const puzzle = data[query.get('p') - 1] || left()[0];
    const root = $('game');
    if (set)
      root.append(el('nav', { className: 'levels', 'aria-label': 'Choose a difficulty' }, ...sets.map(x => el('a', { href: `play.html?game=${g}&set=${x}`, className: x === set ? 'on' : '', ...(x === set ? { 'aria-current': 'true' } : {}) }, x))));
    if (!puzzle) {
      root.append(el('div', { className: 'done' }, el('h2', {}, 'You’ve finished them all!'), el('p', {}, 'Time to ask for more puzzles.'),
        el('div', { className: 'btns' }, btn('Play them again', () => { p.done = p.done.filter(id => !data.some(x => x.id === id)); p.save(); location.href = here; }), btn('Other games', () => { location.href = './'; }, 'btn go'))));
    } else {
      const msg = el('div', { id: 'msg', role: 'status' }), top = el('div'), body = el('div');
      const at = data.indexOf(puzzle), where = el('div', { className: 'soft where' }, set ? `${at + 1} of ${data.length}${p.done.includes(puzzle.id) ? ' ✓' : ''}` : `Puzzle ${at + 1} of ${data.length}`);
      if (set) { const go = (i, text, label) => data[i] ? el('a', { href: `${here}&p=${i + 1}`, 'aria-label': label }, text) : el('span'); where.prepend(go(at - 1, '‹', 'Previous puzzle')); where.append(go(at + 1, '›', 'Next puzzle')); }
      const status = el('div', { className: 'status' }, el('div', { className: 'mid' }, where, msg));
      root.append(status, top, body);
      let timer, over = false;
      const S = p.state[puzzle.id] ||= {};
      start({ puzzle, S, root: body, tools: (a, b) => { status.prepend(a); status.append(b); }, save: () => { if (!over) p.save(); },
        say: (t, stay) => { clearTimeout(timer); msg.textContent = t; if (!stay) timer = setTimeout(() => { msg.textContent = ''; }, 3500); },
        isOver: () => over,
        finish: (title, text = '') => {
          if (over) return; over = true; clearTimeout(timer); msg.textContent = '';
          if (!p.done.includes(puzzle.id)) p.done.push(puzzle.id); delete p.state[puzzle.id]; p.save();
          const n = left().length, next = data.slice(at + 1).find(x => !p.done.includes(x.id)) || left()[0];
          const box = el('div', { className: 'done' }, el('h2', {}, title), ...(text ? [el('p', {}, text)] : []));
          if (isLow(n, data.length)) box.append(el('p', { className: 'low' }, n ? `Only ${n} left. Time to ask for more!` : 'That was the last one. Time to ask for more!'));
          box.append(el('div', { className: 'btns' }, n ? btn('Next puzzle', () => { location.href = `${here}&p=${data.indexOf(next) + 1}`; }, 'btn go') : btn('Other games', () => { location.href = './'; }, 'btn go')));
          top.append(box); scrollTo({ top: 0, behavior: 'smooth' });
        } });
    }
  } catch (e) { console.error(e); $('game').append(el('p', { className: 'low' }, 'The puzzle couldn’t load. Check the internet connection, then try again.')); }
}
