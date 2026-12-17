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

test('every policy warning has an actionable localized next step',()=>{
 for(const lang of ['hi','kn']){
   const steps=P.CATEGORIES.map(cat=>I18n.action(lang,cat.id,cat.tip));
   assert.equal(new Set(steps).size,P.CATEGORIES.length);
   for(const step of steps)assert.match(step,lang==='hi'?/[ऀ-ॿ]/:/[ಀ-೿]/);
   for(const key of ['offlineReady','offlinePending','offlineFile','offlineUnavailable'])assert.match(I18n.t(lang,key),lang==='hi'?/[ऀ-ॿ]/:/[ಀ-೿]/);
 }
 for(const cat of P.CATEGORIES)assert.equal(I18n.action('en',cat.id,cat.tip),cat.tip);
});
