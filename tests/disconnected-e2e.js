const assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const puppeteer=require('puppeteer-core');
(async()=>{
 const app=createApp({dbPath:':memory:',reporting:false});
 const server=require('http').createServer((req,res)=>{
   if(req.url.startsWith('/api/')){res.writeHead(503);res.end();return;}
   app.server.emit('request',req,res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true});
  const base='http://127.0.0.1:'+server.address().port;
  const p=await browser.newPage();
  await p.goto(base+'/#check');
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:15000});
  await p.setOfflineMode(true);
  await p.goto(base+'/?source=demo#learn');
  await p.waitForSelector('main .grid h3',{timeout:5000});
  await p.goto(base+'/index.html#check');
  await p.waitForSelector('#policy-text',{timeout:5000});
  await p.type('#policy-text','Your plan is billed monthly.');
  await p.click('.summary-only .btn');
  await p.waitForSelector('.next-step',{timeout:5000});
  const keys=await p.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url))));
  assert.ok(!keys.flat().some(u=>u.includes('?')||u.includes('/api/')));
  console.log('Offline launch OK with API unavailable, query navigation, index alias, local lessons and text analysis');
 }finally{await browser?.close();server.close();app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});