// Controlled TSV and UI tests. Real model scores come from tools/ocr-eval.js.
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
function setup(t,results){
 const {window:w}=new JSDOM('',{runScripts:'outside-only',url:'file:///test.html'});
 t.after(()=>w.close());
 w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
 w.TrustLensOCRAssets={lang:'test',hin:'test',kan:'test'};
 const langs=[],psms=[];
 let stops=0;
 w.Tesseract={createWorker:async lang=>{
   langs.push(lang);
   return {setParameters:async o=>psms.push(o.tessedit_pageseg_mode),terminate:async()=>stops++,
   recognize:async()=>{const rows=results.shift()||[];
     return {data:{text:rows.map(r=>r[0]).join('\n'),tsv:rows.map(([s,c,y,id,x=12],i)=>[5,1,1,1,id??i,1,x,y,140,14,c,s].join('\t')).join('\n')}}}};
 }};
 w.eval(fs.readFileSync('web/ocr.js','utf8'));
 const file=new w.File(['x'],'f.png',{type:'image/png'});
 return {w,langs,psms,stops:()=>stops,read:(opts,lang='eng')=>w.TrustLensOCR.read(file,()=>{},lang,()=>{},opts)};
}
const line=['Your plan is billed monthly.',96,40];
test('short labels survive in reading order, raw amounts and low confidence remain inspectable',async t=>{
 const rows=[line,['Order summary',90,8],['₹ 89.10',21,80]];
 const {read}=setup(t,[rows,rows,rows]);let r;
 const text=await read({review:data=>r=data});
 assert.equal(text,'Order summary\n'+line[0]);
 assert.match(r.passes[0].raw,/₹ 89.10/);
 assert.equal(r.passes[0].words.find(w=>w.y===80).confidence,21);
 assert.ok(r.uncertain.some(x=>x.text==='₹ 89.10'));
});
test('mixed runs only the three packaged languages and retains distinct script lines',async t=>{
 const rows=[line,['हर महीने पैसे काटे जाएंगे',90,65],['ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ',90,98]];
 const {read,langs}=setup(t,[rows,rows]);
 const s=await read({},'mixed');
 assert.equal(s,rows.map(r=>r[0]).join('\n'));assert.equal(langs.join('+'),'eng+hin+kan');
});
test('pre-cancelled work does not start Tesseract',async t=>{
 const {w,read,langs}=setup(t,[[line]]);
 const c=new w.AbortController();c.abort();
 await assert.rejects(read({signal:c.signal}),{name:'AbortError'});assert.equal(langs.length,0);
});
test('conflicting prices are withheld from analysis and candidates are shown',async t=>{
 const {read}=setup(t,[[line,['240.00',91,80]],[line,['249.00',97,80]],[['249.00',97,80]]]);
 let report;
 const s=await read({review:r=>report=r});
 assert.doesNotMatch(s,/\d/);assert.ok(report.uncertain.some(x=>x.conflict));
 assert.match(JSON.stringify(report),/249\.00/);
});

test('cancel in flight stops the worker and suppresses late results',async t=>{
 const {read,w,stops}=setup(t,[]);
 let start;const ready=new Promise(r=>start=r);
 const original=w.Tesseract.createWorker;
 w.Tesseract.createWorker=async lang=>({...await original(lang),recognize:async()=>{start();return new Promise(()=>{});}});
 const c=new w.AbortController();const task=read({signal:c.signal});
 await ready;c.abort();await assert.rejects(task,{name:'AbortError'});assert.equal(stops(),1);
});
test('mixed review shows uncertainty, raw readings and cancel, then forgets the photo',async t=>{
 const w=new JSDOM(require('../tools/offline').build(),{url:'file:///check.html#check',runScripts:'dangerously'}).window;
 t.after(()=>w.close());w.scrollTo=()=>{};await new Promise(r=>setImmediate(r));
 const $=s=>w.document.querySelector(s);
 const photo=$('#photo');Object.defineProperty(photo,'files',{value:[new w.File(['x'],'bill.png',{type:'image/png'})]});
 assert.ok($('#ocr-language option[value="mixed"]'));
 $('#ocr-language').value='mixed';
 assert.equal($('#ocr-threshold').checked,false);
 $('#ocr-threshold').click();
 let signal;
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
   signal=opts.signal;assert.equal(opts.threshold,true);
   return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error())));
 };
 const task=photo.onchange();assert.equal($('#ocr-cancel').hidden,false);
 $('#ocr-cancel').click();await task;assert.ok(signal.aborted);assert.equal($('textarea').disabled,false);
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
   warn();opts.review({passes:[{mode:'block',raw:'raw 29.00',words:[],rows:[{text:'INR 125.00',confidence:96}]}],
     uncertain:[{text:'29.00',alternatives:['2.90'],conflict:true,withheld:true,x:0,y:0,w:10,h:10}]});
   return 'Your plan is billed monthly. धन्यवाद';
 };
 await photo.onchange();
 assert.match($('#ocr-review-log').textContent,/INR 125/);
 assert.match($('#ocr-review-log').textContent,/raw 29\.00/);
 assert.match($('#ocr-review-log').textContent,/2\.90/);
 $('.summary-only button.btn').click();assert.ok(!$('.finding'));
 $('#verify-ocr').click();$('.summary-only button.btn').click();assert.ok($('.finding'));
 $('.summary-only .row button:last-child').click();
 assert.equal($('#ocr-review-log').textContent,'');
});
test('long noisy reviews stay compact, prioritise conflicts and keep the crop beside its row',async t=>{
 const w=new JSDOM(require('../tools/offline').build(),{url:'file:///check.html#check',runScripts:'dangerously'}).window;
 t.after(()=>w.close());w.scrollTo=()=>{};await new Promise(r=>setImmediate(r));
 const $=s=>w.document.querySelector(s),photo=$('#photo'),log=$('#ocr-review-log');
 Object.defineProperty(photo,'files',{value:[new w.File(['x'],'demo.png',{type:'image/png'})]});
 const noise=Array.from({length:23},(_,i)=>({text:'### xx '+i,withheld:true,x:5,y:i,w:60,h:10}));
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  warn();opts.review({passes:[],uncertain:[...noise,{...noise[0],text:'29.00',conflict:true,alternatives:['2.90']}]});
  return 'A fictional monthly plan.';
 };
 await photo.onchange();
 assert.ok($('#ocr-status').textContent.length<90);
 assert.ok($('#photo-help').closest('details:not([open])'));
 assert.ok(log.closest('details:not([open])'));
 const group=log.querySelector('details.ocr-lines');
 assert.ok(group && !group.open);
 assert.match(group.querySelector('summary').textContent,/23/);
 assert.equal(group.querySelectorAll('button').length,23);
 assert.match(log.firstElementChild.textContent,/crop/i);
 assert.match(log.querySelector(':scope > p').textContent,/29\.00.*2\.90/);
 assert.equal($('#verify-ocr').checked,false);
 assert.equal($('textarea').value,'A fictional monthly plan.');
 group.open=true;
 w.createImageBitmap=async()=>({height:200,width:100,close(){}});
 w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){},strokeRect(){}});
 const button=group.querySelector('button');button.click();await new Promise(r=>setImmediate(r));
 assert.ok(button.parentElement.contains(log.querySelector('canvas:not([hidden])')));
});

test('a selected region is read locally and needs fresh confirmation',async t=>{
 const w=new JSDOM(require('../tools/offline').build(),{url:'file:///check.html#check',runScripts:'dangerously'}).window;
 t.after(()=>w.close());w.scrollTo=()=>{};await new Promise(r=>setImmediate(r));
 const $=s=>w.document.querySelector(s),photo=$('#photo');
 Object.defineProperty(photo,'files',{value:[new w.File(['x'],'demo.png',{type:'image/png'})]});
 let reads=0,size;
 w.createImageBitmap=async()=>({width:1000,height:800,close(){}});
 w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){},fillRect(){},strokeRect(){}});
 w.HTMLCanvasElement.prototype.toBlob=function(done){size=[this.width,this.height];done(new w.Blob(['x'],{type:'image/png'}))};
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  reads++;warn();opts.review({passes:[],uncertain:[{text:'?',withheld:true}]});
  return reads===1?'Unclear words here':'Your plan is billed monthly.';
 };
 await photo.onchange();$('#verify-ocr').click();
 const area=$('#ocr-crop');assert.ok(area);area.open=true;
 await new Promise(r=>w.setTimeout(r,20));
 const top=$('#crop-top');top.value='25';top.dispatchEvent(new w.Event('input'));
 $('#read-area').click();await new Promise(r=>w.setTimeout(r,20));
 assert.deepEqual(size,[1000,600]);assert.equal(reads,2);
 assert.equal($('#verify-ocr').checked,false);assert.equal($('textarea').value,'Your plan is billed monthly.');
 assert.ok(!$('.finding'));
});

test('itemised English receipts need no prose, but still need readable labels and amounts',async t=>{
 const rows=[['Corner Store',96,8],['Subtotal 21.00',96,40],['Tax 1.05',96,65],['Total 22.05',96,90]];
 const s=await setup(t,[rows]).read({});
 assert.equal(s,rows.map(a=>a[0]).join('\n'));
 assert.ok(require('../src/i18n').readableEnglish(s));
 for(const bad of [rows.slice(1).map(([v,c,y])=>[v.split(' ')[1],c,y]),[rows[0],rows[3]],[['Tax Total Store',96,20]]]){
  await assert.rejects(setup(t,[bad]).read({}),/Unreliable/);
  assert.equal(require('../src/i18n').readableEnglish(bad.map(a=>a[0]).join('\n')),false);
 }
});

test('weak receipt photos get a lighting retry, conflicting totals stay out',async t=>{
 const raw=[['Your Retail Store',92,5],['Subtotal 10.00',65,30],['Tax 1.00',64,55],['Total 17.00',64,80]];
 const clear=[raw[0],['Subtotal 10.00',96,30],['Tax 1.00',97,55],['Total 11.00',96,80]];
 let result;
 const s=await setup(t,[raw,clear]).read({review:r=>result=r});
 assert.ok(result.passes.some(x=>x.mode.startsWith('lighting')));
 assert.ok(s.includes('10.00')&&s.includes('1.00'));
 assert.ok(!s.includes('17.00')&&!s.includes('11.00'));
 assert.ok(result.uncertain.some(r=>r.conflict&&r.withheld));
});

test('shadow retry preserves a repeated price without accepting inconsistent item digits',async t=>{
 const raw=[['Shop name',95,5],['n 7 Lamp $19.00',62,30],['Tax $1.00',62,60],['Total $20.00',64,90]];
 const clean=[raw[0],['1 Lamp $19.00',96,30],['Tax $1.00',96,60],['Total $20.00',96,90]];
 let result;
 const s=await setup(t,[raw,clean]).read({review:r=>result=r});
 assert.ok(s.includes('$19.00')&&!s.includes('Lamp'));
 assert.ok(result.uncertain.some(r=>r.conflict&&r.withheld));
});

test('a photo with confirmed currency lines and a tax label remains editable without a legible total',async t=>{
 const rows=[['Example Store',94,10],['$42.00',96,40],['$5.00',95,65],['Tax $3.00',98,90]];
 const draft=await setup(t,[rows]).read({});
 assert.ok(require('../src/i18n').readableEnglish(draft));
 assert.ok(!draft.includes('50.00'));
});

test('detected pages can be straightened individually, restored and verified again',async t=>{
 const w=new JSDOM(require('../tools/offline').build(),{url:'file:///check.html#check',runScripts:'dangerously'}).window;
 t.after(()=>w.close());w.scrollTo=()=>{};await new Promise(r=>setImmediate(r));
 const $=s=>w.document.querySelector(s),photo=$('#photo');
 const original=new w.File(['x'],'demo.png',{type:'image/png'});
 Object.defineProperty(photo,'files',{value:[original]});
 let chosen;
 const pages=[[[.1,.1],[.4,.1],[.4,.8],[.1,.9]],[[.5,.1],[.8,.1],[.9,.8],[.5,.8]]];
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  opts.review({passes:[],uncertain:[],pages:f===original?pages:[]});
  return f===original?'Original readable draft':'Second sheet draft';
 };
 w.TrustLensOCR.straighten=async(f,q)=>{assert.equal(f,original);chosen=q;return new w.Blob(['abc'],{type:'image/png'})};
 await photo.onchange();$('#verify-ocr').click();
 assert.ok($('#straighten-2'));assert.equal(chosen,undefined);
 $('#straighten-2').click();await new Promise(r=>setImmediate(r));
 assert.match($('#original-draft').textContent,/Original readable draft/);
 assert.ok(!$('#original-draft').open);
 assert.equal(chosen,pages[1]);assert.equal($('textarea').value,'Second sheet draft');
 assert.equal($('#verify-ocr').checked,false);
 $('#restore-photo').click();await new Promise(r=>setImmediate(r));
 assert.equal($('textarea').value,'Original readable draft');
 assert.equal($('#verify-ocr').checked,false);
 $('textarea').value='Manually edited amount 249';
 $('textarea').dispatchEvent(new w.Event('input'));
 let noticeVisible=false;$('#ocr-status').scrollIntoView=()=>{noticeVisible=true;};
 $('textarea').value='Items 2.95 2.95 Total 5.90';
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  opts.review({passes:[],uncertain:[],pages:[]});
  return 'Items 2.95 Total 5.90';
 };
 $('#straighten-2').click();await new Promise(r=>setImmediate(r));
 assert.match($('#ocr-status').textContent,/missing or changed/i);
 assert.equal($('#verify-ocr').checked,false);
 assert.equal($('textarea').value,'Items 2.95 Total 5.90');
 $('#restore-photo').click();
 assert.equal($('textarea').value,'Items 2.95 2.95 Total 5.90');
 $('textarea').value='Original total 39.50';
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>{
  opts.review({passes:[],uncertain:[],pages:[]});
  return 'Receipt without any readable amounts';
 };
 $('#straighten-2').click();await new Promise(r=>setImmediate(r));
 assert.equal($('textarea').value,'Original total 39.50');
 assert.match($('#ocr-status').textContent,/no decimal amounts/i);
 assert.ok(noticeVisible);
 assert.equal($('#verify-ocr').checked,false);
 $('#restore-photo').click();
 $('textarea').value='Manually edited amount 249';
 w.TrustLensOCR.read=async()=>{throw Error('Unreadable')};
 $('#straighten-1').click();await new Promise(r=>setImmediate(r));
 assert.equal($('textarea').value,'Manually edited amount 249');
 assert.match($('#ocr-status').textContent,/original draft/i);
 assert.equal($('#ocr-review-log').dataset.fallback,'original');
 assert.ok(!$('.finding'));
 assert.ok($('#restore-photo'));
 $('#restore-photo').click();
 assert.equal($('textarea').value,'Manually edited amount 249');
 assert.equal($('#verify-ocr').checked,false);
 w.TrustLensOCR.read=async(f,p,l,warn,opts)=>new Promise((resolve,reject)=>{
  opts.signal.addEventListener('abort',()=>reject(Error('Cancelled')));
 });
 $('#straighten-1').click();await new Promise(r=>setImmediate(r));
 $('#ocr-cancel').click();await new Promise(r=>setImmediate(r));
 assert.equal($('textarea').value,'Manually edited amount 249');
 assert.equal($('#verify-ocr').checked,false);
});

test('two receipt passes agree on a small price despite an unclear label, never on different prices',async t=>{
 const sample=(label,value)=>[line,['Total',96,70],['Milk',40,100,4],[value,95,100,4,200],
   [label,45,130,5],['2.40',94,130,5,200],['Tax',42,160,6],['1.25',45,160,6,200]];
 const draft=await setup(t,[sample('Tea','4.85'),sample('Te','4.65')]).read({});
 assert.ok(draft.split('\n').includes('2.40'));
 assert.doesNotMatch(draft,/4[.]85|4[.]65|1[.]25/);
});

test('independently repeated shopping prices and countdowns survive noisy lines',async t=>{
 const rows=[line,['Add to cart',96,65],['Rating',30,100,4],['$48.70',97,100,4,200],
  ['Offer ends in',96,135],['01:24:35',95,165],['Offer',95,200],['00:74:11',96,230]];
 const text=await setup(t,[rows,rows]).read({});
 assert.ok(text.includes('$48.70'));
 assert.ok(text.includes('01:24:35'));
 assert.doesNotMatch(text,/00:74:11/);
});

test('boxed countdown detector locates four aligned cells, never invents separators',()=>{
 const src=fs.readFileSync('web/ocr.js','utf8');
 const detect=Function(src.slice(src.indexOf('function timerCells('),src.indexOf('async function prepare('))+';return timerCells')();
 const width=260,height=100,p=new Uint8ClampedArray(width*height*4);
 const box=(x,w)=>{for(let y=20;y<74;y++)for(let i=x;i<x+w;i++)p.fill(255,(y*width+i)*4,(y*width+i+1)*4)};
 for(let i=0;i<3;i++)box(30+46*i,40);
 assert.equal(detect(p,width,height),null);
 box(168,40);box(0,15);box(230,15);
 assert.equal(detect(p,width,height).length,4);
});

test('decimal rescue needs two independent exact crops and unchanged digits',()=>{
 const src=fs.readFileSync('web/ocr.js','utf8');
 const verify=Function(src.slice(src.indexOf('function confirmedDecimal('),src.indexOf('function currencyToken('))+';return confirmedDecimal')();
 const price={text:'$46.70',confidence:95},whole={text:'$4670',confidence:86};
 const ok=[[price],[price]];
 assert.equal(verify(price,[whole,price],ok),'$46.70');
 assert.ok(!verify(price,[whole,price],[[price],[whole]]));
 assert.ok(!verify(price,[whole,price,{text:'$46.71'}],ok));
 assert.ok(!verify(price,[whole,price],[[price],[{...price,confidence:62}]]));
});
