const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../web/literacy');
test('two matched sets have different situations and one benign decision each',()=>{
 const all=[...L.sets.A,...L.sets.B];
 assert.equal(new Set(all.map(x=>x.prompt)).size,12);
 for(const set of Object.values(L.sets)){
   assert.equal(set.length,6);
   assert.equal(new Set(set.map(x=>x.topic)).size,6);
   assert.equal(set.filter(x=>x.benign).length,1);
   for(const q of set){
     assert.ok(q.actions[q.action]&&q.reasons[q.reason]&&q.tip);
     assert.equal(q.actions.length,2);assert.equal(q.reasons.length,2);
     assert.ok(L.sets.A.some(x=>x.topic===q.topic));
   }
 }
});
test('A/B and B/A delay feedback, require reasons and exclude practice time',()=>{
 for(const order of ['AB','BA']){
   let now=0;
   const s=L.session(order,()=>now);
   assert.equal(s.report(),null);
   for(const [i,q] of L.sets[order[0]].entries()){
     assert.deepEqual(Object.keys(s.current()).sort(),['actions','prompt','reasons']);
     assert.equal(s.current().prompt,q.prompt);
     assert.throws(()=>s.answer(q.action,null));
     assert.throws(()=>s.followUp());
     now+=1000;
     s.answer(q.benign?1-q.action:q.action,q.benign?q.reason:1-q.reason);
     if(i<5)assert.equal(s.baseline(),null);
   }
   assert.equal(s.baseline().score,0);
   assert.throws(()=>s.answer(0,0));
   now+=55000;s.followUp();
   assert.throws(()=>s.followUp());
   for(const q of L.sets[order[1]]){
     assert.equal(s.report(),null);
     now+=2000;s.answer(q.action,q.reason);
   }
   const report=s.report();
   assert.equal(report.order,order);assert.equal(report.gain,6);
   assert.deepEqual([report.before.seconds,report.after.seconds],[6,12]);
   assert.deepEqual([report.before.actionsCorrect,report.before.actionsIncorrect,report.before.reasonsCorrect],[5,1,1]);
   assert.equal(report.before.falseAlarms,1);
   assert.equal(report.after.falseAlarms,0);
   assert.equal(report.after.score,6);
   assert.equal(report.before.help,null);
   s.assistance('before','yes');assert.equal(s.report().before.help,'yes');
   assert.throws(()=>s.assistance('after','name'));
   assert.doesNotMatch(JSON.stringify(s.report()),/prompt|timestamp|email|phone|device|₹/);
 }
});
