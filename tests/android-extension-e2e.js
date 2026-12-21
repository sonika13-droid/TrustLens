// Desktop Chrome touch emulation, never evidence of Android installation.
const assert=require('node:assert/strict'),http=require('node:http'),puppeteer=require('puppeteer-core');
const {build}=require('../tools/extension-build');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hits=[];
const server=http.createServer((req,res)=>{
  hits.push(req.url);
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
    async function card(){
      const {root}=await cdp.send('DOM.getDocument',{depth:-1,pierce:true});
      function find(n){return n.localName==='trustlens-root'?n:n.children?.map(find).find(Boolean)}
      const shadow=find(root)?.shadowRoots?.[0];
      if(!shadow)return null;
      const {object}=await cdp.send('DOM.resolveNode',{nodeId:shadow.nodeId});
      const {result}=await cdp.send('Runtime.callFunctionOn',{objectId:object.objectId,returnByValue:true,functionDeclaration:String(function(){
        const el=this.querySelector('.warning-card');
        if(!el)return null;
        const r=el.getBoundingClientRect(),d=el.querySelector('[data-dismiss]')?.getBoundingClientRect();
        return {text:el.innerText,visible:getComputedStyle(el).visibility==='visible',height:r.height,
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
    assert.ok(hits.every(path=>path==='/'||path==='/favicon.ico'),JSON.stringify(hits));
    assert.deepEqual(errors,[]);
    await browser.uninstallExtension(ext);
    console.log('Unpacked Chrome checks passed');
  }finally{await browser?.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
