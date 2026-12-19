const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
test('published evidence and downloads match the current rules and frozen regression rows',()=>{
 const report=JSON.parse(read('web/results.json'));
 assert.equal(report.engineSHA256,digest(read('src/policy-engine.js')));
 assert.equal(report.scriptSHA256,digest(read('tools/research.js')));
 assert.equal(report.datasetSHA256,digest(JSON.stringify(JSON.parse(read('tests/fixtures/labelled-final.json')))));
 const rerun=require('../tools/independent').run('regression');
 const [header,...lines]=read('web/results.csv').trim().split(/\r?\n/);
 assert.equal(lines.length,report.methods.length);
 for(const [i,m] of report.methods.entries()){
   const expected=rerun.categories.find(r=>r.name===m.name);
   for(const k of ['tp','fp','fn','precision','recall','f1','benignAlerts'])assert.equal(m[k],expected[k]);
   assert.equal(lines[i],header.split(',').map(k=>m[k]).join(','));
 }
 for(const [i,m] of JSON.parse(read('web/ml-results.json')).methods.entries()){
   const expected=rerun.binary[i+2];
   for(const k of ['tp','fp','fn','tn'])assert.equal(m[k],expected[k]);
 }
});
