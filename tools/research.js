// Run from any directory. Only regression summaries go into the web root.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const P = require('../src/policy-engine');
const root = path.join(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
const cues = {
  contact_access:'contact list|address book|call logs|sms',
  harassment_recovery:'recovery|employer|family',
  data_sale:'sell|trade|rent', auto_debit:'auto-debit|renew|monthly|recurring',
  high_cost:'interest|processing fee|penalty', non_refundable:'refund',
  data_sharing:'share|third parties|partners', sensitive_data:'medical|biometric',
  perpetual_license:'licence|license|perpetual', unilateral_changes:'modify|change the terms',
  cancellation_obstruction:'cancel|terminate', arbitration_waiver:'arbitration|court',
  tracking_retention:'track|retain|keep', liability_waiver:'liability|responsible',
  consent_override:'continued use|deemed consent'
};
const keywords = Object.entries(cues).map(([id,s])=>[id,s.split('|')]);
const methods = [
  ['Keywords', text=>{
    const lower=text.toLowerCase();
    return keywords.filter(([,words])=>words.some(w=>lower.includes(w))).map(([id])=>id);
  }],
  ['Regex only', text=>P.CATEGORIES.filter(c=>c.anchors.some(a=>Array.isArray(a) && a[0].test(text))).map(c=>c.id)],
  ['TrustLens', text=>P.analyze(text).findings.map(f=>f.category)]
];
function metrics(rows,predict) {
  const per={}, total={tp:0,fp:0,fn:0,benignAlerts:0};
  function count(key,field){
    total[field]++;
    (per[key] ||= {tp:0,fp:0,fn:0})[field]++;
  }
  for(const {t,l} of rows){
    const got=new Set(predict(t)), wanted=new Set(l);
    if(!wanted.size && got.size) total.benignAlerts++;
    for(const id of got) count(id,wanted.has(id)?'tp':'fp');
    for(const id of wanted) if(!got.has(id)) count(id,'fn');
  }
  const {tp,fp,fn}=total;
  const ratio=(n,d)=>d?Number((n/d).toFixed(4)):null;
  return {...total,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn),per};
}
function validate(rows){
  const groups=new Map(), texts=new Set();
  const ids=new Set(P.CATEGORIES.map(c=>c.id));
  for(const r of rows){
    if(!r.provider?.trim() || !['dev','test'].includes(r.split) || !r.t?.trim() ||
       !/^https:\/\//.test(r.url) || !/^\d{4}-\d\d-\d\d$/.test(r.date)) throw Error('Missing source or split');
    const group=r.provider.toLowerCase().trim();
    if(groups.has(group) && groups.get(group)!==r.split) throw Error('Provider overlap');
    groups.set(group,r.split);
    const text=r.t.toLowerCase().replace(/\s+/g,' ').trim();
    if(texts.has(text)) throw Error('Duplicate text');
    texts.add(text);
    for(const labels of [r.a,r.b,r.l])
      if(!Array.isArray(labels) || labels.some(id=>!ids.has(id)) || new Set(labels).size!==labels.length)
        throw Error('Two reviews and final category arrays required');
    const key=labels=>[...labels].sort().join(',');
    if((key(r.a)!==key(r.b)||key(r.a)!==key(r.l)) && !r.reason?.trim()) throw Error('Explain adjudication');
  }
}
function agreement(rows){
  const differences={};
  let exact=0;
  for(const {a,b} of rows){
    const diff=[...new Set([...a,...b])].filter(id=>a.includes(id)!==b.includes(id));
    if(!diff.length) exact++;
    for(const id of diff) differences[id]=(differences[id]||0)+1;
  }
  return {exact,total:rows.length,differences};
}
function heldOut(submitted){
  validate(submitted);
  return checkSources(submitted);
}
function checkSources(submitted){
  const test=submitted.filter(r=>r.split==='test');
  if(!test.length) throw Error('Need test providers');
  const sources=fs.readdirSync(path.join(root,'documents/research'))
    .filter(file=>/^public-dev(?:-[a-z0-9-]+)?\.json$/i.test(file));
  const dev=[...sources.flatMap(file=>JSON.parse(read('documents/research/'+file))),
    ...submitted.filter(r=>r.split==='dev')];
  const known=new Set(dev.map(r=>r.provider.toLowerCase().trim()));
  // Explicit publisher domains avoid treating public suffixes as organizations.
  const roots=['netflix.com','spotify.com','adobe.com','google.com','canva.com',
    'bajajfinserv.in','icicibank.com','dropbox.com','openai.com','microsoft.com','shopify.com'];
  const host=r=>{
    const name=new URL(r.url).hostname.replace(/^www\./,'').replace(/\.$/,'');
    return roots.find(d=>name===d||name.endsWith('.'+d))||name;
  };
  const domains=new Set(dev.map(host));
  const fixtures=['dev','heldout','test','final'].flatMap(name=>JSON.parse(read('tests/fixtures/labelled-'+name+'.json')));
  const normalize=r=>r.t.toLowerCase().replace(/[^a-z0-9]/g,'');
  const texts=new Set([...dev,...fixtures].map(normalize));
  for(const row of test){
    const domain=host(row);
    const related=[...domains].some(d=>domain===d||domain.endsWith('.'+d)||d.endsWith('.'+domain));
    if(known.has(row.provider.toLowerCase().trim())||related||texts.has(normalize(row)))
      throw Error('Provider or text overlap with development or prior example');
    texts.add(normalize(row));
  }
  return test;
}
function benchmark(rows,kind){
  const timed=methods.map(([name,predict])=>{
    const run=()=>{for(const row of rows) predict(row.t);};
    for(let i=0;i<5;i++) run();
    const times=Array.from({length:31},()=>{
      const start=performance.now();run();return (performance.now()-start)/rows.length;
    }).sort((a,b)=>a-b);
    return {name,...metrics(rows,predict),msPerClause:+times[15].toFixed(5)};
  });
  return {kind,samples:rows.length,benign:rows.filter(r=>!r.l.length).length,
    node:process.version,platform:os.platform(),cpu:os.cpus()[0]?.model,
    datasetSHA256:hash(JSON.stringify(rows)),engineSHA256:hash(read('src/policy-engine.js')),
    scriptSHA256:hash(read('tools/research.js')),methods:timed};
}
if(require.main===module){
  const external=process.argv[2];
  let rows;
  if(external){
    const submitted=JSON.parse(fs.readFileSync(external,'utf8'));
    rows=heldOut(submitted);
  }else rows=JSON.parse(read('tests/fixtures/labelled-final.json'));
  const report=benchmark(rows,external?'Reviewed input · independence requires audit':'Regression only');
  if(external) report.agreement=agreement(rows);
  const dest=path.join(root,external?'documents/research/held-out':'web/results');
  fs.writeFileSync(dest+'.json',JSON.stringify(report,null,2)+'\n');
  const keys=['name','tp','fp','fn','precision','recall','f1','benignAlerts','msPerClause'];
  fs.writeFileSync(dest+'.csv',[keys.join(','),...report.methods.map(m=>keys.map(k=>m[k]).join(','))].join('\n')+'\n');
  console.table(report.methods.map(({per,...m})=>m));
}
module.exports={methods,validate,metrics,agreement,heldOut,checkSources};
