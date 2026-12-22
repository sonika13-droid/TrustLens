// Desktop Chrome touch emulation, never evidence of Android installation.
const assert=require('node:assert/strict'),http=require('node:http'),puppeteer=require('puppeteer-core');
const {build}=require('../tools/extension-build');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hits=[],headers=[];
const server=http.createServer((req,res)=>{
  hits.push(req.url);
  if(['/terms','/privacy'].includes(req.url))headers.push(!!(req.headers.cookie||req.headers.referer));
  if(req.url==='/terms'){
    res.setHeader('Content-Type','text/html');
    res.end('<img src="/unexpected"><p>'+ 'You may cancel only by registered post. '.repeat(14)+'</p>');
    return;
  }
  if(req.url==='/privacy'){res.writeHead(302,{Location:'/unexpected'});res.end();return;}
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(require('node:fs').readFileSync(__dirname+'/../demo/mobile-checkout.html'));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser=await puppeteer.launch({executablePath:process.env.CHROME,pipe:true,enableExtensions:true,headless:true});
    const ext=await browser.installExtension(build('android'));
    assert.ok(ext.enabled);assert.equal((await ext.workers()).length,0);
    const page=await browser.newPage(),cdp=await page.createCDPSession();
    const base='http://127.0.0.1:'+server.address().port;
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    let world;
    cdp.on('Runtime.executionContextCreated',({context})=>{
      if(context.origin==='chrome-extension://'+ext.id)world=context.id;
    });
    await cdp.send('Runtime.enable');
    async function card(readLang){
      const {root}=await cdp.send('DOM.getDocument',{depth:-1,pierce:true});
      function find(n){return n.localName==='trustlens-root'?n:n.children?.map(find).find(Boolean)}
      const shadow=find(root)?.shadowRoots?.[0];
      if(!shadow)return null;
      const {object}=await cdp.send('DOM.resolveNode',{nodeId:shadow.nodeId,executionContextId:readLang?world:undefined});
      if(readLang){
        assert.ok(world);
        const response=await cdp.send('Runtime.callFunctionOn',{objectId:object.objectId,returnByValue:true,
          arguments:[{value:readLang}],functionDeclaration:String(function(lang){
            const queue=[];
            Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
              getVoices:()=>[{name:'Local',lang,localService:true}],
              speak:u=>{queue.push(u.text);u.onend()},cancel(){}}});
            window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
            this.querySelector('[data-read-warning] button').click();
            return queue;
          })});
        assert.deepEqual(response.exceptionDetails,undefined);
        return response.result.value;
      }
      const {result}=await cdp.send('Runtime.callFunctionOn',{objectId:object.objectId,returnByValue:true,functionDeclaration:String(function(){
        const el=this.querySelector('.warning-card');
        if(!el)return null;
        const r=el.getBoundingClientRect(),d=el.querySelector('[data-dismiss]')?.getBoundingClientRect();
        return {reader:!!el.querySelector("[data-read-warning] button")?.getClientRects().length,text:el.innerText,visible:getComputedStyle(el).visibility==='visible',height:r.height,
          target:d?.height,x:d?.x+d?.width/2,y:d?.y+d?.height/2,
          overlap:[...document.querySelectorAll('button,input,label,nav,a')].some(e=>{
            const b=e.getBoundingClientRect();return b.width&&b.height&&b.top<r.bottom&&b.bottom>r.top&&b.left<r.right&&b.right>r.left;
          })};
      })});
      await cdp.send('Runtime.releaseObject',{objectId:object.objectId});
      return result.value;
    }
    const popup=await browser.newPage();
    await popup.goto('chrome-extension://'+ext.id+'/popup/popup.html');
    await page.bringToFront();
    const state=()=>popup.evaluate(async()=>{
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
      return chrome.tabs.sendMessage(tab.id,{type:'tl:getState'});
    });
    console.log(await browser.version());
    for(const width of [320,360,390,412,768]){
      await page.setViewport({width,height:800,isMobile:true,hasTouch:true});
      await page.emulateMediaFeatures([{name:'prefers-color-scheme',value:width%3?'dark':'light'}]);
      await page.goto(base);
      await page.waitForSelector('trustlens-root',{timeout:5000});
      const first=await page.evaluate(()=>performance.now());
      const s=await state();
      assert.ok(s.active&&s.domFindings.some(f=>f.type==='prechecked'));
      assert.notEqual(s.policy.status,'loading');
      const done=await page.evaluate(()=>performance.now());
      const box=await card();
      assert.ok(box?.visible&&!box.overlap&&box.target>=44,JSON.stringify(box));
      assert.match(box.text,/insurance/i);
      assert.ok(box.reader,'one-tap card reader');
      console.log(width,Math.round(first),Math.round(done),'ms',box.height);
      if(width===390&&process.argv[2])await page.screenshot({path:process.argv[2]});
      await page.tap('#pay');
      assert.equal(await page.evaluate(()=>window.paid),1);
      await page.touchscreen.tap(box.x,box.y);
      await sleep(400);assert.equal(await card(),null);
    }
    await page.setOfflineMode(true);
    await page.evaluate(()=>{document.querySelector('#rows').innerHTML='<p>Processing fee ₹59</p>';history.pushState({},'','/next')});
    await sleep(650);assert.match((await card()).text,/₹59/);
    await page.evaluate(()=>document.querySelector('#rows p').textContent='Processing fee ₹79');
    await sleep(650);assert.match((await card()).text,/₹79/);
    await page.evaluate(()=>document.querySelector('nav').style.height='100vh');
    await sleep(600);assert.equal((await card()).visible,false);
    await page.evaluate(()=>document.querySelector('nav').style.height='');
    await sleep(600);assert.equal((await card()).visible,true);
    await popup.reload();await popup.waitForFunction(()=>document.querySelector('#host').textContent==='127.0.0.1',{timeout:3500});
    assert.ok(await popup.$eval('#readPolicy',e=>!e.getClientRects().length));
    await popup.select('#siteOn','never');await sleep(650);assert.equal((await state()).active,false);
    await popup.select('#siteOn','auto');await sleep(650);assert.equal((await state()).active,true);
    await page.evaluate(()=>document.body.innerHTML='<h1>News</h1>');
    await sleep(650);assert.equal((await state()).active,false);
    await popup.evaluate(()=>document.querySelector('#rescan').click());await sleep(350);
    assert.ok((await state()).active);
    // Navigate between fictional states while offline. Compare expected categories, not scores.
    const cases=[
      ['prechecked','<label><input checked type=checkbox>Add insurance ₹49</label>'],
      ['basket_extra','<p>Gift wrap automatically added to your basket ₹29</p>'],
      ['extra_fee','<small style="font-size:10px">Processing fee ₹35</small>'],
      ['auto_debit','<p>Your plan is billed monthly until you cancel.</p>'],
      ['confirmshaming','<button>No, I hate saving money</button>'],
      ['cancellation_obstruction','<p>You may cancel only by registered post.</p>'],
      ['data_sharing','<p>Your personal data may be shared with third parties for marketing.</p>'],
      ['permission_request','<p>Please allow access to your contact list.</p>'],
      ['hidden_optout','<button style="font-size:9px">No thanks</button>'],
      ['fake_timer','<p>Offer ends <span class="timer">00:05:00</span></p>'],
      [null,'<label><input type=checkbox>Add insurance ₹49</label>'],
      [null,'<p>Processing fee ₹0</p><p>Total ₹500</p>'],
      [null,'<p>Exercise time remaining <span class="timer">00:05:00</span></p>'],
      [null,'<p>No gift wrap automatically added to your basket ₹29</p>'],
      [null,'<p>Your order is ready for pickup.</p>']
    ];
    let missed=0,alarms=0,visible=0;
    for(const [ix,[expected,html]] of cases.entries()){
      await page.evaluate((html,ix)=>{
        history.pushState({},'','/example'+ix);
        document.body.innerHTML='<h1>Checkout</h1>'+html+'<button>Pay</button>';
      },html,ix);
      await sleep(expected==='fake_timer'?3700:650);
      const s=await state();
      const labels=[...s.domFindings.map(f=>f.type),...s.policy.findings.map(f=>f.category)];
      if(expected&&!labels.includes(expected))missed++;
      if(!expected&&labels.length)alarms++;
      const warning=await card();
      if(warning?.visible)visible++;
      console.log(ix,expected,labels,warning?.visible||false);
    }
    console.log({missed,alarms,visible});
    assert.equal(missed+alarms,0);
    await page.evaluate(()=>{
      document.body.insertAdjacentHTML('beforeend','<dialog><p>Handling fee ₹33</p><button>Confirm</button></dialog>');
      document.querySelector('dialog').showModal();
    });
    await sleep(650);
    assert.ok((await state()).domFindings.some(f=>f.type==='extra_fee'));
    assert.equal((await card()).visible,false);
    await page.evaluate(()=>{
      document.querySelector('dialog').close();
      document.body.insertAdjacentHTML('beforeend','<div style="height:1500px">Products</div><p>Processing fee ₹57</p>');
      scrollTo(0,document.body.scrollHeight);
    });
    await sleep(650);
    assert.match((await card()).text,/₹57/);
    await popup.reload();
    await popup.waitForSelector('#topWarnings [data-read-warning] button',{visible:true,timeout:4000});
    for(const lang of ['hi','kn','en']){
      await popup.select('#lang',lang);
      await sleep(500);
      assert.equal(await popup.evaluate(()=>document.documentElement.lang),lang);
      const {text,reader}=await card();
      assert.ok(reader);
      const spoken=await popup.evaluate(lang=>{
        const queue=[];
        const engine={getVoices:()=>[false,true].map(localService=>({name:'Test',lang,localService})),
          speak:u=>{queue.push([u.text,u.voice.localService]);u.onend()},cancel(){}};
        Object.defineProperty(window,'speechSynthesis',{value:engine,configurable:true});
        window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
        document.querySelector('#topWarnings [data-read-warning] button').click();
        return queue;
      },lang);
      assert.equal(spoken.length,3);
      assert.deepEqual(await card(lang),spoken.map(([line])=>line));
      assert.ok(spoken.every(([line,local])=>local&&line&&!/₹|57/.test(line)));
      assert.match(text,lang==='hi'?/शुल्क/:lang==='kn'?/ಶುಲ್ಕ/:/extra fee/);
    }
    for(const width of [320,360,390,412,768]){
      await popup.setViewport({width,height:750});
      assert.ok(await popup.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#rescan').offsetHeight>=44));
    }
    await page.evaluate(()=>document.body.replaceChildren());
    await sleep(550);
    assert.equal(await card(),null);
    assert.ok(hits.every(path=>path==='/'||path==='/favicon.ico'),JSON.stringify(hits));
    await page.setOfflineMode(false);
    await page.evaluate(()=>{
      document.cookie='fictional=check';
      document.body.innerHTML='<h1>Checkout</h1><button>Pay</button><a href="/terms">Terms</a><a href="/privacy">Privacy</a>';
    });
    await sleep(650);
    await popup.reload();
    await popup.waitForSelector('#checkLinked:not(:disabled)',{timeout:3000});
    assert.ok(!hits.includes('/terms'));
    await popup.evaluate(()=>document.querySelector('#checkLinked').click());
    await sleep(900);
    console.log('Linked',hits,headers,await popup.evaluate(()=>document.querySelector('#polSources').textContent));
    await popup.waitForFunction(()=>document.querySelector('#polSources').textContent.includes('Policy unavailable'),{timeout:12000,polling:100});
    const linked=(await state()).policy;
    assert.equal(linked.status,'partial');
    assert.ok(linked.findings.some(f=>f.category==='cancellation_obstruction'));
    assert.deepEqual(hits.filter(x=>!['/','/favicon.ico'].includes(x)).sort(),['/privacy','/terms']);
    assert.deepEqual(headers,[false,false]);
    assert.deepEqual(errors,[]);
    await browser.uninstallExtension(ext);
    console.log('Unpacked Chrome checks passed');
  }finally{await browser?.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
