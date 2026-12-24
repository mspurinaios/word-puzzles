// node stars.js SEED SECONDS > rated.txt (several seeds), then: node build-stars.js rated.txt -> ../data/stars.json
// Scores were set from play-testing: 22 felt easy to moderate, 31 a bit tougher than usual, 75 hard.
const fs = require('fs'), SIZE = 100;
const BANDS = { Easy: [23, 30, r => !r.s4 && !r.chain], Medium: [37, 48, r => r.chain <= 2 && !r.deep], Hard: [66, 84, r => r.chain >= 2 && !r.deep] }, MID = { Easy: 26, Medium: 42, Hard: 75 };
const all = [...new Map(fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).map(x => [x.g, x])).values()];
const old = JSON.parse(fs.readFileSync('../data/stars.json')), out = [];
for (const [set, [lo, hi, ok]] of Object.entries(BANDS)) {
  const c = all.filter(x => x.r.score >= lo && x.r.score <= hi && ok(x.r)).sort((a, b) => Math.abs(a.r.score - MID[set]) - Math.abs(b.r.score - MID[set]));
  const keep = old.filter(x => set === 'Hard' && x.id === 's3').map(({ id, areas, stars }) => ({ id, set, areas, stars })); // was being played, so keep its place
  const add = c.filter(x => !keep.some(k => k.areas === x.g)).slice(0, SIZE - keep.length).sort((a, b) => a.r.score - b.r.score);
  console.log(set, 'found', c.length, 'used', add.length + keep.length, 'scores', add[0]?.r.score, '-', add.at(-1)?.r.score);
  out.push(...keep, ...add.map((x, i) => ({ id: set[0].toLowerCase() + (i + 1), set, areas: x.g, stars: x.sol })));
}
if (process.argv[3] === '--write') fs.writeFileSync('../data/stars.json', '[\n' + out.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');
