const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const read=p=>require('node:fs').readFileSync(require.resolve('../'+p),'utf8');
test('mobile results prioritize one action and three reasons without risk grades',async t=>{
 const {window:w}=new JSDOM(read('web/index.html'),{url:'https://example.test/#check',runScripts:'outside-only'});
 t.after(()=>w.close());w.scrollTo=()=>{};
 for(const p of ['src/i18n.js','src/policy-engine.js','web/app.js'])w.eval(read(p));
 await new Promise(r=>setImmediate(r));
 const d=w.document,buttons=d.querySelectorAll('.summary-only button.btn');
 buttons[1].click();
 const out=d.querySelector('.results');
 assert.equal(out.querySelectorAll('.next-step').length,1);
 assert.equal(out.querySelectorAll(':scope > .finding').length,3);
 assert.ok(out.querySelector('details:not([open]) .finding'));
 assert.equal(d.activeElement,out);
 d.querySelector('textarea').value='The meeting starts at noon in the library.';buttons[0].click();
 assert.match(out.textContent,/No warning found/);
 assert.match(out.textContent,/Only the English text/);
 assert.doesNotMatch(out.textContent,/Low risk|0 flagged/);
 assert.ok(!read('popup/popup.js').includes('I18n.grade('));
});
test('route slides use a gentler 380ms duration in both directions',()=>{
 assert.equal((read('web/styles.css').match(/animation:slide-(?:next|back) 380ms/g)||[]).length,2);
});
