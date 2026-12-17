const test=require('node:test'),assert=require('node:assert/strict');
const debit=s=>require('../src/policy-engine').analyze(s).findings.some(f=>f.category==='auto_debit');
// Public development excerpts retrieved 2026-12-17. Rule probes only, no human labels.
// https://help.netflix.com/en/node/112419
const monthly='As a Netflix member, you are charged once a month on the date you signed up.';
// https://support.microsoft.com/en-us/windows/apps/usage-rules-for-digital-goods-rules
const renewal='subscription continues to be charged at the then-current regular price (subject to change) plus applicable taxes unless cancelled.';
test('recurring billing expressed as frequency and continuing charges',()=>{
 assert.deepEqual([monthly,renewal].map(debit),[true,true]);
});
test('negated and incomplete frequency controls derived from development probes',()=>{
 assert.deepEqual([monthly.replace('are charged','are not charged'),monthly.split(' a month')[0],renewal.replace('continues','does not continue')].map(debit),[false,false,false]);
});