const test = require('node:test');
const assert = require('node:assert/strict');
const read = p => require('node:fs').readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const content = read('src/content.js'), popup = read('popup/popup.js'), web = read('web/app.js');
test('unchecked, failed and partial checkbox reports omit score', () => {
  const payload = Function('chrome',popup.slice(popup.indexOf('const HOST_OK'),popup.indexOf('function updateShare'))+';return buildPayload')({runtime:{getManifest:()=>({version:'1'})}});
  for (const status of ['unchecked','failed','partial','loading','completed']) {
    const p=payload({active:true,host:'demo.example',domFindings:[{type:'prechecked'}],policy:{status,findings:[],score:0}});
    assert.equal('policyScore' in p,status==='completed');
  }
  assert.match(popup,/Policy unavailable/);
  assert.match(content,/partial/);
});

test('policy output uses evidence, consequence, action and caution',()=>{
  const f=require('../src/policy-engine').analyze('We access your contact list and call logs.').findings[0];
  assert.ok(f.matched && f.plain && f.tip);
  for(const ui of [popup,web,content]) assert.ok(ui.includes('f.matched'));
  assert.ok(!popup.includes('f.probability'));
  assert.equal(require('../src/i18n').t('en','noPol'),'No warning found. Check fees, renewal and cancellation yourself.');
});

test('demo and web explain language coverage and phone route',()=>{
  for(const s of [web, read('demo/loan-app.html')]) {
    assert.ok(s.includes('English only') && s.includes('awaiting native review'));
    assert.ok(/phone-only/i.test(s) && /facilitator/i.test(s));
  }
});

test('guard confirms once, warns again and rejects changed risk',()=>{
  const doc=new (require('jsdom').JSDOM)('<button>Agree</button><button>Pay</button>').window.document;
  const buttons=doc.querySelectorAll('button');
  let clicks=0, prompts=0, confirm;
  buttons.forEach(b=>b.onclick=()=>clicks++);
  const state={domFindings:[{severity:3,type:'fee'}],policy:{findings:[]}};
  const guard=Function('state','overlay',`const active=true,settings={guard:true},pageScore=()=>80,domT=f=>f.type;
    ${content.slice(content.indexOf('const COMMIT'),content.indexOf('function start()'))}
    return onGuardClick;`)(state,{showGuard:(_,go)=>{prompts++;confirm=go;}});
  const act=target=>guard({target,isTrusted:true,preventDefault(){},stopImmediatePropagation(){}});
  act(buttons[0]); confirm(); act(buttons[1]);
  assert.equal(prompts,2); confirm(); confirm(); assert.equal(clicks,2);
  act(buttons[0]); state.domFindings[0].type='renew'; confirm(); assert.equal(clicks,2);
});
test('guard restores focus and cycles tab',()=>{
  const dialog=content.slice(content.indexOf('function showGuard'),content.indexOf('return {\n      showGuard'));
  assert.ok(dialog.includes('trigger.focus') && dialog.includes("'Tab'"));
});
test('pilot cannot upload reports or claim distinct reporters',()=>{
  assert.ok(!popup.includes('/api/reports'));
  for(const s of [web,read('documents/SETUP.md'),read('documents/guides/SDG.md'),read('documents/guides/PRIVACY-AND-ETHICS.md')]) assert.ok(!/independent (reports|users)/i.test(s));
});

test('registry states sampling limits and avoids ranking',()=>{
  assert.ok(web.includes('voluntarily submitted flagged pages') && web.includes('site-wide frequency'));
  assert.ok(!read('server/server.js').includes('ORDER BY reports DESC'));
});
test('fictional demos avoid personal fields and describe inclusion as a goal',()=>{
  assert.ok(!/type="(tel|text)"/.test(read('demo/loan-app.html')));
  assert.ok(/fictional/i.test(read('demo/terms.html')));
  assert.ok(web.includes('Inclusion to test'));
});
const analyze = s=>require('../src/policy-engine').analyze(s).findings.map(f=>f.category);
for (const [category,text] of [
 ['auto_debit','The lender withdraws each instalment from your bank account on its due date.'],
 ['auto_debit','Your membership rolls over each year and the fee is taken from your card.'],
 ['high_cost','A flat 9% documentation fee is collected upfront.'],
 ['cancellation_obstruction','To terminate a plan you must courier a hard-copy request.'],
 ['perpetual_license','By uploading a photo you give us the right to use it in advertisements forever without paying you.']
]) test(category+' · '+text,()=>assert.deepEqual(analyze(text),[category]));
test('benign lookalikes',()=>{
  for(const s of ['No documentation fee applies.','Upload a photo for this single order.','You can cancel online without a paper form.','The lender will never withdraw instalments from your account.']) assert.deepEqual(analyze(s),[]);
});

test('correction targets are supplied by default',()=>{
  const app=require('../server/server').createApp({dbPath:':memory:'});
  try {assert.match(app.cfg.responseTime,/3 working days.*14 calendar days/);} finally {app.close();}
});
test('distribution uses only the self-guided study',()=>{
  const fs=require('node:fs'),path=require('node:path');
  assert.equal(fs.existsSync(path.join(__dirname,'../documents/archive/WORKSHOP.md')),false);
  for(const f of ['demo/loan-app.html','demo/terms.html','documents/README.md','documents/SETUP.md','documents/guides/SDG.md'])
    assert.doesNotMatch(read(f),/workshop/i);
  assert.match(read('documents/research/study/PROTOCOL.md'),/self-guided/i);
});
