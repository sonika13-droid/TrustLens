const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
async function page(t,id){
 const {window:w}=new JSDOM(require('../tools/offline').build(),{url:'file:///app.html#'+id,runScripts:'dangerously'});
 w.scrollTo=()=>{};t.after(()=>w.close());
 await new Promise(r=>setImmediate(r));
 return {w,$:s=>w.document.querySelector(s)};
}
test('senior mode, text size and contrast are reversible without storage',async t=>{
 const {w,$}=await page(t,'home');
 $('#senior').click();assert.ok(w.document.body.classList.contains('senior'));
 $('#contrast').click();assert.ok(w.document.body.classList.contains('contrast'));
 $('#size').value='large';$('#size').dispatchEvent(new w.Event('change'));
 assert.equal(w.document.body.dataset.size,'large');
 $('#reset-access').click();assert.ok(!w.document.body.classList.contains('senior'));
});
test('speech only uses local voices and stops',async t=>{
 const {w,$}=await page(t,'money');
 let spoken,stops=0;
 w.SpeechSynthesisUtterance=class {constructor(s){this.text=s;}};
 w.speechSynthesis={getVoices:()=>[{lang:'en-US',localService:false}],speak:s=>spoken=s,cancel:()=>stops++};
 $('#listen').click();assert.equal(spoken,undefined);
 w.speechSynthesis.getVoices=()=>[{lang:'en-IN',localService:true}];
 $('#listen').click();assert.ok(spoken.text.includes('loan'));assert.ok(spoken.voice.localService);
  $('#stop').click();assert.ok(stops);
});
test('language switch translates chrome and selects matching Hindi/Kannada local voice',async t=>{
  const {w,$}=await page(t,'home');
  let spoken;
  w.SpeechSynthesisUtterance=class {constructor(s){this.text=s;}};
  w.speechSynthesis={
    getVoices:()=>[{lang:'en-IN',localService:true},{lang:'hi-IN',localService:true},{lang:'kn-IN',localService:true}],
    speak:s=>spoken=s,cancel:()=>{}
  };
  for(const [lang,expectedNav,expectedVoice] of [['hi','प्रमाण','hi-IN'],['kn','ಪುರಾವೆ','kn-IN']]){
    $('#lang').value=lang;
    $('#lang').dispatchEvent(new w.Event('change'));
    await new Promise(r=>setImmediate(r));
    assert.notEqual($('#listen').textContent,'Read aloud');
    assert.equal($('a[data-route="research"]').textContent,expectedNav);
    spoken=undefined;
    $('#listen').click();
    assert.ok(spoken,'expected speech for '+lang);
    assert.equal(spoken.lang,expectedVoice);
  }
});
test('assessment reports per-topic counts and next practice, retry clears answers',async t=>{
 const {$}=await page(t,'practice');
 for(let n=0;n<6;n++){ $('[data-answer="0"]').click();$('[data-next]').click(); }
 assert.match($('#assessment').textContent,/2 of 6/);
 assert.match($('#assessment').textContent,/0 of 2/);
 assert.ok($('#assessment a[href="#money"]') && $('#assessment button'));
 $('[data-retry]').click();assert.ok(!$('#assessment'));
});
test('screenshot checker includes review, clear and local processing',async t=>{
 const {$}=await page(t,'check');
 assert.ok($('#photo') && $('#photo').accept.includes('image/png') && $('#ocr-status'));
 assert.ok(!$('form'));
});
test('ML trained only on development fixtures abstains on unknown inputs',()=>{
 const model=require('../web/ml.js');
 assert.equal(model.predict('xyzzy qqqqqqq'),null);
 assert.equal(model.predict('You authorize us to debit your bank account automatically every month.').review,true);
 const report=JSON.parse(read('web/ml-results.json'));
 assert.equal(report.train,129);assert.equal(report.samples,30);
 for(const m of report.methods)assert.equal(m.tp+m.tn+m.fp+m.fn,30);
});
test('installable manifest and offline cache exclude private APIs',()=>{
 const manifest=JSON.parse(read('web/manifest.webmanifest'));
 assert.equal(manifest.display,'standalone');
 for(const size of [192,512]){
 const f=manifest.icons.find(i=>i.sizes===size+'x'+size).src;
 assert.equal(fs.readFileSync(path.join(__dirname,'../web',f)).readUInt32BE(16),size);
 }
 const sw=read('web/sw.js');assert.ok(!sw.includes('/api/sites')&&!sw.includes('/api/reports'));
 assert.match(sw,/simulators.js/);
});
test('low-confidence OCR cannot display a clean result even for long plausible text',async t=>{
 const {w,$}=await page(t,'check');
 w.createImageBitmap=async()=>({width:400,height:120,close(){}});
 w.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},drawImage(){}});
 w.URL.createObjectURL=()=>'blob:test';
 w.URL.revokeObjectURL=()=>{};
 let ended=false;
 w.Tesseract={createWorker:async()=>({setParameters:async()=>{},terminate:async()=>{ended=true;},
   recognize:async()=>({data:{confidence:52,text:'We charge the annual renewal price to your account.'}})})};
 Object.defineProperty($('#photo'),'files',{value:[new w.File(['abc'],'demo.png',{type:'image/png'})]});
 await $('#photo').onchange();
 assert.ok(ended);
 assert.match($('#ocr-status').textContent,/Could not read screenshot/);
 assert.equal($('textarea').value,'');
 assert.equal($('.results').textContent,'');
});

test('unsupported or unreadable wording cannot produce a clean result',async t=>{
 const {w,$}=await page(t,'check');
 for(const s of ['ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತ','आपके खाते से राशि ली जाएगी','xxxxxxxxxxxxxxxxxx','El precio se renueva cada mes']){
   $('textarea').value=s;
   $('.summary-only button.btn').click();
   assert.match($('.results').textContent,/English only/);
 }
});
test('OCR prepares images in a worker and reports progress',()=>{
 assert.ok(read('web/ocr.js').includes('new OffscreenCanvas'));
 assert.ok(read('web/ocr.js').includes('new Worker'));
 assert.ok(read('web/ocr.js').includes('logger'));
});

test('accessible mobile controls keep route, draft and focus',async t=>{
 const {w,$}=await page(t,'check'),d=w.document;
 const field=$('#policy-text');
 field.value='Draft';$('.skip').click();
 await new Promise(r=>w.setTimeout(r,10));
 assert.equal(w.location.hash,'#check');assert.equal(d.activeElement,$('main'));
 assert.equal($('#policy-text').value,'Draft');
 $('#access').click();assert.equal(d.activeElement,$('#senior'));
 $('#senior').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 assert.ok($('#settings').hidden);assert.equal(d.activeElement,$('#access'));
 $('.summary-only button.btn').click();
 assert.equal(d.activeElement,field);assert.equal(field.getAttribute('aria-invalid'),'true');
 assert.ok(d.getElementById(field.getAttribute('aria-describedby')).textContent.includes('sentence'));
 field.dispatchEvent(new w.Event('input'));assert.ok(!field.hasAttribute('aria-invalid'));
 assert.ok(d.getElementById($('#photo').getAttribute('aria-describedby')));
});
