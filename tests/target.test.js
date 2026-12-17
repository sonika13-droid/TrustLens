const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const read=p=>require('fs').readFileSync(require.resolve('../'+p),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const addOn='<label><input type="checkbox" checked>Add insurance for $49</label>';
async function open(t,body){
 const w=new JSDOM(body,{runScripts:'outside-only',url:'https://example.test/',pretendToBeVisual:true}).window;
 t.after(()=>w.close());
 const calls=[],ctx={w,calls,scans:0};
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(o){return ctx.root=attach.call(this,o)};
 w.TrustLensPolicy=require('../src/policy-engine');w.TrustLensI18n=require('../src/i18n');
 w.TrustLensDom={create:()=>({scan(){
 ctx.scans++;return {score:45,findings:[...w.document.querySelectorAll('input:checked')].map((el,i)=>({el,id:i,type:'prechecked',severity:3,title:'Preselected',detail:'Costs extra',snippet:el.parentNode.textContent}))};
 }})};
 w.chrome={storage:{local:{get:(d,cb)=>cb(d)},onChanged:{addListener:f=>ctx.change=f}},runtime:{onMessage:{addListener:f=>ctx.msg=f},sendMessage:(m,cb)=>{calls.push(m);cb?.({ok:false})}}};
 w.eval(read('src/content.js'));
 ctx.send=type=>new Promise(r=>ctx.msg({type:'tl:'+type},null,r));
 await wait(550);return ctx;
}
test('combined signals only on fictional pages',async t=>{
 const cases={loan:'<h1>Loan application</h1><button>Apply</button>',checkout:addOn+'<button>Pay</button>',subscription:'<h1>Subscription</h1><button>Subscribe</button>',signup:'<h1>Sign up</h1><label><input type=checkbox>I agree to terms</label>',news:'<h1>Loan news</h1>',search:'<input type=search><button>Search</button><p>checkout</p>',blog:'<article>My subscription and loan</article><button>Subscribe</button>',help:'<h1>How to pay your loan</h1><a href="/terms">Terms</a>',keyword:'Checkout'};
 await Promise.all(Object.entries(cases).map(async([id,html])=>{
 const x=await open(t,html),expected=['loan','checkout','subscription','signup'].includes(id);
 assert.equal(x.scans>0,expected,id);
 if(!expected)assert.deepEqual(x.calls,[],id);
 if(id!=='checkout')assert.equal(x.w.document.querySelector('trustlens-root'),null,id);
 }));
});
test('delayed risk, dismissal, new risk, SPA cleanup and site modes',async t=>{
 const x=await open(t,'<h1>News</h1>'),d=x.w.document;
 assert.equal(x.scans,0);
 d.body.innerHTML=addOn+'<button>Pay</button>';await wait(650);
 const card=()=>x.root.querySelector('.warning-card');
 assert.match(card().textContent,/insurance/);assert.ok(x.root.querySelector('[role=status]'));
 card().querySelector('[data-dismiss]').click();d.body.append('more');await wait(650);assert.ok(!card());
 d.body.insertAdjacentHTML('beforeend',addOn.replace('insurance','warranty'));await wait(700);
 assert.match(card().textContent,/warranty/);
 d.body.innerHTML='<h1>Home</h1>';await wait(700);assert.equal((await x.send('getState')).active,false);
 x.change({alwaysHosts:{newValue:['example.test']}},'local');assert.ok((await x.send('getState')).active);
 x.change({disabledHosts:{newValue:['example.test']}},'local');assert.ok(!(await x.send('getState')).active);
 assert.ok((await x.send('rescan')).active);
});
test('subscription terms get automatic local policy checks and action-only controls are skipped',async t=>{
 const x=await open(t,'<h1>Subscription</h1><p>Your plan is billed monthly until you cancel.</p><button>Subscribe</button>');
 assert.ok((await x.send('getState')).policy.findings.some(f=>f.category==='auto_debit'));
 assert.ok(x.root.querySelector('.warning-card'));
 const y=await open(t,'<button>Pay</button>');assert.equal(y.scans,0);
});

test('warnings without a supplied snippet include visible evidence and stable timer identity',()=>{
 const source=read('src/content.js');
 const match=source.match(/function evidenceFor[\s\S]*?\n  }/);
 assert.ok(match);
 const evidence=Function(match[0]+';return evidenceFor')();
 assert.equal(evidence({el:{textContent:'Offer ends 00:03'}}),'Offer ends 00:03');
 assert.equal(evidence({snippet:'Extra cover',el:{textContent:'Anything'}}),'Extra cover');
 assert.match(source,/countdown.*fake_timer.*f.type/);
});
