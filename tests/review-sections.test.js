const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
// Review sections, cookie guidance and bilingual read-along in the web and Android checker.
async function page(t,{android=false}={}){
 const {window:w}=new JSDOM(require('../tools/offline').build({android}),{url:'file:///app.html#check',runScripts:'dangerously',pretendToBeVisual:true});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};t.after(()=>w.close());
 await new Promise(r=>setImmediate(r));
 return {w,$:s=>w.document.querySelector(s),$$:s=>[...w.document.querySelectorAll(s)]};
}
const analyse=(w,$,text)=>{
 const ta=$('textarea');ta.value=text;ta.dispatchEvent(new w.Event('input'));
 $('.summary-only .row button.btn').click();
};
const choose=(w,$,value)=>{const s=$('.section-choice select');s.value=value;s.dispatchEvent(new w.Event('change'));};
test('results offer topic sections and cookie settings without losing the three-reason overview',async t=>{
 const {w,$,$$}=await page(t);
 analyse(w,$,'Your plan is billed monthly until you cancel. All fees are non-refundable. We may share your contacts with partners. We use cookies for advertising.');
 const values=$$('.section-choice option').map(o=>o.value);
 assert.deepEqual(values,['','money','refunds','data','cookies']);
 assert.equal($$('.results > .finding').length,3);
 assert.ok($('.speech-tools button'),'reader control');
 choose(w,$,'refunds');
 assert.ok($$('.results > .finding').every(f=>f.hidden));
 assert.match($('.results .sections').textContent,/refund/i);
 assert.doesNotMatch($('.results .sections').textContent,/contacts/);
 choose(w,$,'cookies');
 assert.match($('.results .sections').textContent,/advertising/);
 assert.match($('.results .sections').textContent,/No reject or settings option/);
 choose(w,$,'');
 assert.ok($$('.results > .finding').every(f=>!f.hidden));
 assert.equal($('.results .sections').textContent,'');
});
test('cookie sample names the visible reject option and does not claim consent changes',async t=>{
 const {w,$,$$}=await page(t);
 $$('.summary-only .row button').find(b=>/cookie notice sample/i.test(b.textContent)).click();
 assert.equal($('.section-choice select').value,'cookies');
 const text=$('.results .sections').textContent;
 assert.match(text,/Choose “Reject all”/);
 assert.match(text,/advertising/);
 assert.match(text,/13 months/);
 assert.match(text,/does not change your consent/);
 assert.match(text,/Accept all · Reject all · Manage preferences/);
});
test('separate documents in one paste become their own review sections',async t=>{
 const {w,$,$$}=await page(t);
 analyse(w,$,'Terms of Service\nAll fees are non-refundable under any circumstances.\nSee our privacy policy for details.\n\nPrivacy Policy\nWe may sell your personal data to advertisers.');
 assert.deepEqual($$('.section-choice optgroup')[0].label,'Documents');
 const docs=$$('.section-choice optgroup:first-of-type option').map(o=>o.textContent);
 assert.deepEqual(docs,['Terms & Conditions','Privacy Policy']);
 choose(w,$,'part-1');
 assert.match($('.results .sections').textContent,/sell/i);
 assert.doesNotMatch($('.results .sections').textContent,/refund/i);
 choose(w,$,'part-0');
 assert.match($('.results .sections').textContent,/refund/i);
});
test('switching to Hindi keeps the text, result and chosen section, then reads with highlighting',async t=>{
 const {w,$,$$}=await page(t);
 const spoken=[];
 w.SpeechSynthesisUtterance=class {constructor(s){this.text=s;}};
 w.speechSynthesis={getVoices:()=>[{lang:'en-IN',name:'English',localService:true},{lang:'hi-IN',name:'Hindi',localService:true}],
   speak:u=>spoken.push(u),cancel(){},addEventListener(){}};
 const text='Your plan is billed monthly until you cancel. All fees are non-refundable.';
 analyse(w,$,text);
 choose(w,$,'money');
 $('.speech-tools [data-switch="hi"]').click();
 await new Promise(r=>setTimeout(r,5));
 assert.equal(w.document.documentElement.lang,'hi');
 assert.equal($('textarea').value,text);
 assert.equal($('.section-choice select').value,'money');
 assert.ok($('.speech-tools [data-switch="en"]'));
 const play=$('.speech-tools > span > button');
 assert.equal(play.textContent,'सुनें');
 play.click();
 const u=spoken.at(-1);
 assert.equal(u.lang,'hi-IN');
 assert.match(u.text,/\p{Script=Devanagari}/u);
 u.onstart();
 const word=u.text.split(/\s+/)[1];
 u.onboundary({name:'word',charIndex:u.text.indexOf(word)});
 assert.equal($('.speech-tools mark').textContent,word);
});
test('regional checks offer read-aloud and keep the evidence first for screen readers',async t=>{
 const {w,$}=await page(t);
 const ta=$('textarea');ta.value='हर महीने 249 रुपये काटे जाएंगे।';ta.dispatchEvent(new w.Event('input'));
 $('#regional').click();
 assert.ok($('.results .speech-tools'));
 assert.equal($('.finding blockquote').textContent,'हर महीने 249 रुपये काटे जाएंगे');
});

test('Hinglish uses the partial regional checker and preserves exact evidence',async t=>{
 const {w,$}=await page(t);
 analyse(w,$,'Har mahine ₹249 automatically katega.');
 assert.match($('.results').textContent,/Hinglish/);
 assert.equal($('.finding blockquote').textContent,'Har mahine ₹249 automatically katega');
 analyse(w,$,'Har mahine ₹249 nahi katega.');
 assert.doesNotMatch($('.results').textContent,/No warning found|Recurring payment/);
});
