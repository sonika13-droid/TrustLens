const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('cache digest covers app, access and translations and activates new worker',()=>{
 const {digest}=require('../tools/cache-version');
 const sw=read('web/sw.js');
 assert.ok(sw.includes(digest()));
 for(const p of ['/app.js','/access.js','/shared/i18n.js'])assert.notEqual(digest(),digest(p));
 assert.match(sw,/skipWaiting/);
 assert.match(sw,/caches.delete/);
});

test('popup strings and bilingual review draft',()=>{
 const i=require('../src/i18n'),js=read('popup/popup.js');
 for(const l of ['hi','kn']){
 const draft=Function('I18n','L',js.slice(js.indexOf('function buildComplaint'),js.indexOf("$('draft').addEventListener"))+';return buildComplaint')(i,()=>l);
 const s=draft({host:'demo.example',domFindings:[{type:'prechecked',title:'English title'}],policy:{findings:[]}});
 assert.match(s,/Please review/);assert.match(s,l==='hi'?/[ऀ-ॿ]/:/[ಀ-೿]/);
 assert.ok(i.UI[l].failed && i.UI[l].autoHint);
 }
 assert.ok(js.includes('I18n.domText'));
});

test('settings refresh only local voices',()=>{
 const w=new (require('jsdom').JSDOM)(read('web/index.html'),{runScripts:'outside-only',url:'https://example.org'}).window;
 let voices=[];w.speechSynthesis={getVoices:()=>voices,onvoiceschanged:null};
 w.eval(read('web/access.js'));
 voices=[{name:'Local Hindi',lang:'hi-IN',localService:true},{name:'Cloud',lang:'kn-IN',localService:false}];
 w.speechSynthesis.onvoiceschanged();
 assert.equal(w.document.querySelector('#settings #local-voices').textContent,'Local Hindi (hi-IN)');
 w.close();
})

test('KFS links are considered and disguised PDF bytes fail closed',async()=>{
 const content=read('src/content.js');
 const pattern=eval(content.match(/const POLICY_LINK = (.*);/)[1]);
 assert.ok(pattern.test('KFS'));
 assert.ok(!content.includes('test(u.pathname)) continue;') || !content.includes('\\.pdf($|'));
 const context={URL,TextDecoder,AbortController,setTimeout,clearTimeout,chrome:{tabs:{onUpdated:{addListener(){}}},runtime:{onInstalled:{addListener(){}},onMessage:{addListener(){}}}},
 fetch:async()=>new Response('%PDF-1.7 binary',{headers:{'Content-Type':'text/plain'}})};
 require('node:vm').runInNewContext(read('src/background.js'),context);
 const r=await context.fetchText('https://example.org/kfs','https://example.org/');
 assert.equal(r.ok,false);assert.equal(r.error,'Policy unavailable');
})

test('development probes for ongoing paid terms and fixed duration exceptions',()=>{
 const rows=require('../documents/research/public-dev-2026-12-17.json');
 assert.ok(rows.every(r=>r.l===null&&r.a===null&&r.b===null));
 assert.deepEqual(rows.map(r=>require('../src/policy-engine').analyze(r.t).findings.some(f=>f.category==='auto_debit')),[true,true,false,false]);
})

test('SDG map includes five targets, measures and voluntary privacy boundaries',()=>{
 const s=read('documents/guides/SDG.md');
 for(const target of ['12.8','4.4','10.2','1.4','16.10']) assert.ok(s.includes('| '+target+' '));
 assert.match(s,/anonymous/i);assert.match(s,/false alarms/i);
 for(const f of ['documents/README.md','documents/research/REVIEW-II.md'])assert.ok(read(f).includes('guides/SDG.md'));
})
