const assert=require('node:assert/strict'),pu=require('puppeteer-core');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await pu.launch({headless:true,executablePath:process.env.CHROME});
 try{
  const page=await browser.newPage();
  await page.setOfflineMode(true);
  await page.goto(pathToFileURL(path.resolve('documents/research/TrustLens-offline.html')).href+'#check');
  await page.select('#ocr-language','mixed');
  await (await page.$('#photo')).uploadFile(path.resolve('tests/fixtures/ocr/phone-trilingual.png'));
  await page.waitForFunction(()=>!document.querySelector('textarea').disabled&&document.querySelector('textarea').value.length>0,{timeout:65000});
  assert.equal(await page.$eval('textarea',e=>e.value),'Your plan is billed monthly until you cancel.\nहर महीने 249 रुपये काटे जाएंगे।\nಪ್ರತಿ ತಿಂಗಳು 249 ರೂಪಾಯಿ ಪಾವತಿ');
  assert.equal(await page.$eval('#verify-ocr',e=>e.checked),false);
  assert.equal(await page.$('.finding'),null);
  console.log('Offline phone fixture matched all three lines');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
