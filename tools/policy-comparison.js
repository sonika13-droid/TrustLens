
// Independent scorer for two fixed engines. No text or predictions leave the process.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const engines={default:'../src/policy-engine.js',claude:'../tests/candidates/claude-policy.js'};
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function score(rows,predict){
 const m={n:rows.length,tp:0,fp:0,fn:0,benign:0,benignAlerts:0,per:{}};
 for(const {t,l} of rows){
  const a=new Set(l),b=new Set(predict(t));
  if(!a.size){m.benign++;if(b.size)m.benignAlerts++}
  for(const k of new Set([...a,...b])){
   const key=a.has(k)?b.has(k)?'tp':'fn':'fp';
   m[key]++;(m.per[k]??={tp:0,fp:0,fn:0})[key]++;
  }
 }
 const ratio=(a,b)=>b?Number((a/b).toFixed(4)):null;
 for(const r of [m,...Object.values(m.per)]){
  const {tp,fp,fn}=r;
  Object.assign(r,{precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn)});
 }
 return m;
}
function compare(rows){
 return Object.fromEntries(Object.entries(engines).map(([name,file])=>{
  const engine=require(file);
  return [name,score(rows,t=>engine.analyze(t).findings.map(f=>f.category))];
 }));
}
function run(folder){
 const hashes=Object.fromEntries(Object.entries(engines).map(([k,v])=>[k,digest(fs.readFileSync(require.resolve(v)))]));
 if(folder){
  const read=name=>{
   const file=fs.realpathSync(path.resolve(folder,name+'.json'));
   if(!path.relative(fs.realpathSync(path.join(__dirname,'..')),file).startsWith('..'+path.sep))throw Error('Keep reviews outside Git');
   return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  };
  const rows=require('./independent').merge(...['sources','a','b','final'].map(read));
  return {hashes,kind:'Reviewed packets, independent provenance requires human confirmation',results:compare(rows)};
 }
 const sets={};
 for(const id of ['dev','heldout','test','final']){
  const bytes=fs.readFileSync(path.join(__dirname,'../tests/fixtures/labelled-'+id+'.json'));
  const rows=JSON.parse(bytes);
  sets[id]={digest:digest(bytes),original:compare(rows),columns40:compare(rows.map(({t,l})=>({t:t.replace(/(.{1,40})(?: +|$)/g,'$1\n').trim(),l}))),wrapped:compare(rows.map(({t,l})=>({t:t.replace(/ +/g,'\n'),l})))};
 }
 return {kind:'Regression and whitespace stress only. No independent human labels.',hashes,sets};
}
if(require.main===module)console.log(JSON.stringify(run(process.argv[2]),null,2));
module.exports={score,run};
