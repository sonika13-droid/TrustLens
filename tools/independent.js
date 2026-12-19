// Custodian-only workflow. Never train or update the website from these inputs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const R=require('./research');
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const required=['id','provider','url','date','region','heading','context','t','split'];
const fields=[...required,'pair','effective'];
const text=x=>typeof x==='string'&&x.trim().length>0;
function validDate(value){
  const d=new Date(value+'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(+d)&&d.toISOString().slice(0,10)===value;
}
function audit(sources){
  const ids=new Set(),pairs=new Map();
  for(const r of sources){
    if(!required.every(k=>text(r[k]))||Object.keys(r).some(k=>!fields.includes(k))||
       !['test','dev'].includes(r.split))throw Error('Invalid or incomplete source');
    const url=new URL(r.url);
    if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||
       !validDate(r.date)||Date.parse(r.date)>Date.now()||(r.effective&&!validDate(r.effective)))
      throw Error('Check public URL and dates');
    if(ids.has(r.id))throw Error('Duplicate ID');
    ids.add(r.id);
    if(r.split==='test'){
      if(!text(r.pair))throw Error('Missing pair');
      pairs.set(r.pair,(pairs.get(r.pair)||0)+1);
    }
  }
  const test=R.checkSources(sources);
  if(test.length<80)throw Error('At least 80 test passages required');
  if([...pairs.values()].some(n=>n!==2))throw Error('Each pair needs two test passages');
  return test;
}
function prepare(sources){
  const rows=audit(sources),digest=hash(sources);
  function packet(reader){
    const items=rows.map(({pair,split,...item})=>({...item,labels:null,reason:''}));
    for(let i=items.length-1;i>0;i--){
      const j=crypto.randomInt(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return {reader,digest,methods:fingerprint(),rows:items};
  }
  return {a:packet('A'),b:packet('B'),final:packet('final')};
}
function checked(sources,packets){
  const rows=audit(sources),digest=hash(sources);
  const maps=packets.map((packet,i)=>{
    if(packet.reader!==['A','B','final'][i])throw Error('Wrong reader packet');
    if(packet.methods!==fingerprint())throw Error('Evaluation method changed');
    if(packet.digest!==digest)throw Error('Source digest mismatch');
    const map=new Map(packet.rows.map(r=>[r.id,r]));
    if(map.size!==rows.length||packet.rows.length!==rows.length)throw Error('Duplicate or missing reviews');
    return map;
  });
  const reviewed=rows.map(source=>{
    const answers=maps.map(map=>{
      const row=map.get(source.id);
      if(!row||!Array.isArray(row.labels))throw Error('Missing review');
      if(!text(row.reason))throw Error('Each review and final decision needs a reason');
      if(fields.some(k=>!['pair','split'].includes(k)&&row[k]!==source[k]))throw Error('Source changed during review');
      return row;
    });
    const [first,second,decision=first]=answers;
    return {...source,a:first.labels,b:second.labels,l:decision.labels,reason:decision.reason};
  });
  R.validate(reviewed);
  return reviewed;
}
function reconcile(sources,a,b){
  const rows=checked(sources,[a,b]);
  const key=x=>[...x].sort().join(',');
  const reasons=packet=>new Map(packet.rows.map(r=>[r.id,r.reason]));
  const A=reasons(a),B=reasons(b);
  return rows.filter(r=>key(r.a)!==key(r.b))
    .map(({id,a,b})=>({id,a,b,reasonA:A.get(id),reasonB:B.get(id)}));
}
function merge(sources,a,b,final){
  const reviewed=checked(sources,[a,b,final]);
  const pairs=new Map(),labels=new Set();
  for(const r of reviewed){
    pairs.set(r.pair,(pairs.get(r.pair)||0)+Number(r.l.length>0));
    for(const id of r.l)labels.add(id);
  }
  if([...pairs.values()].some(n=>n!==1))throw Error('Each pair needs one positive and one benign decision');
  if(!['auto_debit','high_cost','non_refundable','cancellation_obstruction'].every(id=>labels.has(id))||
     !['data_sale','data_sharing','tracking_retention','sensitive_data','contact_access','consent_override'].some(id=>labels.has(id)))
    throw Error('Missing target topic coverage');
  return reviewed;
}
const ML=require('../web/ml');
const categories=require('../src/policy-engine').CATEGORIES.map(c=>c.id);
const root=path.resolve(__dirname,'..');
function fingerprint(){
  const dir=path.join(root,'documents/research');
  const files=['tools/research.js','tools/independent.js','src/policy-engine.js','web/ml.js',
    ...fs.readdirSync(dir).filter(n=>/^public-dev.*\.json$/.test(n)).sort().map(n=>'documents/research/'+n)];
  return hash(files.map(name=>[name,fs.readFileSync(path.join(root,name),'utf8')]));
}
const ratio=(n,d)=>d?Number((n/d).toFixed(4)):null;
function rates({tp=0,fp=0,fn=0}={}){
  return {tp,fp,fn,support:tp+fn,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),
    f1:ratio(2*tp,2*tp+fp+fn)};
}
function compare(rows){
  const categoryResults=R.methods.map(([name,predict])=>{
    const m=R.metrics(rows,predict);
    return {name,...rates(m),benignAlerts:m.benignAlerts,
      per:Object.fromEntries(categories.map(id=>[id,rates(m.per[id])]))};
  });
  const names=[...R.methods.map(([name])=>name),'TF-IDF logistic','Linear SVM','Rules or both models'];
  const counts=names.map(name=>({name,tp:0,tn:0,fp:0,fn:0,modelAbstentions:0}));
  for(const {t,l} of rows){
    const alerts=R.methods.map(([,predict])=>predict(t).length>0);
    const p=ML.predict(t);
    const flags=[...alerts,p?.logistic,p?.svm,alerts[2]||p?.review];
    counts.forEach((m,i)=>{
      if(i>=3&&!p)m.modelAbstentions++;
      m[l.length?(flags[i]?'tp':'fn'):(flags[i]?'fp':'tn')]++;
    });
  }
  const positive=rows.filter(r=>r.l.length).length;
  return {samples:rows.length,positive,benign:rows.length-positive,
    binary:counts.map(m=>({...m,...rates(m)})),categories:categoryResults};
}
function run(command,folder){
  const methods=fingerprint();
  if(command==='regression'){
    const rows=require('../tests/fixtures/labelled-final.json');
    return {kind:'Regression only',methods,dataset:hash(rows),...compare(rows)};
  }
  if(!folder||!['init','prepare','reconcile','score'].includes(command))throw Error('Use regression or init / prepare / reconcile / score with a private directory');
  const dir=fs.realpathSync(folder);
  const outside=file=>{
    const relative=path.relative(fs.realpathSync(root),file);
    if(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative))throw Error('Keep all review data outside this repository');
  };
  outside(dir);
  const save=(name,value)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});
  const read=name=>{
    const file=fs.realpathSync(path.join(dir,name+'.json'));
    outside(file);
    return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  };
  if(command==='init'){
    save('sources',Array.from({length:80},(_,i)=>({id:String(i+1),split:'test',pair:'',
      provider:'',url:'',date:'',effective:'',region:'',heading:'',context:'',t:''})));
    return {blankRows:80};
  }
  const sources=read('sources');
  if(command==='prepare'){
    const packets=prepare(sources);
    for(const [name,packet] of Object.entries(packets))save(name,packet);
    return {methods,digest:packets.a.digest,reviewRows:packets.a.rows.length};
  }
  if(command==='reconcile'){
    const differences=reconcile(sources,read('a'),read('b'));
    save('disagreements',differences);
    return {disagreements:differences.length};
  }
  const reviews=['a','b','final'].map(read);
  const rows=merge(sources,...reviews);
  const result={kind:'Reviewed input · independence requires human audit',methods,node:process.version,
    sourceDigest:hash(sources),reviewDigest:hash(reviews),providers:new Set(rows.map(r=>r.provider.trim().toLowerCase())).size,
    agreement:R.agreement(rows),...compare(rows)};
  save('report',result);
  return result;
}
if(require.main===module){
  try{console.log(JSON.stringify(run(process.argv[2],process.argv[3]),null,2));}
  catch(error){
    console.error(error instanceof SyntaxError?'Invalid private JSON':error.message);
    process.exitCode=1;
  }
}
module.exports={prepare,merge,compare,run,reconcile};
