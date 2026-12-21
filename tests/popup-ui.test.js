const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const read=p=>require('fs').readFileSync(require.resolve('../'+p),'utf8');
async function popup(t,lang='en'){
 const w=new JSDOM(read('popup/popup.html'),{runScripts:'outside-only'}).window;
 t.after(()=>w.close());
 const x={w,$:id=>w.document.getElementById(id)};
 w.TrustLensI18n=require('../src/i18n');
 w.chrome={runtime:{},storage:{local:{get:(d,cb)=>cb({...d,lang}),set:s=>x.saved=s}},tabs:{query:async()=>[{id:1,url:'https://example.test/'}],sendMessage:(id,msg,cb)=>cb(x.state)}};
 w.eval(read('popup/popup.js'));
 await new Promise(r=>setImmediate(r));return x;
}
test('six popup states, one primary action, expandable evidence',async t=>{
 const x=await popup(t);
 for(const [status,label,warn] of [['skip','Not checked'],['loading','Checking'],['completed','Warnings found',true],['completed','No warning found'],['partial','Partly checked'],['failed','Failed']]){
 x.state={active:status!=='skip',grade:{key:'low'},domFindings:warn?[{severity:3,type:'prechecked',title:'Extra',snippet:'insurance fee',detail:'Costs extra'}]:[],policy:{status,findings:[],sources:[]}};
 x.$('rescan').click();await new Promise(r=>setImmediate(r));
 assert.equal(x.$('gradeLabel').textContent,label);
 assert.equal(x.$('scanDetails').open,false);
 assert.equal(x.$('tab-settings').hidden,true);
 if(warn)assert.match(x.$('topWarnings').textContent,/insurance fee.*Uncheck/s);
 }
 x.$('siteOn').value='never';x.$('siteOn').dispatchEvent(new x.w.Event('change'));
 assert.deepEqual([...x.saved.disabledHosts],['example.test']);
});
test('localized controls and focus styles',async t=>{
 for(const l of ['hi','kn']){
 const x=await popup(t,l);
 assert.match(x.$('gradeLabel').textContent,l==='hi'?/[ऀ-ॿ]/:/[ಀ-೿]/);
 assert.equal(x.$('pending').hidden,false);
 assert.ok(x.$('gradeLabel').closest('[role=status]'));
 }
 assert.match(read('popup/popup.css'),/:focus-visible/);
 assert.match(read('popup/popup.css'),/prefers-reduced-motion/);
 assert.match(read('src/content.js'),/aria-label.*tr\('closeDetails'\)/);
});
test('paste rejects unsupported and unreadable text and states what was checked',async t=>{
 const x=await popup(t);x.w.TrustLensPolicy=require('../src/policy-engine');
 const paste=text=>{x.$('pasteBox').value=text;x.$('analyzePaste').click();return x.$('pasteResult').textContent;};
 for(const text of ['abc','x'.repeat(80),'ಪ್ರತಿ ತಿಂಗಳು ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ','हर महीने आपके खाते से राशि काटी जाएगी।'.repeat(3),'Your account will be charged monthly. ನಿಮ್ಮ ಖಾತೆ']){
  assert.match(paste(text),/English text/);
  assert.doesNotMatch(x.$('pasteResult').textContent,/No warning found/);
 }
 assert.match(paste('Your plan is billed monthly.'),/Warnings found/);
 assert.match(paste('The meeting starts at noon in the library.'),/Only the pasted/);
 x.$('pasteBox').dispatchEvent(new x.w.Event('input'));
 assert.equal(x.$('pasteResult').textContent,'');
});

test('popup paste keeps exact regional evidence and complete English sentences',async t=>{
 const x=await popup(t);x.w.TrustLensPolicy=require('../src/policy-engine');x.w.TrustLensRegional=require('../src/regional');
 for(const line of ['Har mahine ₹99 katega','ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ','हर महीने ₹99 काटे जाएंगे']){
   x.$('pasteBox').value=line+'. Your plan is billed monthly until you cancel.';x.$('analyzePaste').click();
   const out=x.$('pasteResult').textContent;
   assert.ok(out.includes(line));assert.match(out,/billed monthly/);assert.match(out,/Experimental/);
 }
});
