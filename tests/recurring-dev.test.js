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
test('public interval probes detect repeat billing',()=>{
 const rows=require('../documents/research/public-dev-billing.json').filter(r=>r.provider==='Shopify');
 assert.deepEqual(rows.map(r=>debit(r.t)),[true,true]);
});
test('frequency negation applies to the denied charge only',()=>{
 for(const s of ['not billed monthly','never charged monthly','will not be charged every 30 days','not invoiced every two weeks']){
   assert.equal(debit('Your plan is '+s),false,s);
 }
 assert.ok(debit('You are not charged monthly but are billed annually.'));
});

test('development probes distinguish passive recurring billing and a customer choosing to change plans',()=>{
 const rows=require('../documents/research/public-dev.json');
 const cycle=rows.find(r=>r.provider==='YouTube').t;
 const choice=rows.find(r=>r.provider==='Netflix'&&r.t.includes('change your plan')).t;
 const changes=t=>require('../src/policy-engine').analyze(t).findings.some(f=>f.category==='unilateral_changes');
 assert.deepEqual([debit(cycle),changes(choice)],[true,false]);
 assert.ok(!debit(cycle.replace('automatically','not automatically')));
 assert.ok(!debit(cycle.replace('automatically be charged','automatically be charged only once for')));
 assert.ok(!debit(cycle.split(' at the start')[0]));
 assert.ok(changes(choice+' We may change your plan without prior notice.'));
});
