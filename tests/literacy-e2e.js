const assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {sets}=require('../web/literacy');
(async()=>{
 const app=createApp({dbPath:':memory:',reporting:false});
 await new Promise(ok=>app.server.listen(0,'127.0.0.1',ok));
 let browser;
 try{
   browser=await require('puppeteer-core').launch({headless:true,executablePath:process.env.CHROME});
   for(const order of ['AB','BA']){
     const p=await browser.newPage(),requests=[],errors=[];
     p.on('pageerror',e=>errors.push(e.message));
     if(order==='AB'){
       await p.setOfflineMode(true);
       await p.goto(pathToFileURL(resolve('documents/research/TrustLens-offline.html')).href+'#practice');
     }else{
       await p.goto('http://127.0.0.1:'+app.server.address().port+'/#practice');
       await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
       await p.setOfflineMode(true);
       const startup=[];
       p.on('request',r=>{if(r.method()!=='GET'||r.url().includes('?'))startup.push(r.url())});
       await p.reload({waitUntil:'networkidle0'});
       assert.deepEqual(startup,[]);
     }
     p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
     const enter=async selector=>{await p.focus(selector);await p.keyboard.press('Enter')};
     const fits=async()=>{
       for(const width of [320,360,390,768]){
         await p.setViewport({width,height:760});
         assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
       }
     };
     await enter('a[href="#literacy"]');await p.waitForSelector('#begin',{timeout:5000});
     await fits();await p.select('#order',order);await enter('#begin');
     for(const [index,key] of [...order].entries()){
       await fits();
       for(const q of sets[key]){
         assert.equal(await p.$('[data-feedback]'),null);
         for(const [name,value] of [['choice',q.action],['why',q.reason]]){
           await p.focus('input[name='+name+'][value="'+value+'"]');await p.keyboard.press('Space');
         }
         await enter('#record');
       }
       if(!index){
         await fits();await enter('#train');
         for(let i=0;i<6;i++){await enter('[data-answer]');await enter('[data-next]');}
         await enter('#follow');
       }
     }
     await fits();
     assert.match(await p.$eval('#gain',e=>e.textContent),/· 0$/);
     assert.equal(await p.$$eval('.literacy .card>strong',els=>els.filter(e=>e.textContent==='6 of 6 points').length),2);
     await enter('#erase');assert.ok(await p.$('#begin'));
     assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
     console.log(order,'offline keyboard, score, clear, four widths, no network requests');
     await p.close();
   }
 }finally{await browser?.close();app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
