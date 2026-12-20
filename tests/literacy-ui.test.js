const {JSDOM}=require('jsdom');
const test=require('node:test'),assert=require('node:assert/strict');
const {sets}=require('../web/literacy');
test('self-guided path hides answers, personalises practice and exports only on request',async t=>{
 const {window:w}=new JSDOM(require('../tools/offline').build(),{url:'file:///app.html#practice',runScripts:'dangerously'});
 w.scrollTo=()=>{};t.after(()=>w.close());
 const $=s=>w.document.querySelector(s);
 await new Promise(r=>setImmediate(r));
 assert.ok($('a[href="#literacy"]'));
 w.location.hash='literacy';
 await new Promise(r=>w.addEventListener('hashchange',r,{once:true}));
 await new Promise(r=>setImmediate(r));
 let download;
 w.HTMLAnchorElement.prototype.click=function(){download=this.href};
 $('#order').value='BA';$('#begin').click();
 $('#record').click();assert.equal(w.document.activeElement,$('input[name=choice]'));
 for(const key of 'BA'){
   for(const [i,q] of sets[key].entries()){
     assert.ok($('main').textContent.includes(q.prompt));
     assert.ok(!$('[data-feedback]')&&!$('#export'));
     assert.ok(!$('main').textContent.includes(q.tip));
     $('input[name=choice][value="'+(key==='B'&&i===0?1-q.action:q.action)+'"]').click();
     $('input[name=why][value="'+q.reason+'"]').click();
     $('#record').click();
   }
   if(key==='B'){
     assert.match($('#recommend').textContent,/Fees/);
     assert.ok(!$('#follow'));
     $('#help-before').value='yes';$('#help-before').dispatchEvent(new w.Event('change'));
     $('#train').click();
     for(let i=0;i<6;i++){
       $('[data-answer]').click();assert.ok($('.practice [role=status]').textContent);
       if(i===5)assert.match($('[data-next]').textContent,/finish practice/i);
       $('[data-next]').click();
     }
     $('#follow').click();
   }
 }
 assert.match($('#gain').textContent,/\+1/);
 assert.equal(download,undefined);
 $('#export').click();
 const data=JSON.parse(decodeURIComponent(download.split(',')[1]));
 assert.equal(data.before.help,'yes');assert.equal(data.after.help,null);
 assert.equal(data.before.score,5);assert.equal(data.after.score,6);
 assert.equal(data.order,'BA');assert.equal(data.gain,1);
 assert.doesNotMatch(download,/email|device|prompt|name|date|phone/i);
 $('#erase').click();assert.ok($('#begin'));assert.ok(!$('#export'));
});
