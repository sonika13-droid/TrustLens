const test=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const html=require('../tools/offline').build();
async function open(t,route){
  const {window:w}=new JSDOM(html,{url:'file:///TrustLens.html#'+route,runScripts:'dangerously'});
  t.after(()=>w.close());
  await new Promise(r=>setImmediate(r));
  const $=s=>w.document.querySelector(s);
  const click=id=>$('[data-act="'+id+'"]').click();
  const set=(id,v)=>{const el=$('#'+id); el.value=v;el.dispatchEvent(new w.Event('input'));};
  return {$,click,set,w};
}
test('money comparison distinguishes repayment gap and removable extra',async t=>{
  const {$,click,set}=await open(t,'money');
  const value=id=>$('#'+id).textContent;
  assert.equal(value('received'),'₹8,301');
  assert.equal(value('gap'),'₹3,699');
  assert.equal(value('avoidable'),'₹499');
  $('#cover').click();
  assert.equal(value('received'),'₹8,800');
  assert.equal(value('gap'),'₹3,200');
  assert.equal(value('avoidable'),'₹0');
  set('fee',0); set('extra',0);
  assert.equal(value('gap'),'₹0');
  click('reset');
  assert.equal(value('gap'),'₹3,699');
  set('principal',20000);
  assert.equal(value('received'),'₹18,301');
  assert.equal(value('repayment'),'₹22,000');
});
test('recurring costs scale and stop at zero paid cycles',async t=>{
  const {$,set}=await open(t,'money');
  set('monthly',149);set('cycles',12);
  assert.equal($('#renewal-total').textContent,'₹1,788');
  set('cycles',0);
  assert.equal($('#renewal-total').textContent,'₹0');
});
test('practice checkout changes total, gives feedback and resets',async t=>{
  const {$,click}=await open(t,'traps');
  assert.equal($('#cart-total').textContent,'₹690');
  click('buy');
  assert.match($('.debrief').textContent,/₹90/);
  click('retry');$('#bag-extra').click();
  assert.equal($('#cart-total').textContent,'₹600');
  click('buy');
  assert.match($('.debrief').textContent,/₹600/);
});
test('six simulated decisions can be completed and replayed without a real transaction',async t=>{
  const {$,click}=await open(t,'traps');
  for(const actions of [['buy'],['wait','reload','pause'],['start'],['compare'],['cancel','confirm'],['deny']]){
    for(const a of actions) click(a);
    assert.ok($('.debrief').textContent.length>30);
    click('next');
  }
  assert.ok($('#recap'));
  click('restart');
  assert.ok($('#bag-extra').checked);
  assert.ok(!$('form') && !$('input[type="text"]'));
});
test('both simulator pages work in Hindi and Kannada',async t=>{
  for(const route of ['money','traps']){
    const {$,w}=await open(t,route);
    for(const [lang,script] of [['hi',/[\u0900-\u097F]/],['kn',/[\u0C80-\u0CFF]/]]){
      $('#lang').value=lang; $('#lang').dispatchEvent(new w.Event('change'));
      await new Promise(r=>setImmediate(r));
      assert.match($('main h1').textContent,script);
      assert.match($('.sim').textContent,script);
    }
  }
});