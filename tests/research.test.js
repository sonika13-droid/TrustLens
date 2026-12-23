const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('public practice is local, scores once, gives feedback and resets',async()=>{
  const {window:w}=new JSDOM(read('web/index.html'),{url:'https://demo.test/#practice',runScripts:'outside-only'});
  w.scrollTo=()=>{};
  for(const p of ['src/i18n.js','src/policy-engine.js','web/app.js']) w.eval(read(p));
  await new Promise(r=>setImmediate(r));
  const main=w.document.querySelector('main');
  assert.ok(w.document.querySelector('a[href="#practice"]'));
  assert.ok(!w.document.querySelector('nav a[href="#registry"]'));
  for(let i=0;i<6;i++){
    const answers=main.querySelectorAll('[data-answer]');
    assert.equal(answers.length,3);
    answers[0].click();
    assert.ok(answers[1].disabled);
    assert.ok(main.querySelector('[role=status]').textContent.length>20);
    main.querySelector('[data-next]').click();
  }
  assert.match(main.textContent,/2 of 6/);
  main.querySelector('[data-retry]').click();
  assert.match(main.textContent,/1 of 6/);
  assert.equal(w.localStorage.length,0);
  w.close();
});
test('benchmark computes multi-label totals and rejects provider overlap',()=>{
  const {metrics,validate}=require('../tools/research');
  const r=metrics([{t:'x',l:['a','b']},{t:'y',l:[]}],t=>t==='x'?['a','c']:['a']);
  assert.deepEqual([r.tp,r.fp,r.fn,r.benignAlerts],[1,2,1,1]);
  const row={provider:'A',split:'dev',t:'one',l:[],a:[],b:[],date:'2026-12-16',url:'https://example.org'};
  assert.throws(()=>validate([row,{...row,t:'two',split:'test'}]),/provider/i);
  assert.throws(()=>validate([{...row,a:null}]),/review/i);
});
test('dashboard matches generated results and excludes raw clauses',()=>{
  const report=JSON.parse(read('web/results.json'));
  assert.equal(report.methods.length,3);
  assert.equal(report.samples,30);
  assert.equal(report.methods[2].tp,12);
  assert.ok(!JSON.stringify(report).includes('address book'));
  assert.ok(read('web/app.js').includes('results.json'));
});

for(const [sentence,expected] of [
 ['Your music plan is billed monthly until you cancel.',true],
 ['The trial ends and your paid plan continues at the recurring price unless cancelled.',true],
 ['We will not automatically charge your card.',false],
 ['Your plan is billed monthly only after you confirm each payment.',false]
]) test(sentence,()=>assert.equal(require('../src/policy-engine').analyze(sentence).findings.some(f=>f.category==='auto_debit'),expected));

test('demo opens practice without seeding a registry',()=>{
  const demo=read('tools/demo.js');
  assert.ok(demo.includes('#practice') && !demo.includes('/api/reports') && demo.includes('reporting: false'));
});
test('public sources stay outside evaluation until reviewed',()=>{
  const rows=JSON.parse(read('documents/research/public-dev.json'));
  assert.equal(new Set(rows.map(r=>r.provider)).size,9);
  assert.ok(rows.every(r=>r.split==='dev' && r.l===null && r.url.startsWith('https://')));
  assert.throws(()=>require('../tools/research').validate(rows),/review/i);
});
test('a printed analysis does not include pasted text by default',()=>{
  assert.ok(read('web/app.js').includes('Print a text-free summary'));
  assert.ok(read('web/styles.css').includes('.summary-only'));
});

test('agreement ignores ordering and counts disagreements before adjudication',()=>{
  const {agreement}=require('../tools/research');
  const pairs=[{a:[],b:[]},{a:['auto_debit','high_cost'],b:['high_cost','auto_debit']},{a:['high_cost'],b:[]}];
  assert.deepEqual(agreement(pairs),{exact:2,total:3,differences:{high_cost:1}});
});
test('independent evaluation blocks reused public development excerpts and duplicate fixtures',()=>{
  const {heldOut}=require('../tools/research');
  const row={...JSON.parse(read('documents/research/public-dev.json'))[0],split:'test',provider:'another name',a:[],b:[],l:[]};
  assert.throws(()=>heldOut([row]),/overlap/);
  assert.throws(()=>heldOut([{...row,t:'new text',url:'https://help.netflix.com/en/node/123'}]),/overlap/);
  assert.throws(()=>heldOut([{...row,url:'https://example.test',t:JSON.parse(read('tests/fixtures/labelled-final.json'))[0].t}]),/overlap/);
});
test('controlled checkout audit uses matched pairs and manual controls',()=>{
  const rows=require('../tools/checkout-audit').audit();
  assert.equal(rows.length,24);
  for(let i=0;i<rows.length;i+=3){
    const group=rows.slice(i,i+3);
    assert.equal(new Set(group.map(r=>r.label)).size,1);
    assert.deepEqual(group.map(r=>r.expected),[true,false,false]);
    assert.ok(group.every(r=>typeof r.observed==='boolean'));
  }
});

test('offline edition works without a server, storage or reporting',async()=>{
  const html=require('../tools/offline').build();
  assert.ok(!html.includes('fetch(') && !html.includes('/api/disputes'));
  const {window:w}=new JSDOM(html,{url:'file:///TrustLens.html',runScripts:'dangerously'});
  w.scrollTo=()=>{};
  await new Promise(r=>setImmediate(r));
  assert.equal(w.document.querySelectorAll('[data-answer]').length,3);
  w.location.hash='research';
  await new Promise(r=>setTimeout(r,40));
  assert.equal(w.document.querySelectorAll('meter').length,9);
  w.close();
});

test('project documents have a working index and local links',()=>{
  const dir=path.resolve(__dirname,'../documents');
  assert.ok(fs.existsSync(path.join(dir,'README.md')));
  for(const name of fs.readdirSync(dir,{recursive:true}).filter(n=>n.endsWith('.md'))){
    const file=path.join(dir,name);
    for(const [,link] of fs.readFileSync(file,'utf8').matchAll(/\]\(([^)]+)\)/g)){
      if(!/^(https?:|#)/.test(link))
        assert.ok(fs.existsSync(path.resolve(path.dirname(file),link.split('#')[0])),name+' -> '+link);
      const [base,id]=link.split('#');
      if(id?.startsWith('chapter-')){
        const book=base?path.resolve(path.dirname(file),base):file;
        assert.ok(fs.readFileSync(book,'utf8').includes('id="'+id+'"'),name+' -> '+link);
      }
    }
  }
});

test('held-out rejects later development excerpts even when renamed',()=>{
 const {heldOut}=require('../tools/research');
 const later=JSON.parse(read('documents/research/public-dev-2026-12-17.json'));
 for(const r of later){
   // Structural test placeholders, never scored or persisted as human labels.
   const row={...r,provider:'alias',url:'https://alias.example/terms',split:'test',a:[],b:[],l:[]};
   assert.throws(()=>heldOut([row]),/overlap/);
 }
});
test('held-out rejects billing probe providers and their subdomains',()=>{
 const {heldOut}=require('../tools/research');
 const row={provider:'alias',url:'https://support.microsoft.com/new',split:'test',t:'unique test marker',date:'2026-12-17',a:[],b:[],l:[]};
 for(const host of ['support.microsoft.com','billing.microsoft.com','help.netflix.com','netflix.com']){
   assert.throws(()=>heldOut([{...row,url:'https://'+host+'/example'}]),/overlap/);
 }
});
