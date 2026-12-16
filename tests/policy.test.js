const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../src/policy-engine.js');

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const stripHtml = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<\/(p|h\d|li|div)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const cats = (r) => new Set(r.findings.map((f) => f.category));

test('predatory loan T&C scores severe and hits the key categories', () => {
  const r = P.analyze(stripHtml(read('../demo/terms.html')));
  console.log('  predatory score:', r.score, r.grade.label, [...cats(r)].join(', '));
  assert.ok(r.score >= 75, 'score ' + r.score);
  for (const c of ['contact_access', 'harassment_recovery', 'auto_debit', 'high_cost', 'non_refundable', 'data_sale', 'perpetual_license', 'unilateral_changes', 'arbitration_waiver', 'tracking_retention'])
    assert.ok(cats(r).has(c), 'missing ' + c);
});

test('friendly bookstore terms stay low', () => {
  const r = P.analyze(read('fixtures/benign.txt'));
  console.log('  benign score:', r.score, [...cats(r)].join(', ') || '(none)');
  assert.ok(r.score < 25, 'score ' + r.score);
  assert.ok(!cats(r).has('data_sale'), 'false positive: "we do not sell"');
  assert.ok(!cats(r).has('data_sharing'), 'false positive: negated sharing');
});

test('standard SaaS terms land in the middle', () => {
  const r = P.analyze(read('fixtures/standard-saas.txt'));
  console.log('  saas score:', r.score, [...cats(r)].join(', '));
  assert.ok(r.score >= 15 && r.score < 60, 'score ' + r.score);
  assert.ok(!cats(r).has('data_sale'));
});

test('negation: "we do not sell your data" is not flagged', () => {
  assert.strictEqual(P.analyze('We do not sell your personal information to anyone, ever.').findings.length, 0);
  assert.ok(P.analyze('We may sell your personal information to data brokers.').findings.some((f) => f.category === 'data_sale'));
});

test('interest is annualised: 0.1% per day is high, 12% p.a. is not', () => {
  assert.ok(P.analyze('The interest rate applicable to your loan is 0.1% per day on the principal.').findings.some((f) => f.category === 'high_cost'));
  assert.strictEqual(P.analyze('The interest rate applicable to your loan is 12% per annum on the reducing balance.').findings.length, 0);
});

test('contacts access clause is high severity', () => {
  const f = P.analyze('The app will access and upload your entire contact list and SMS inbox to our servers.').findings;
  assert.ok(f.length && f[0].severity === 'high');
});

test('offsets point at the original text', () => {
  const text = 'Intro paragraph that is harmless and long enough.\nAll fees are non-refundable under any circumstances. Thank you for reading this notice.';
  const f = P.analyze(text).findings[0];
  assert.ok(f && text.slice(f.start, f.end).includes('non-refundable'));
});

test('abbreviation "Rs." does not split a clause', () => {
  const segs = P.segment('A fee of Rs. 500 is non-refundable under any circumstances whatsoever.');
  assert.strictEqual(segs.length, 1);
});

test('empty / junk input is safe', () => {
  assert.strictEqual(P.analyze('').score, 0);
  assert.strictEqual(P.analyze(null).findings.length, 0);
  assert.strictEqual(P.analyze('x'.repeat(5e5)).score, 0);
});
