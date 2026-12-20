const assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const app=createApp({dbPath:':memory:',reporting:false});
 await new Promise(ok=>app.server.listen(0,'127.0.0.1',ok));
 let browser;
 try{
  browser=await require('puppeteer-core').launch({headless:true,executablePath:process.env.CHROME});
  for(const mode of ['file','cached']){
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{
     if(r.method()!=='GET'||r.url().includes('/api/')||r.url().startsWith('https:'))errors.push(r.method()+' '+r.url().slice(0,90));
   });
   if(mode==='file'){
     await page.setOfflineMode(true);
     await page.goto(pathToFileURL(resolve('documents/research/TrustLens-offline.html')).href+'#research');
   }else{
     await page.goto('http://127.0.0.1:'+app.server.address().port+'/#research');
     await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
     await page.setOfflineMode(true);await page.reload();
   }
   await page.waitForSelector('meter',{timeout:5000});
   for(const lang of ['en','hi','kn']){
     await page.select('#lang',lang);
     await page.waitForFunction(l=>document.querySelector('.evidence-page')?.lang===l,{},lang);
     await page.focus('[data-evidence=learning] summary');await page.keyboard.press('Enter');
     assert.ok(await page.$('[data-evidence=learning] details[open]'));
     await page.evaluate(()=>{document.querySelector('#senior').click();document.querySelector('#contrast').click()});
     for(const width of [320,360,390,768]){
       await page.setViewport({width,height:760});
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode+lang+width);
     }
     await page.evaluate(()=>document.querySelector('#reset-access').click());
     assert.equal(await page.$$eval('meter',items=>new Set(items.map(e=>e.getAttribute('aria-label'))).size),9);
     assert.equal((await page.$$('.tablewrap[role=region][aria-label][tabindex="0"]')).length,2);
     assert.equal((await page.$$('[data-miss]')).length,7);
   }
   await page.emulateMediaType('print');
   assert.ok(await page.$$eval('[data-evidence]',els=>els.length===3&&els.every(e=>e.getBoundingClientRect().height>0)));
   await page.emulateMediaType('screen');
   await page.focus('a[href="#literacy"]');await page.keyboard.press('Enter');
   await page.waitForSelector('#begin',{timeout:5000});
   assert.deepEqual(errors,[]);
   console.log(mode,'three languages, keyboard, senior and contrast, four widths, print and learning route passed');
   await page.close();
  }
 }finally{await browser?.close();app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
