const test = require('node:test');
const assert = require('node:assert');
const I18n = require('../src/i18n.js');
const P = require('../src/policy-engine.js');
const { DOM_PATTERNS, POLICY_CATEGORIES } = require('../server/taxonomy.js');

test('every policy category has Hindi + Kannada label and explanation', () => {
  for (const cat of P.CATEGORIES) for (const l of ['hi', 'kn']) {
    const c = I18n.category(l, cat.id, {});
    assert.ok(c.label && c.plain, `${l}:${cat.id}`);
  }
});
test('every dark-pattern type has Hindi + Kannada title and explanation', () => {
  for (const type of Object.keys(DOM_PATTERNS)) for (const l of ['hi', 'kn']) {
    assert.ok(I18n.domTitle(l, type, null), `${l}:title:${type}`);
    assert.ok(I18n.domText(l, type, null), `${l}:text:${type}`);
  }
});
test('UI string sets are complete for every language', () => {
  for (const l of ['hi', 'kn']) for (const k of Object.keys(I18n.UI.en)) assert.ok(I18n.UI[l][k], `${l}:${k}`);
});
test('server taxonomy matches the engine (no drift)', () => {
  assert.deepStrictEqual(Object.keys(POLICY_CATEGORIES).sort(), P.CATEGORIES.map((c) => c.id).sort());
});
test('falls back to English for unknown language', () => {
  assert.strictEqual(I18n.t('xx', 'rescan'), 'Rescan page');
});
