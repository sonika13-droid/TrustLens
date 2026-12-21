// Precision / recall of the policy engine on a labelled set (clause-level, multi-label).
// Usage: node tests/eval.js [fixtures/labelled-dev.json] [--verbose]
const fs = require('node:fs');
const path = require('node:path');
const P = require('../src/policy-engine.js');

function evaluate(file, engine = P) {
  const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, file), 'utf8'));
  const per = {}; let tp = 0, fp = 0, fn = 0; const misses = [];
  const bump = (c, k) => { (per[c] ||= { tp: 0, fp: 0, fn: 0 })[k]++; };
  for (const ex of data) {
    const got = new Set(engine.analyze(ex.t).findings.map((f) => f.category));
    const want = new Set(ex.l);
    for (const c of got) if (want.has(c)) { tp++; bump(c, 'tp'); } else { fp++; bump(c, 'fp'); misses.push(['FALSE+', c, ex.t]); }
    for (const c of want) if (!got.has(c)) { fn++; bump(c, 'fn'); misses.push(['MISSED', c, ex.t]); }
  }
  const prf = (a) => { const p = a.tp + a.fp ? a.tp / (a.tp + a.fp) : 1, r = a.tp + a.fn ? a.tp / (a.tp + a.fn) : 1; return { p, r, f1: p + r ? (2 * p * r) / (p + r) : 0 }; };
  return { n: data.length, micro: prf({ tp, fp, fn }), per: Object.fromEntries(Object.entries(per).map(([c, a]) => [c, Object.assign(prf(a), a)])), misses };
}
module.exports = { evaluate };

if (require.main === module) {
  const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'fixtures/labelled-dev.json';
  const r = evaluate(file, process.argv.includes('--claude') ? require('./candidates/claude-policy') : P);
  console.log(`${file}: ${r.n} examples  micro P=${r.micro.p.toFixed(2)} R=${r.micro.r.toFixed(2)} F1=${r.micro.f1.toFixed(2)}`);
  if (process.argv.includes('--verbose')) for (const [c, a] of Object.entries(r.per)) console.log(`  ${c.padEnd(26)} P=${a.p.toFixed(2)} R=${a.r.toFixed(2)}  (tp ${a.tp}, fp ${a.fp}, fn ${a.fn})`);
  for (const m of r.misses) console.log('  ' + m[0], m[1].padEnd(22), m[2].slice(0, 95));
}
