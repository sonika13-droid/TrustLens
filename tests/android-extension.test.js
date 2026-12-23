const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=(dir,name)=>fs.readFileSync(path.join(dir,name));
test('mobile branch is excluded from automatic deployment',()=>{
  assert.equal(require('../vercel.json').git.deploymentEnabled['feature/android-chromium-extension'],false);
});
test('separate reproducible extension trees share code and exclude unrelated assets',()=>{
  const {build}=require('../tools/extension-build');
  for(const target of ['android','desktop']){
    const dir=build(target),again=build(target);
    const list=fs.readdirSync(dir,{recursive:true}).filter(x=>fs.statSync(path.join(dir,x)).isFile());
    for(const name of list){
      assert.doesNotMatch(name,/\.pem|\.key|\.env|node_modules|web[\\/]|fixtures|\.crx/i);
      assert.ok(read(dir,name).equals(read(again,name)));
    }
    const m=JSON.parse(read(dir,'manifest.json'));
    assert.equal(m.manifest_version,3);
    assert.ok(m.version.localeCompare('1.3.0','en',{numeric:true})>0,'update must supersede 1.3.0');
    assert.equal(m.content_scripts[0].all_frames,false);
    assert.deepEqual(m.content_scripts[0].matches,['http://*/*','https://*/*']);
    for(const file of [...m.content_scripts[0].js,...Object.values(m.icons),m.action.default_popup,'popup/popup.js','popup/popup.css'])assert.ok(read(dir,file).length);
    for(const file of require('../manifest.json').content_scripts[0].js)assert.ok(read(dir,file).equals(read(root,file)));
    if(target==='desktop'){
      assert.deepEqual(m,require('../manifest.json'));
      for(const f of ['src/pdf/reader.html','src/pdf/pdf.worker.min.mjs',m.background.service_worker])assert.ok(read(dir,f).length);
    }else{
      assert.equal(m.incognito,'not_allowed');
      assert.deepEqual(m.permissions,['storage']);
      assert.ok(!m.host_permissions&&!m.background&&!m.externally_connectable);
      assert.equal(m.content_scripts[0].js.at(-2),'src/android.js');
      assert.ok(!list.some(x=>/pdf|background/.test(x)));
    }
  }
});

const {JSDOM}=require('jsdom');
async function load(t,html,settings={},failure=false){
  const dir=require('../tools/extension-build').build('android');
  const w=new JSDOM('<style>*{opacity:1}</style>'+html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://demo.test/checkout?private=omit'}).window;
  t.after(()=>w.close());
  const calls=[],ctx={w,calls};
  w.HTMLElement.prototype.getBoundingClientRect=()=>({x:0,y:0,left:0,top:0,width:100,height:44,bottom:44,right:100});
  w.Element.prototype.checkVisibility=function(){return !this.closest('[hidden]')};
  w.chrome={storage:{local:{get:(d,cb)=>cb(failure?undefined:{...d,...settings})},onChanged:{addListener:f=>ctx.change=f}},
    runtime:{lastError:failure?{message:'unavailable'}:null,onMessage:{addListener:f=>ctx.listener=f},sendMessage:m=>calls.push(m)}};
  for(const file of JSON.parse(read(dir,'manifest.json')).content_scripts[0].js)w.eval(read(dir,file).toString());
  ctx.send=type=>new Promise(r=>ctx.listener({type:'tl:'+type},null,r));
  await new Promise(r=>setTimeout(r,20)); return ctx;
}
const checkout='<h1>Checkout</h1><label><input type=checkbox checked>Add insurance ₹49</label><a href="/terms">Terms and Conditions</a><button>Pay</button>';
test('Android is advisory only, omits URLs, ignores private input and makes no worker requests',async t=>{
  const c=await load(t,checkout+'<textarea>Your plan is billed monthly until you cancel.</textarea><div contenteditable=true>Your plan is billed monthly until you cancel.</div><input type=password value="private123">');
  const s=await c.send('getState');
  assert.ok(s.active);assert.ok(s.domFindings.some(f=>f.type==='prechecked'));
  assert.doesNotMatch(JSON.stringify(s),/private123|private=omit|billed monthly/);
  assert.equal(s.policy.findings.length,0);
  assert.deepEqual(c.calls,[]);
  assert.equal(c.w.sessionStorage.length,0);
});
test('Android manual scans cannot override disabled sites or failed storage',async t=>{
  for(const failure of [false,true]){
    const c=await load(t,checkout,{disabledHosts:['demo.test']},failure);
    assert.equal((await c.send('rescan')).active,false);
    assert.equal(c.w.document.querySelector('trustlens-root'),null);
  }
});
test('Android local evidence includes fees, explicit basket additions and visible restricted cancellation',async t=>{
  const example='<h1>Checkout</h1><button>Pay</button>';
  const c=await load(t,example+'<p>Processing fee ₹59</p><li>Gift wrap automatically added to your basket ₹29</li><p>You may cancel only by registered post.</p>');
  const s=await c.send('getState');
  for(const type of ['extra_fee','basket_extra'])assert.ok(s.domFindings.some(f=>f.type===type&&f.snippet.includes('₹')),type);
  assert.ok(s.policy.findings.some(f=>f.category==='cancellation_obstruction'));
  const clean=await load(t,example+'<p>No processing fee ₹59</p><p>Processing fee ₹0.00</p><p>Gift wrap not automatically added to your basket ₹29</p><p hidden>Processing fee ₹59</p>');
  assert.equal((await clean.send('getState')).domFindings.length,0);
});

test('separate prices and zero fees do not imply an extra charge',async t=>{
  const c=await load(t,'<h1>Checkout</h1><button>Pay</button><div><p>Processing fee ₹0</p><p>Order total ₹500</p></div>');
  assert.equal((await c.send('getState')).domFindings.length,0);
});

test('Android named fee and basket warnings have localized explanations and actions',async t=>{
  const {w}=await load(t,checkout);
  for(const lang of ['hi','kn']){
    const script=lang==='hi'?/[\u0900-\u097f]/:/[\u0c80-\u0cff]/;
    for(const type of ['extra_fee','basket_extra']){
      const i=w.TrustLensI18n;
      for(const label of [i.domTitle(lang,type,''),i.domText(lang,type,''),i.t(lang,type+'Action'),i.t(lang,'localPage')])assert.match(label,script);
    }
  }
});

test('regional gate, visible wording and local controls work together',async t=>{
 for(const [heading,action,clause,topic] of [
 ['ऋण आवेदन','आगे बढ़ें','प्रोसेसिंग शुल्क ₹५०','fee'],
 ['ಚಂದಾದಾರಿಕೆ','ಪಾವತಿಸಿ','ಪ್ರತಿ ತಿಂಗಳು ₹249 ಕಡಿತವಾಗುತ್ತದೆ','renewal'],
 ['Loan ke liye','Pay karein','Cancel karne ke liye branch jana hoga','cancel']]){
   const c=await load(t,'<h1>'+heading+'</h1><p>'+clause+'</p><button>'+action+'</button>');
   const s=await c.send('getState');
   assert.ok(s.active,heading);assert.ok(s.domFindings.some(x=>x.type==='regional_'+topic&&x.snippet===clause),clause);
   assert.deepEqual(c.calls,[]);
 }
 for(const html of ['<h1>ऋण आवेदन</h1>','<h1>ಸಾಲ</h1><p>ಶುಲ್ಕ</p>','<p>Har mahine ₹249 katega</p>']){
   assert.equal((await (await load(t,html)).send('getState')).active,false);
 }
 const hidden=await load(t,'<h1>Checkout</h1><button>Pay</button><p hidden>प्रोसेसिंग शुल्क ₹५०</p><div contenteditable>Har mahine ₹249 katega</div>');
 assert.equal((await hidden.send('getState')).domFindings.length,0);
});

test('Android linked checks are explicit, scoped and omit credentials and URLs',async t=>{
  const c=await load(t,checkout+'<a href="/terms#x">Terms</a><a href="/privacy">Privacy</a>');
  const calls=[];
  c.w.TextDecoder=TextDecoder;
  c.w.fetch=async(url,opts)=>{
    calls.push(url);
    assert.equal(opts.mode,'same-origin');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    assert.equal(opts.redirect,'error');
    return new Response(url.endsWith('/privacy')?'short':'You may cancel only by registered post. '.repeat(14));
  };
  await c.send('rescan');
  assert.equal(calls.length,0);
  assert.equal(typeof c.w.TrustLensAndroid.fetchTerms,'function');
  const s=await c.send('linked');
  assert.equal(s.policy.status,'partial');
  assert.equal(s.policy.score,null);
  assert.ok(s.policy.findings.some(f=>f.category==='cancellation_obstruction'));
  assert.doesNotMatch(JSON.stringify(s),/https:|private=omit/);
  assert.equal(calls.length,2);
});
test('Android rejects unsafe or hidden links and respects Never',async t=>{
  for(const disabled of [false,true]){
    const c=await load(t,disabled?checkout:checkout.replace('/terms','/terms?q=1')+
      '<a href="https://other.test/privacy">Privacy</a><a href="/logout">Terms</a><a hidden href="/terms">Terms</a>',
      {disabledHosts:disabled?['demo.test']:[]});
    let calls=0;c.w.fetch=()=>calls++;
    assert.equal(typeof c.w.TrustLensAndroid.fetchTerms,'function');
    const s=await c.send('linked');
    assert.equal(calls,0);
    assert.equal(s.policy.status,disabled?'unchecked':'failed');
  }
});
test('Android refuses oversized, partial, unsupported and unreadable linked responses',async t=>{
  const c=await load(t,checkout);
  const text='You may cancel only by registered post. '.repeat(14);
  for(const response of [new Response(text.repeat(1000)),new Response(text,{status:206}),
    new Response(text,{headers:{'Content-Type':'application/pdf'}}),new Response('short'),
    new Response('अंग्रेज़ी नहीं '.repeat(60)),new Response(Uint8Array.of(255),{headers:{'Content-Type':'text/plain'}})]){
    c.w.fetch=async()=>response;
    const {policy}=await c.send('linked');
    assert.equal(policy.status,'failed');
    assert.equal(policy.score,null);
    assert.equal(policy.findings.length,0);
  }
});
