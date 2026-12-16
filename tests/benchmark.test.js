// Pins the policy engine's measured quality so it can't silently regress OR be over-claimed.
//  - dev / heldout / test : used while developing (the engine was tuned on them) -> regression guard only
//  - final is now regression only.
const test = require('node:test');
const assert = require('node:assert');
const { evaluate } = require('./eval.js');

test('regression: tuned sets stay near-perfect', () => {
  for (const f of ['dev', 'heldout', 'test']) {
    const r = evaluate(`fixtures/labelled-${f}.json`);
    assert.ok(r.micro.f1 >= 0.95, `${f} F1 ${r.micro.f1.toFixed(2)}\n${r.misses.map((m) => m.join(' | ')).join('\n')}`);
  }
});

test('final fixture regression floors', () => {
  const r = evaluate('fixtures/labelled-final.json');
  console.log(`  regression  P=${r.micro.p.toFixed(2)}  R=${r.micro.r.toFixed(2)}  F1=${r.micro.f1.toFixed(2)}  (n=${r.n})`);
  assert.ok(r.micro.p >= 0.8, 'precision regressed: ' + r.micro.p);
  assert.ok(r.micro.r >= 7 / 19, 'recall regressed: ' + r.micro.r);
});
