const test=require('node:test'),assert=require('node:assert/strict');
test('incomplete evidence files preserve learning guidance and suppress broken comparisons',async t=>{
 for (const missing of ['rules','models']){
  const {window:w}=new JSDOM(read('web/index.html'),{url:'https://fiction.test/#research',runScripts:'outside-only'});
  t.after(()=>w.close());
  const rules=JSON.parse(read('web/results.json')), models=JSON.parse(read('web/ml-results.json'));
  if(missing==='rules')delete rules.methods.find(m=>m.name==='TrustLens').per;
  else models.methods.pop();
  w.fetch=async p=>({ok:true,json:async()=>p==='/results.json'?rules:models});
  for(const f of ['src/i18n.js','src/policy-engine.js','web/app.js'])w.eval(read(f));
  await new Promise(resolve=>setImmediate(resolve));
  const d=w.document;
  assert.match(d.querySelector('main').textContent,/Awaiting participant evaluation/);
  assert.match(d.querySelector('main').textContent,missing==='rules'?/benchmark unavailable/i:/passage comparison unavailable/i);
  assert.equal(d.querySelectorAll('meter').length,missing==='rules'?0:9);
 }
});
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

const {JSDOM}=require('jsdom');
test('evidence separates learning, inclusion and engineering, offline in three languages',async t=>{
 const {window:w}=new JSDOM(require('../tools/offline').build(),{url:'file:///app.html#research',runScripts:'dangerously'});
 t.after(()=>w.close()); w.scrollTo=()=>{};
 const $=s=>w.document.querySelector(s);
 for(const [lang,status] of [['en','Awaiting participant evaluation.'],['hi','प्रतिभागियों'],['kn','ಭಾಗವಹಿಸುವವರ']]){
   if(lang!=='en'){$('#lang').value=lang;$('#lang').dispatchEvent(new w.Event('change'));}
   await new Promise(r=>setImmediate(r));
   assert.equal(w.document.querySelectorAll('main section[data-evidence]').length,3);
   const education=$('[data-evidence=learning]'),inclusion=$('[data-evidence=inclusion]'),tech=$('[data-evidence=engineering]');
   assert.ok(education.textContent.includes(status));assert.ok(education.querySelector('a[href="#literacy"]'));
   assert.ok(inclusion.querySelector('a[href="#check"]'));assert.match(inclusion.textContent,/Android/);
   assert.match(tech.textContent,/130/);assert.match(tech.textContent,/1,249\.50/);
   assert.equal(tech.querySelectorAll('meter').length,9);
   assert.equal(tech.querySelectorAll('a[download]').length,2);
   assert.ok(!education.querySelector('meter,input,form'));
   if(lang==='en'){
     assert.match(education.textContent,/false alarms/i);
     assert.match(education.textContent,/6/);
     assert.match(inclusion.textContent,/native review/i);
     assert.match(tech.textContent,/12 of 19/);
     assert.match(tech.textContent,/7 were missed/);
     assert.match(tech.textContent,/Regression only/);
   }
 }
});
test('missing benchmark leaves learning and inclusion visible without fabricated scores',async t=>{
 const {window:w}=new JSDOM(read('web/index.html'),{url:'https://fiction.test/#research',runScripts:'outside-only'});
 t.after(()=>w.close());const requests=[];
 w.fetch=async p=>{requests.push(p);return {ok:false}};
 for(const f of ['src/i18n.js','src/policy-engine.js','web/app.js'])w.eval(read(f));
 await new Promise(r=>setImmediate(r));
 const d=w.document;
 assert.match(d.querySelector('main').textContent,/Awaiting participant evaluation\./);
 assert.match(d.querySelector('main').textContent,/benchmark unavailable/i);
 assert.ok(d.querySelector('[data-evidence=inclusion]'));assert.equal(d.querySelectorAll('meter').length,0);
 assert.ok(requests.every(p=>['/results.json','/ml-results.json'].includes(p)));
});

test('known misses give a manual check for each affected category even without ML results',async t=>{
 const {window:w}=new JSDOM(read('web/index.html'),{url:'https://fiction.test/#research',runScripts:'outside-only'});
 t.after(()=>w.close());
 const r=JSON.parse(read('web/results.json'));
 w.fetch=async p=>p==='/results.json'?{ok:true,json:async()=>r}:{ok:false};
 for(const f of ['src/i18n.js','src/policy-engine.js','web/app.js'])w.eval(read(f));
 await new Promise(r=>setImmediate(r));
 const d=w.document,expected=Object.entries(r.methods.find(m=>m.name==='TrustLens').per).filter(([,m])=>m.fn>0);
 const items=[...d.querySelectorAll('[data-miss]')];
 assert.deepEqual(items.map(e=>e.dataset.miss),expected.map(([id])=>id));
 for(const el of items)assert.ok(el.querySelector('p').textContent.length>10);
 assert.match(d.querySelector('main').textContent,/passage comparison unavailable/i);
 assert.equal(d.querySelectorAll('.tablewrap[tabindex="0"][aria-label]').length,1);
 assert.equal(d.querySelectorAll('meter').length,9);
});

test('OCR evidence separates word improvement from unchanged amount recovery',async t=>{
 const w=new JSDOM(require('../tools/offline').build(),{url:'file:///app.html#research',runScripts:'dangerously'}).window;
 t.after(()=>w.close());w.scrollTo=()=>{};
 for(const lang of ['en','hi','kn']){
  const picker=w.document.getElementById('lang');picker.value=lang;picker.dispatchEvent(new w.Event('change'));
  await new Promise(r=>setImmediate(r));
  const result=w.document.querySelector('[data-evidence=engineering] [data-ocr-results]');
  assert.ok(result);
  for(const key of ['12','19.1%','4.0%','21.5%','7.2%','6/10','14/19','3/42'])assert.ok(result.textContent.includes(key),key);
 }
});