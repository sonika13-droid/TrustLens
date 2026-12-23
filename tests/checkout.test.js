const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
for(const name of ['basket','trial'])test('fictional local checkout '+name,()=>{
 const html=fs.readFileSync('web/practice/'+name+'.html','utf8');
 assert.match(html,/fictional/i);
 assert.match(html,/no real payment/i);
 assert.doesNotMatch(html,/<form|https?:|fetch\(|localStorage|type="(?:text|email|password)"/i);
 assert.match(html,name==='basket'?/checkbox.*checked/:/automatically renew/i);
});

test('each combined document contains an index and its original chapters',()=>{
 for(const [dir,count] of [['guides',12],['research',15],['research/study',6]]){
  const book=fs.readFileSync('documents/'+dir+'/README.md','utf8');
  const ids=Array.from(book.matchAll(/<a id="(chapter-[^"]+)"><\/a>/g),m=>m[1]);
  assert.ok(ids.length>=count);
  for(const id of ids)assert.ok(book.includes('](#'+id+')'));
 }
});
