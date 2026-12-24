import { GAMES, LOW, load, progress, el, btn } from './common.js?v=20261224190012';
const g = new URLSearchParams(location.search).get('game'), $ = id => document.getElementById(id);
if (!Object.hasOwn(GAMES, g)) location.replace('./');
else {
  $('title').textContent = GAMES[g].name; document.title = GAMES[g].name; $('how').firstElementChild.innerHTML = GAMES[g].help;
  $('help').onclick = () => $('how').showModal(); $('close').onclick = () => $('how').close();
  try {
    const [data, { default: start }] = await Promise.all([load(g), import(`./${g}.js?v=20261224190012`)]), p = progress(g);
    const pick = data[new URLSearchParams(location.search).get('p') - 1], puzzle = pick || data.find(x => !p.done.includes(x.id)), here = 'play.html?game=' + g;
    const root = $('game');
    if (data.some(x => x.level !== undefined)) // puzzles with a level can be chosen in any order
      root.append(el('nav', { className: 'levels', 'aria-label': 'Choose a level' }, 'Level', ...data.map((x, i) => el('a', { href: `${here}&p=${i + 1}`, className: `${x === puzzle ? 'on' : ''}${p.done.includes(x.id) ? ' tick' : ''}`, 'aria-label': `Level ${x.level}${p.done.includes(x.id) ? ', done' : ''}` }, String(x.level)))));
    if (!puzzle) {
      root.append(el('div', { className: 'done' }, el('h2', {}, 'You’ve finished them all!'), el('p', {}, 'Time to ask for more puzzles.'),
        el('div', { className: 'btns' }, btn('Play them again', () => { p.done = []; p.state = {}; p.save(); location.href = here; }), btn('Other games', () => { location.href = './'; }, 'btn go'))));
    } else {
      const msg = el('div', { id: 'msg', role: 'status' }), top = el('div'), body = el('div');
      const status = el('div', { className: 'status' }, el('div', { className: 'mid' }, el('div', { className: 'soft' }, puzzle.level === undefined ? `Puzzle ${data.indexOf(puzzle) + 1} of ${data.length}` : ''), msg));
      root.append(status, top, body);
      let timer, over = false;
      const S = p.state[puzzle.id] ||= {};
      start({ puzzle, S, root: body, tools: (a, b) => { status.prepend(a); status.append(b); }, save: () => { if (!over) p.save(); },
        say: (t, stay) => { clearTimeout(timer); msg.textContent = t; if (!stay) timer = setTimeout(() => { msg.textContent = ''; }, 3500); },
        isOver: () => over,
        finish: (title, text = '') => {
          if (over) return; over = true; clearTimeout(timer); msg.textContent = '';
          if (!p.done.includes(puzzle.id)) p.done.push(puzzle.id); delete p.state[puzzle.id]; p.save();
          const n = data.filter(x => !p.done.includes(x.id)).length;
          const box = el('div', { className: 'done' }, el('h2', {}, title), ...(text ? [el('p', {}, text)] : []));
          if (n <= LOW) box.append(el('p', { className: 'low' }, n ? `Only ${n} left. Time to ask for more!` : 'That was the last one. Time to ask for more!'));
          box.append(el('div', { className: 'btns' }, n ? btn('Next puzzle', () => { location.href = here; }, 'btn go') : btn('Other games', () => { location.href = './'; }, 'btn go')));
          top.append(box); scrollTo({ top: 0, behavior: 'smooth' });
        } });
    }
  } catch (e) { console.error(e); $('game').append(el('p', { className: 'low' }, 'The puzzle couldn’t load. Check the internet connection, then try again.')); }
}
