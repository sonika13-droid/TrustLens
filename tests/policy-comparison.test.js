
const test=require('node:test'),assert=require('node:assert/strict');
test('paired comparison reports category errors and benign alerts without exposing text',()=>{
 const {score}=require('../tools/policy-comparison');
 const rows=[{t:'positive marker',l:['a','b']},{t:'negative marker',l:[]}];
 const report=score(rows,()=>['a']);
 assert.deepEqual([report.tp,report.fp,report.fn,report.benignAlerts],[1,1,1,1]);
 assert.ok(!JSON.stringify(report).includes('marker'));
});
