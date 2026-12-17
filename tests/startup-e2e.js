// Measure the hosted checker document, excluding background service worker caching.
const assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const puppeteer=require('puppeteer-core');
(async()=>{
 const app=createApp({dbPath:':memory:',reporting:false});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true});
  const p=await browser.newPage();
  await p.setViewport({width:320,height:640,isMobile:true});
  await p.setCacheEnabled(false);
  await p.goto('http://127.0.0.1:'+app.server.address().port+'/#check');
  await p.waitForSelector('#policy-text');
  const report=await p.evaluate(()=>{
   const resources=performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script');
   return {scriptBytes:resources.reduce((n,r)=>n+r.decodedBodySize,0),
    domReadyMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
    ocrLoaded:!!window.TrustLensOCRAssets};
  });
  console.log('Hosted checker initial scripts',report);
  assert.equal(report.ocrLoaded,false);
  assert.ok(report.scriptBytes>0&&report.scriptBytes<1000000);
  await p.type('#policy-text','Your plan is billed monthly.');
  await p.click('.summary-only .btn');
  await p.waitForSelector('.finding',{timeout:4000});
  assert.equal(await p.evaluate(()=>!!window.TrustLensOCRAssets),false);
 }finally{await browser?.close();app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
