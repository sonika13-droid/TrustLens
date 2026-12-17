const fs=require('node:fs'),assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const puppeteer=require('puppeteer-core');
(async()=>{
  const app=createApp({dbPath:':memory:',reporting:false});
  const sw=fs.readFileSync(require.resolve('../web/sw.js'),'utf8');
  const previous='trustlens-literacy-old';
  let old=true,browser;
  const server=require('node:http').createServer((req,res)=>{
    if(old&&req.url==='/sw.js'){
      res.setHeader('content-type','text/javascript');
      return res.end(sw.replace(/trustlens-literacy-[a-z0-9]+/,previous));
    }
    app.server.emit('request',req,res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true});
    const page=await browser.newPage();
    const urls=['/app.js','/access.js','/shared/i18n.js'];
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await page.evaluate(async(key,urls)=>{
      await navigator.serviceWorker.ready;
      const c=await caches.open(key);
      for(const u of urls)await c.put(u,new Response('old'));
      await caches.open('other-app');
    },previous,urls);
    const contents=()=>page.evaluate(urls=>Promise.all(urls.map(async u=>(await fetch(u)).text())),urls);
    assert.deepEqual(await contents(),urls.map(()=>'old'));
    old=false;
    await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
    await page.waitForFunction(async key=>!(await caches.has(key)),{},previous);
    await page.setOfflineMode(true);
    assert.ok(await page.evaluate(()=>caches.has('other-app')));
    const files=['web/app.js','web/access.js','src/i18n.js'];
    const actual=await contents();
    files.forEach((f,i)=>assert.ok(actual[i]===fs.readFileSync(require.resolve('../'+f),'utf8'),f));
    console.log('Cache upgrade OK: three current scripts available offline, unrelated cache preserved');
  }finally{await browser?.close();server.close();app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
