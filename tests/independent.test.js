const test=require('node:test'),assert=require('node:assert/strict');
test('renaming a submitted development provider cannot admit its child domain',()=>{
 const dev={...source(90),split:'dev',url:'https://publisher.example/terms'};
 const probe=url=>[{...sources[0],url},...sources.slice(1),dev];
 assert.throws(()=>I.prepare(probe('https://billing.publisher.example/pricing')),/overlap/i);
 assert.doesNotThrow(()=>I.prepare(probe('https://otherpublisher.example/pricing')));
});
const I=require('../tools/independent');
// Structural placeholders only. No invented public clauses, reviews or evaluation scores.
const source=(id)=>({id:String(id),pair:String(Math.floor(id/2)),provider:'group'+id,
  url:'https://group'+id+'.example/terms',date:'2025-01-01',region:'TEST',heading:'Section',
  t:'structural placeholder '+id,context:'context marker',split:'test'});
const sources=Array.from({length:80},(_,i)=>source(i));
test('private packets are blank, shuffled, tied to exact sources, and exclude other reviews',()=>{
 const {a,b,final}=I.prepare(sources);
 assert.equal(a.rows.length,80);
 assert.notEqual(a.reader,b.reader);assert.equal(a.digest,b.digest);
 assert.deepEqual(new Set(a.rows.map(r=>r.id)),new Set(sources.map(r=>r.id)));
 for(const r of [...a.rows,...b.rows]){
   assert.equal(r.labels,null);assert.equal(r.reason,'');
   for(const k of ['pair','a','b','l','prediction','split'])assert.ok(!(k in r));
 }
 assert.throws(()=>I.merge(sources,a,b,final),/review/i);
 assert.throws(()=>I.merge(sources,a,a,final),/reader/i);
 assert.throws(()=>I.merge(sources,{...a,digest:'bad'},b,final),/digest/i);
});
test('source audit rejects invalid dates, missing context, duplicate IDs, leaked providers and unmatched pairs',()=>{
 for(const patch of [{id:'1'},{date:'2025-02-30'},{date:'2999-01-01'},{context:''},{pair:'missing'},
    {url:'https://help.netflix.com/a'},{url:'https://user:pw@foo.example/'},{provider:'Google Play'},
    {t:sources[1].t},{a:[]},{split:'dev'}]){
   assert.throws(()=>I.prepare([{...sources[0],...patch},...sources.slice(1)]),JSON.stringify(patch));
 }
 assert.throws(()=>I.prepare(sources.slice(0,78)),/80/);
 assert.throws(()=>I.prepare([...sources,{...source(90),split:'dev',provider:sources[0].provider}]),/overlap/i);
});
test('require separate rationale and adjudication, one positive and one control per pair',()=>{
 const {a,b,final}=I.prepare(sources);
 const topics=['auto_debit','high_cost','non_refundable','cancellation_obstruction','consent_override'];
 for(const packet of [a,b,final])for(const row of packet.rows){
   row.labels=Number(row.id)%2?[]:[topics[Number(row.id)/2%5]];
   row.reason='test marker';
 }
 const r=a.rows.find(x=>x.id==='0');
 r.labels=[];const f=final.rows.find(x=>x.id==='0');f.reason='';
 assert.throws(()=>I.merge(sources,a,b,final),/reason/i);
 f.reason='test marker';
 const merged=I.merge(sources,a,b,final);
 assert.equal(merged.length,80);assert.deepEqual(merged[0].a,[]);
 assert.deepEqual(merged[0].l,['auto_debit']);
 f.labels=[];assert.throws(()=>I.merge(sources,a,b,final),/pair/i);
 f.labels=['auto_debit'];b.rows.pop();assert.throws(()=>I.merge(sources,a,b,final),/missing/i);
});

test('six binary screens stay separate from three category scorers on the frozen regression set',()=>{
 const rows=require('./fixtures/labelled-final.json');
 const result=I.compare(rows);
 assert.equal(result.samples,30);assert.equal(result.positive,18);assert.equal(result.benign,12);
 assert.equal(result.binary.length,6);assert.equal(result.categories.length,3);
 for(const m of result.binary){
   assert.equal(m.tp+m.fp+m.fn+m.tn,30);
   assert.equal(m.support,18);
   assert.ok('precision' in m&&'recall' in m&&'f1' in m);
 }
 const rule=result.categories.find(m=>m.name==='TrustLens');
 assert.equal(rule.support,19);assert.equal(Object.keys(rule.per).length,15);
 for(const {support,tp,fn,fp,precision,recall} of Object.values(rule.per)){
   assert.equal(support,tp+fn);
   if(!support)assert.equal(recall,null);
   if(!tp&&!fp)assert.equal(precision,null);
 }
 assert.equal(result.binary.find(m=>m.name==='TrustLens').tp+result.binary.find(m=>m.name==='TrustLens').fn,18);
 assert.ok(!JSON.stringify(result).includes(rows[0].t));
});
test('scoring command keeps the private workflow outside the repository and freezes methods',()=>{
 assert.throws(()=>I.run('prepare',__dirname),/outside/);
 assert.throws(()=>I.run('score',__dirname),/outside/);
 const prepared=I.prepare(sources);
 assert.match(prepared.a.methods,/^[a-f0-9]{64}$/);
 prepared.a.methods='changed';
 assert.throws(()=>I.merge(sources,prepared.a,prepared.b,prepared.final),/method/i);
});

test('custodian sees differences before adjudication without seeing model predictions',()=>{
 const {a,b}=I.prepare(sources);
 for(const packet of [a,b])for(const row of packet.rows){
   row.labels=[];row.reason='structural marker';
 }
 b.rows.find(x=>x.id==='1').labels=['auto_debit'];
 const review=I.reconcile(sources,a,b);
 assert.equal(review.length,1);
 assert.deepEqual(review[0],{id:'1',a:[],b:['auto_debit'],reasonA:'structural marker',reasonB:'structural marker'});
 a.rows[0].labels=null;assert.throws(()=>I.reconcile(sources,a,b),/review/i);
});
