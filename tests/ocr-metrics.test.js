const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const {score,summary}=require('../tools/ocr-eval');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
test('evaluate all rejected text and require exact currency and decimal punctuation',()=>{
 const ref={lines:['Service fee','₹ 1,249.50'],phrases:['Service fee'],amounts:['₹ 1,249.50']};
 const empty=score(ref,'');
 assert.equal(empty.edits,empty.chars);assert.equal(empty.wordEdits,empty.words);
 assert.equal(empty.missing,2);assert.equal(empty.exact,0);
 for(const value of ['1,249.50','₹ 1,249.5','31,249.50','₹ 1,249.500','₹ 1,249 50'])assert.equal(score(ref,value).exact,0);
 assert.equal(score(ref,ref.lines.join('\n')).exact,1);
});
test('synthetic splits have disjoint, hash-verified images and exact reference phrases',()=>{
 const seen=new Set();
 for(const split of ['development','stress','frozen']){
  const dir=__dirname+'/fixtures/ocr/'+split+'/';
  for(const row of JSON.parse(fs.readFileSync(dir+'truth.json'))){
   assert.equal(hash(fs.readFileSync(dir+row.file)),row.sha256);
   assert.ok(!seen.has(row.sha256));seen.add(row.sha256);
   const perfect=score(row,row.lines.join('\n'));
   assert.equal(perfect.edits,0);assert.equal(perfect.exact,row.amounts.length);
   assert.equal(perfect.recalled,row.phrases.length);
  }
 }
});

test('frozen results can be recalculated from both saved drafts',()=>{
 const truth=JSON.parse(fs.readFileSync(__dirname+'/fixtures/ocr/frozen/truth.json'));
 for(const version of ['baseline','final']){
  const report=JSON.parse(fs.readFileSync(__dirname+'/../documents/research/ocr/frozen-'+version+'.json'));
  assert.equal(report.rows.length,truth.length);
  report.rows.forEach((row,i)=>{
   assert.equal(row.file,truth[i].file);
   for(const [key,value] of Object.entries(score(truth[i],row.text)))assert.deepEqual(row[key],value);
  });
  assert.deepEqual(summary(report.rows),report.summary);
 }
});
