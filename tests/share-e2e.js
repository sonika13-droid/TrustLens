const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),fs=require('fs'),path=require('path');
(async()=>{
 const browser=await require('puppeteer-core').launch({headless:true,executablePath:process.env.CHROME});
 try{
  const p=await browser.newPage(),requests=[];
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await p.setViewport({width:320,height:640,isMobile:true});
  await p.setOfflineMode(true);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../documents/research/TrustLens-offline.html')).href+'#check');
  const script=fs.readFileSync(path.resolve(__dirname,'../android/receive.js'),'utf8');
  // Android supplies this prompt handler. Keep speech mocked in desktop Chrome.
  await p.evaluate(()=>{window.prompt=op=>op==='trustlens.voices'?'[]':'';});
  await p.evaluate(script);
  await p.waitForSelector('#settings button[type=button]',{timeout:5000});
  assert.match(await p.$eval('#local-voices',el=>el.previousElementSibling.textContent),/Install offline voices/);
  await p.evaluate(()=>receiveShare('text/plain','As a member, you are charged once a month on the date you signed up.'));
  assert.match(await p.$eval('textarea',e=>e.value),/charged once/);
  assert.equal(await p.$eval('.results',e=>e.textContent),'');
  // receiveShare scrolls the field into view. Do not click a moving target.
  await p.waitForFunction(()=>{
    const field=document.querySelector('textarea').getBoundingClientRect();
    return field.top>=0&&field.bottom<=innerHeight;
  });
  const analyse=p.locator('.summary-only .btn');
  await analyse.click();
  await p.waitForSelector('.finding',{timeout:5000});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=320));
  await p.waitForFunction(()=>{const r=document.querySelector('.result-listen').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;},{timeout:5000});
  await p.evaluate(()=>{
    const c=document.createElement('canvas');c.width=1024;c.height=120;
    const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
    g.fillStyle='black';g.font='36px Arial';g.fillText('Your plan is billed monthly until you cancel.',20,70);
    receiveShare('image/png',c.toDataURL().split(',')[1]);
  });
  await p.waitForFunction(()=>!document.querySelector('textarea').disabled,{timeout:85000});
  assert.match(await p.$eval('textarea',e=>e.value),/billed monthly/i);
  assert.equal(await p.$eval('.results',e=>e.textContent),'');
  assert.deepEqual(requests,[]);
  console.log('Offline share bridge OK: editable text, 320px result, screenshot OCR, no network requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
