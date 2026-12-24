// Writes the first puzzle of each game to ../data. Clues are hand-written here.
const fs = require('fs'), { execSync } = require('child_process'), { rng } = require('./words');
const save = (n, d) => fs.writeFileSync(`../data/${n}.json`, JSON.stringify(d, null, 1) + '\n');
const gen = a => JSON.parse(execSync('node gen-words.js ' + a));
fs.mkdirSync('../data', { recursive: true });
const bee = gen('bee 2'); bee.bonus = bee.bonus.filter(w => w !== 'nance');
save('honeycomb', [{ id: 'h1', ...bee }]);
save('lettergrid', [{ id: 'l1', ...gen('grid 7') }]);
save('groups', [{ id: 'g1', groups: [
  { name: 'British birds', words: ['ROBIN', 'WREN', 'KITE', 'LARK'] },
  { name: 'In the bathroom', words: ['SPONGE', 'TOWEL', 'FLANNEL', 'SOAP'] },
  { name: '___ cake', words: ['CARROT', 'CUP', 'FAIRY', 'CHEESE'] },
  { name: 'Classic novelists', words: ['SWIFT', 'HARDY', 'DICKENS', 'AUSTEN'] } ] }]);
save('crossword', [{ id: 'c1',
  rows: ['debating#', 'u#i#i#i##', 'cab#milks', 't#l#e####', 'sweetened', '####a#a#r', 'plumb#spa', '##s#l#t#p', '#teletype'],
  clues: { debating: 'Arguing formally, for and against', cab: 'Taxi', milks: 'Takes the daily yield from cows', sweetened: 'Added sugar to',
    plumb: '___ line: weighted string for checking a wall is upright', spa: 'Place to go for massages and hot tubs', teletype: 'Old machine that printed messages sent by wire',
    ducts: 'Channels for air or cables', bible: 'Book often found in a hotel bedside drawer', timetable: 'List of train or lesson times', nil: 'Nothing, in a football score',
    nasty: 'Very unpleasant', drape: 'Hang fabric loosely', use: 'Put to work' } }]);
const quote = 'The person, be it gentleman or lady, who has not pleasure in a good novel, must be intolerably stupid.';
const answers = [['NOTIONS', 'Vague ideas'], ['OVAL', 'Egg-shaped; a London cricket ground'], ['RASH', 'Itchy outbreak on the skin'], ['THUMB', 'Digit used to hitch a lift'],
  ['HONE', 'Sharpen or perfect, as a skill'], ['APPOINTED', 'Chosen officially for a job'], ['NOTE', 'Short written message'], ['GLUT', 'Far more than is needed'],
  ['EYELIDS', 'They close when you sleep'], ['REPELLING', 'Driving away, like a magnet’s matching pole'], ['ARMOUR', 'Knight’s protective suit'], ['BENT', 'Not straight'],
  ['BASED', 'Having headquarters (in)'], ['EAST', 'Where the sun rises'], ['YOWL', 'Cry like an unhappy cat']];
// Give every answer letter a place in the quote, spreading each answer over different words of the quote.
const L = [], R = rng(5); quote.split(' ').forEach((w, wi) => { for (const c of w.toUpperCase()) if (/[A-Z]/.test(c)) L.push([c, wi]); });
let best = null;
for (let t = 0; t < 4000; t++) {
  const free = {}; L.map((x, i) => i).sort(() => R() - .5).forEach(i => (free[L[i][0]] ||= []).push(i));
  const map = answers.map(([a]) => [...a].map(c => free[c].pop()));
  const clash = map.reduce((s, m) => s + m.length - new Set(m.map(i => L[i][1])).size, 0);
  if (!best || clash < best.clash) best = { clash, map };
}
save('acrostic', [{ id: 'a1', quote, source: 'Henry Tilney in Northanger Abbey, by Jane Austen', clues: answers.map(([answer, clue], i) => ({ answer, clue, map: best.map[i] })) }]);
