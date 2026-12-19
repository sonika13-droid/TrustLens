const test=require('node:test'),assert=require('node:assert/strict');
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
