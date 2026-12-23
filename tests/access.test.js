const test=require('node:test');
test('Kannada OCR retries an unreliable line once without relaxing confidence',async t=>{
 const {w}=await page(t,'check');
 let attempts=0;
 w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
 w.TrustLensOCRAssets={kan:'test'};
 w.Tesseract={createWorker:async()=>({terminate:async()=>{},setParameters:async()=>{},
  recognize:async()=>{const confidence=++attempts===1?55:95;return {data:{tsv:'ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ'.split(' ').map((s,i)=>[5,1,1,1,1,i,0,0,20,20,confidence,s].join('\t')).join('\n')}};}})};
 const f=new w.File(['x'],'k.png',{type:'image/png'});
 assert.match(await w.TrustLensOCR.read(f,()=>{},'kan'),/ಹಣ/);
 assert.equal(attempts,2);
});
test('Android failed English OCR explains regional retry and keeps the screenshot available',async t=>{
 const {w,$}=await page(t,'check');
 w.TrustLensNative={};
 const photo=$('#photo');
 w.TrustLensOCR.read=async(f,p,lang)=>{if(lang==='eng')throw Error();return 'हर महीने 249 रुपये काटे जाएंगे';};
 Object.defineProperty(photo,'files',{value:[new w.File(['a'],'h.png',{type:'image/png'})]});
 await photo.onchange();
 assert.match($('#ocr-status').textContent,/Screenshot language/);
 assert.doesNotMatch($('#ocr-status').textContent,/Only English text/);
 $('#ocr-language').value='hin';await $('#ocr-language').onchange();
 assert.match($('textarea').value,/249/);
});
test('phone mixed messages keep complete English warnings alongside regional checks',async t=>{
 const {w,$}=await page(t,'check');
 for(const suffix of ['धन्यवाद','ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.']){
   $('textarea').value='Your plan is billed monthly until you cancel. '+suffix;
   $('textarea').dispatchEvent(new w.Event('input'));$('.summary-only button.btn').click();
   assert.match($('.results').textContent,/Warnings found/);
   assert.match($('.results').textContent,/billed monthly/);
   assert.match($('.results').textContent,/Experimental/);
   if(suffix!=='धन्यवाद')assert.match($('.results').textContent,/Recurring payment/);
 }
 $('textarea').value='Your order is ready. धन्यवाद';
 $('textarea').dispatchEvent(new w.Event('input'));$('.summary-only button.btn').click();
 assert.doesNotMatch($('.results').textContent,/No warning found/);
});
test('switching the reading language retains verified warning and OCR safeguards',async t=>{
 const {w,$}=await page(t,'check');
 const photo=$('#photo');
 w.TrustLensOCR.read=async()=> 'आपके खाते से हर महीने 249 रुपये काटे जाएंगे।';
 $('#ocr-language').value='hin';
 Object.defineProperty(photo,'files',{value:[new w.File(['a'],'h.png',{type:'image/png'})]});
 await photo.onchange();$('#verify-ocr').click();$('.summary-only button.btn').click();
 $('#lang').value='hi';$('#lang').dispatchEvent(new w.Event('change'));
 await new Promise(r=>setImmediate(r));
 assert.match($('textarea').value,/249/);
 assert.ok($('#verify-ocr').checked);
 assert.match($('.finding').textContent,/भुगतान/);
 $('textarea').dispatchEvent(new w.Event('input'));$('.summary-only button.btn').click();
 assert.ok(!$('.finding'));assert.equal(w.document.activeElement,$('#verify-ocr'));
});
test('primary check shows verified Hindi, pasted Kannada and local native speech beside the result',async t=>{
 const {w,$}=await page(t,'check');
 const photo=$('#photo'),run=$('.summary-only button.btn');
 w.TrustLensOCR.read=async()=> 'आपके खाते से हर महीने\n249 रुपये काटे जाएंगे।';
 $('#ocr-language').value='hin';
 Object.defineProperty(photo,'files',{value:[new w.File(['a'],'h.png',{type:'image/png'})]});
 await photo.onchange();run.click();assert.ok(!$('.finding'));
 $('#verify-ocr').click();run.click();
 assert.match($('.results').textContent,/Recurring payment/);
 assert.doesNotMatch($('#ocr-status').textContent,/No warning check/);
 assert.equal(w.document.activeElement,$('#check-result'));
 $('.summary-only .row button:last-child').click();
 $('textarea').value='ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.';
 $('textarea').dispatchEvent(new w.Event('input'));run.click();
 assert.equal($('.finding blockquote').lang,'kn');
 let spoken='';
 w.TrustLensNative={cancel(){},getVoices:()=>[{lang:'en-IN',localService:true}],speak:u=>{spoken+=u.text;u.onend();}};
 $('.result-listen').click();assert.match(spoken,/charged again/);assert.doesNotMatch(spoken,/ಪ್ರತಿ/);
 w.TrustLensNative.getVoices=()=>[];$('.result-listen').click();
 assert.match($('.result-status').textContent,/No on-device/);
});
test('Android image can be retried with a different language after failure',async t=>{
 const {w,$}=await page(t,'check');
 const photo=$('#photo'),calls=[];
 w.TrustLensOCR.read=async(f,p,lang)=>{calls.push(lang);throw Error();};
 Object.defineProperty(photo,'files',{value:[new w.File(['a'],'h.png',{type:'image/png'})]});
 await photo.onchange();$('#ocr-language').value='kan';await $('#ocr-language').onchange();
 assert.deepEqual(calls,['eng','kan']);
});
test('literacy reader uses the question language and separates answer choices',async t=>{
 const {w,$}=await page(t,'literacy');
 $('#lang').value='kn';$('#lang').dispatchEvent(new w.Event('change'));
 await new Promise(resolve=>setImmediate(resolve));
 $('#begin').click();
 const heard=[];
 w.SpeechSynthesisUtterance=class {constructor(s){this.text=s;}};
 w.speechSynthesis={getVoices:()=>['kn-IN','en-IN'].map(lang=>({lang,localService:true})),
   cancel(){},speak:u=>{heard.push(u);u.onend();}};
 $('#listen').click();
 assert.equal(heard[0].lang,'en-IN');
 assert.match(heard.map(u=>u.text).join(' '),/total\s+Pay/);
});
test('partial screenshots never announce a clean result and fresh text resets that state',async t=>{
 const {w,$}=await page(t,'check');
 const photo=$('#photo'),run=$('.summary-only button.btn');
 const prose='Your order is ready for collection at the store.';
 Object.defineProperty(photo,'files',{value:[new w.File(['abc'],'demo.png',{type:'image/png'})]});
 w.TrustLensOCR.read=async(f,p,lang,skip)=>{skip();return prose;};
 await photo.onchange(); $('#verify-ocr').click();run.click();
 assert.doesNotMatch($('.results').textContent,/No warning found/i);
 assert.match($('.results h2').textContent,/incomplete/i);
 $('.summary-only .row button:last-child').click();
 $('textarea').value=prose;$('textarea').dispatchEvent(new w.Event('input'));run.click();
 assert.match($('.results h2').textContent,/No warning found/i);
});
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

test('Indic OCR selects local data, permits review and never claims an English scan',async t=>{
 const {w,$}=await page(t,'check');
 w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
 let language,words,confidence=90;
 w.Tesseract={createWorker:async code=>{
   language=code;
   return {setParameters:async()=>{},terminate:async()=>{},recognize:async()=>({data:{
    tsv:words.split(' ').map((s,i)=>[5,1,1,1,s==='ಪಾವತಿ'?2:1,i,0,0,20,20,confidence,s].join('\t')).join('\n')
   }})};
 }};
 Object.assign(w.TrustLensOCRAssets,{hin:'test',kan:'test'});
 Object.defineProperty($('#photo'),'files',{value:[new w.File(['test'],'demo.png',{type:'image/png'})]});
 for(const [code,text] of [['hin','आपके खाते से हर महीने पैसे काटे जाएंगे'],['kan','ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ']]){
   words=text;confidence=90;
   const picker=$('#ocr-language');assert.ok(picker);
   picker.value=code;picker.dispatchEvent(new w.Event('change'));
   await $('#photo').onchange();
   assert.equal(language,code);assert.equal($('#policy-text').value,text);
   assert.ok(!$('#policy-text').disabled);
   assert.match($('#ocr-status').textContent,/English only/);
   $('.summary-only button.btn').click();
   assert.doesNotMatch($('.results').textContent,/No warning found/);
   assert.ok(!$('.finding'));
   if(code==='kan'){
     words='ಪ್ರತಿ ತಿಂಗಳು 249 ರೂಪಾಯಿ ಪಾವತಿ';
     await $('#photo').onchange();
     assert.equal($('#policy-text').value,'ಪ್ರತಿ ತಿಂಗಳು 249 ರೂಪಾಯಿ\nಪಾವತಿ');
   }
   confidence=25;await $('#photo').onchange();
   assert.match($('#ocr-status').textContent,/Could not read screenshot/);
   assert.equal($('#policy-text').value,'');
 }
 await assert.rejects(w.TrustLensOCR.read($('#photo').files[0],()=>{},'unknown'));
});

test('OCR choices mirror the installed models on hosted and standalone pages',async t=>{
 const {w,$}=await page(t,'check');
 const bundled=!!(w.TrustLensOCRAssets.hin&&w.TrustLensOCRAssets.kan);
 assert.ok(bundled,'Both local models must ship');
 for(const code of ['hin','kan']){
   assert.equal(require('../package.json').dependencies['@tesseract.js-data/'+code],'1.0.0');
   assert.ok(w.TrustLensOCRAssets[code].startsWith('H4sI'));
 }
 assert.equal($('#ocr-language').parentElement.hidden,!bundled);
 assert.equal(read('web/index.html').includes('data-indic-ocr="true"'),bundled);
 assert.match(read('web/styles.css'),/\.capture label\[hidden\]/);
 assert.match(read('tools/bundle-ocr.js'),/hin/);
});

test('keep separate amounts in context across scripts, flag uncertain lines and reject only numbers',async t=>{
 const {w}=await page(t,'check');
 w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
 let rows;
 w.Tesseract={createWorker:async()=>({setParameters:async()=>{},terminate:async()=>{},
   recognize:async()=>({data:{tsv:rows.map(([s,c],i)=>[5,1,1,1,i,1,0,0,20,20,c,s].join('\t')).join('\n')}})})};
 const file=new w.File(['abc'],'example.png',{type:'image/png'});
 for(const [code,line] of [['eng','Your subscription renews every month'],['hin','आपके खाते से हर महीने पैसे कटेंगे'],['kan','ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ']]){
   for(const amount of ['₹ 1,249.50','249.00','₹','₹१२९.५०','₹೧೨೯.೫೦']){
     rows=[[line,90],[amount,92],['99.50',12]];
     let incomplete=false;
     const s=await w.TrustLensOCR.read(file,()=>{},code,()=>{incomplete=true});
     assert.equal(s,line+'\n'+amount);
     assert.ok(incomplete);
   }
   rows=[['₹ 1,249.50',99],['249.00',95]];
   await assert.rejects(w.TrustLensOCR.read(file,()=>{},code));
 }
});
test('screenshot review requires confirmation, resets on edits, replacement and clear',async t=>{
 const {w,$}=await page(t,'check');
 const text='Your plan is billed monthly until you cancel.';
 w.TrustLensOCR.read=async(f,p,lang,warn)=>{warn?.();return text;};
 const photo=$('#photo'),ta=$('textarea'),run=$('.summary-only button.btn');
 Object.defineProperty(photo,'files',{value:[new w.File(['abc'],'demo.png',{type:'image/png'})]});
 await photo.onchange();
 assert.match($('#ocr-status').textContent,/incomplete/i);
 assert.match($('#ocr-status').textContent,/amounts.*decimal/i);
 const verify=$('#verify-ocr');
 run.click();assert.ok(!$('.finding'));assert.equal(w.document.activeElement,verify);
 verify.click();run.click();assert.ok($('.finding'));
 ta.value+=' More';ta.dispatchEvent(new w.Event('input'));
 assert.equal(verify.checked,false);run.click();assert.ok(!$('.finding'));
 verify.click();await photo.onchange();assert.equal(verify.checked,false);
 $('.summary-only .row button:last-child').click();
 assert.ok(verify.parentElement.hidden);
 ta.value=text;ta.dispatchEvent(new w.Event('input'));run.click();assert.ok($('.finding'));
});

test('loading announces busy, prevents premature analysis and recovers after a failed read',async t=>{
 const {w,$}=await page(t,'check');
 let fail;
 w.TrustLensOCR.read=(file,progress)=>{progress(35);return new Promise((_,reject)=>{fail=reject;});};
 const photo=$('#photo'),run=$('.summary-only button.btn');
 Object.defineProperty(photo,'files',{value:[new w.File(['abc'],'example.png',{type:'image/png'})]});
 const task=photo.onchange();
 assert.equal($('textarea').getAttribute('aria-busy'),'true');
 assert.ok(run.disabled);assert.match($('#ocr-status').textContent,/35%/);
 fail(Error('offline'));await task;
 assert.equal($('textarea').getAttribute('aria-busy'),'false');
 assert.ok(!run.disabled);assert.match($('#ocr-status').textContent,/Could not read screenshot/);
 assert.ok($('#verify-ocr').parentElement.hidden);
});

test('experimental text check is separate, translated, attributable and never reassuring',async t=>{
 const {w,$}=await page(t,'check');
 const set=s=>{$('textarea').value=s;$('textarea').dispatchEvent(new w.Event('input'));};
 for(const [lang,text,notice] of [['en','हर महीने आपके खाते से पैसे काटे जाएंगे।','Experimental'],
 ['hi','ऋण से ₹500 प्रोसेसिंग फीस काटी जाएगी।','प्रयोग'],['kn','ರದ್ದು ಮಾಡಲು ಶಾಖೆಗೆ ಹೋಗಬೇಕು.','ಪ್ರಾಯೋಗಿಕ']]){
   $('#lang').value=lang;$('#lang').dispatchEvent(new w.Event('change'));
   await new Promise(r=>setImmediate(r));
   assert.ok($('#regional').hidden);
   set(text);
   assert.ok(!$('#regional').hidden);
   $('#regional').click();
   assert.ok($('.results').textContent.includes(notice));
   assert.equal($('.finding .private-source').textContent,text.slice(0,-1));
   assert.ok($('.finding .next-step').textContent.length>10);
   assert.equal(w.document.activeElement,$('.results'));
   set('ಪ್ರತಿ ತಿಂಗಳು ನಿಮ್ಮ ವಿವರ ಬರುತ್ತದೆ.');
   assert.equal($('.results').textContent,'');
   $('#regional').click();
   assert.ok(!$('.finding'));assert.ok($('.results').textContent.includes(notice));
   assert.doesNotMatch($('.results').textContent,/No warning found/i);
   set('Your plan is billed monthly.');assert.ok($('#regional').hidden);
 }
});
test('regional OCR checks require explicit verification and reset after an edit',async t=>{
 const {w,$}=await page(t,'check');
 w.TrustLensOCR.read=async()=> 'ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.';
 const photo=$('#photo');$('#ocr-language').value='kan';
 Object.defineProperty(photo,'files',{value:[new w.File(['a'],'test.png',{type:'image/png'})]});
 await photo.onchange();
 assert.equal($('#verify-ocr').parentElement.hidden,false);
 $('#regional').click();assert.ok(!$('.finding'));assert.equal(w.document.activeElement,$('#verify-ocr'));
 $('#verify-ocr').click();$('#regional').click();assert.equal($('.finding blockquote').lang,'kn');
 $('textarea').dispatchEvent(new w.Event('input'));assert.ok(!$('#verify-ocr').checked);
 $('#regional').click();assert.ok(!$('.finding'));
});

test('landmark names follow interface language and speech omits private regional wording',async t=>{
 const {w,$}=await page(t,'check');
 let spoken='';
 w.SpeechSynthesisUtterance=class {constructor(s){this.text=s}};
 w.speechSynthesis={getVoices:()=>[{lang:'hi-IN',localService:true}],speak:s=>{spoken+=s.text},cancel(){}};
 $('#lang').value='hi';$('#lang').dispatchEvent(new w.Event('change'));await new Promise(r=>setImmediate(r));
 assert.equal($('#lang').getAttribute('aria-label'),'भाषा');
 for(const selector of ['#settings','#nav'])assert.match($(selector).getAttribute('aria-label'),/\p{Script=Devanagari}/u);
 $('textarea').value='हर महीने 875 रुपये काटे जाएंगे।';$('textarea').dispatchEvent(new w.Event('input'));
 $('#regional').click();$('#listen').click();assert.match(spoken,/भुगतान/);assert.doesNotMatch(spoken,/875/);
});
test('Android photo limits appear after bridge injection and survive a language change',async t=>{
 const {w,$}=await page(t,'check');
 assert.match($('#photo-help').textContent,/8 MB/);
 w.prompt=()=>'';
 w.eval(read('android/receive.js'));
 for(const lang of ['en','hi','kn']){
   $('#lang').value=lang;
   $('#lang').dispatchEvent(new w.Event('change'));
   await new Promise(resolve=>setImmediate(resolve));
   assert.match($('#photo-help').textContent,/40 MiB/);
   assert.match($('#photo-help').textContent,/HEIC/);
   assert.match($('#photo').accept,/image\/avif/);
 }
});

test('monthly invoice prompts a review without asserting future charges or hiding OCR uncertainty',async t=>{
 const {w,$}=await page(t,'check');
 const bill='Bill total $42.10 USD\nExample tool (Uninstalled)\n[MONTHLY] Standard $42.10\nAmount due $42.10';
 const run=$('.summary-only button.btn');
 const photo=$('#photo');
 Object.defineProperty(photo,'files',{value:[new w.File(['fixture'],'demo.png',{type:'image/png'})]});
 w.TrustLensOCR.read=async(f,p,l,partial)=>{partial();return bill};
 await photo.onchange();run.click();assert.equal($('.results .next-step'),null);
 $('#verify-ocr').click();run.click();
 assert.match($('.results h2').textContent,/incomplete/i);
 assert.match($('.results .next-step').textContent,/renewal date/i);
 assert.doesNotMatch($('.results .next-step').textContent,/42\.10/);
 $('.summary-only .row button:last-child').click();
 for(const [text,match] of [[bill,true],['Amount due $42.10. Monthly newsletter available.',false],['Your invoice includes no monthly fee. Total $10.',false]]){
  $('textarea').value=text;$('textarea').dispatchEvent(new w.Event('input'));run.click();
  assert.equal(!!$('.results .bill-review'),match);
 }
});
test('switching OCR language retries untouched partial text and protects user corrections',async t=>{
 const {w,$}=await page(t,'check');
 const photo=$('#photo'),picker=$('#ocr-language'),calls=[];
 w.TrustLensOCR.read=async(file,progress,lang,partial)=>{
   calls.push(lang);partial();return lang==='eng'?'You pay monthly.':'You pay monthly. हर महीने 249 रुपये';
 };
 Object.defineProperty(photo,'files',{value:[new w.File(['x'],'demo.png',{type:'image/png'})]});
 await photo.onchange();$('#verify-ocr').click();
 picker.value='mixed';await picker.onchange();
 assert.deepEqual(calls,['eng','mixed']);
 assert.match($('textarea').value,/हर महीने/);
 assert.equal($('#verify-ocr').checked,false);
 $('textarea').value='Corrected text';$('textarea').dispatchEvent(new w.Event('input'));
 picker.value='kan';await picker.onchange();
 assert.equal($('textarea').value,'Corrected text');
 assert.equal(calls.length,2);
});

test('Analyse text accepts a recognised short charge and shows a compact result',async t=>{
 const {w,$}=await page(t,'check');
 const ta=$('textarea'),run=$('.summary-only button.btn');
 ta.value='Charged monthly';run.click();
 assert.ok($('.finding'));
 assert.match($('.result-gist').textContent,/monthly|recurring/i);
 assert.ok($('.result-gist').textContent.split(' ').length<=12);
 const toggle=$('.result-toggle');
 assert.equal(toggle.getAttribute('aria-expanded'),'false');
 toggle.click();assert.equal(toggle.getAttribute('aria-expanded'),'true');
 ta.value='';ta.dispatchEvent(new w.Event('input'));run.click();
 assert.equal($('.result-gist'),null);
 assert.ok($('#check-error').textContent);
});

test('Analyse text separates shopping pressure cues from billing rules and ordinary deadlines',async t=>{
 const {w,$}=await page(t,'check');
 function check(s){
  $('textarea').value=s;$('textarea').dispatchEvent(new w.Event('input'));
  $('.summary-only button.btn').click();
  return $('.result-gist')?.textContent||'';
 }
 assert.match(check('Shop our deals. Offer expires in 12 minutes.'),/time pressure/i);
 assert.match(check('Hurry, only 4 left in stock! Add to cart'),/stock claim/i);
 assert.match(check('Selling fast! Add to cart today.'),/stock claim/i);
 assert.match(check('Your plan is billed monthly until you cancel. Buy now, offer ends soon.'),/recurring/i);
 for(const s of ['Your exam ends in 15 minutes.','We are not selling fast. Add to cart.','The library is in high demand.','Your ticket expires in 15 minutes.'])assert.equal(check(s),'');
});

test('Android share reset cancels unfinished OCR even if the next image cannot decode',async t=>{
 const {w,$}=await page(t,'check'),photo=$('#photo');
 let finish,signal;
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  signal=opts.signal;
  return new Promise(resolve=>{finish=resolve;});
 };
 Object.defineProperty(photo,'files',{value:[new w.File(['x'],'a.png',{type:'image/png'})]});
 const first=photo.onchange();
 photo.dispatchEvent(new w.Event('share-reset'));
 assert.ok(signal.aborted);
 finish('Old subscription billed monthly.');
 await first;
 assert.equal($('textarea').value,'');
 assert.equal($('#verify-ocr').checked,false);
 assert.equal($('.summary-only button.btn').disabled,false);
});
