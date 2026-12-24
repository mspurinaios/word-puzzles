// node pick-stars.js RATED.txt -> writes the sample levels (0 to 5) to ../data/stars.json
const fs = require('fs'), a = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).filter(x => !x.r.stuck);
const LEVELS = [ // which kinds of reasoning each level may need, and the target amount
  [5, r => r.score === r.crowd],
  [22, r => !r.s3 && !r.s4 && !r.chain && !r.deep && r.crowd > 6],
  [42, r => r.s3 + r.s4 > 0 && !r.chain && !r.deep],
  [75, r => r.chain >= 1 && r.chain <= 4 && !r.deep],
  [155, r => r.chain >= 6 && r.chain <= 11 && !r.deep],
  [330, r => r.chain >= 14 && r.deep >= 1 && r.deep <= 3]];
const out = LEVELS.map(([t, ok], i) => { const c = a.filter(x => ok(x.r)).sort((x, y) => Math.abs(x.r.score - t) - Math.abs(y.r.score - t)); console.log(i, c.length, JSON.stringify(c[0].r)); return { id: 's' + i, level: i, areas: c[0].g, stars: c[0].sol }; });
fs.writeFileSync('../data/stars.json', '[\n' + out.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');
