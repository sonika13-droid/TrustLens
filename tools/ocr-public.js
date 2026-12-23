// Local development probe. Supply the six public samples yourself. Never fetch or upload images.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const pu=require('puppeteer-core');
// Distinct printed decimal strings only. No claim about signs, currencies or row assignment.
const samples={
 'SG-01.jpg':'2.95 2.40 5.35 10.00 4.65 0.35',
 'SG-20.jpg':'101.00 10.10 90.90 5.95 11.82 14.45 26.27 24.55 1.72',
 'contoso-receipt.png':'999.00 99.99 1098.99 104.40 1203.39',
 'receipt-app-like.png':'27.80 17.98 2.90 48.68 1.50 2.00 4.80 4.50 61.48',
 'receipt-hotel.png':'127.00 88.00 5.28 6.00 0.38 104.92 0.00',
 'receipt-invoice-like.png':'120.00 200.00 400.00 190.00 710.00 0.00'
};
async function main(){
 const [dir,...names]=process.argv.slice(2);
 if(!dir||!process.env.CHROME)throw Error('Set CHROME and pass a local sample directory.');
 const browser=await pu.launch({headless:true,executablePath:process.env.CHROME});
 try{
  const page=await browser.newPage();
  await page.setViewport({width:360,height:760});
  await page.setOfflineMode(true);
  await page.goto(pathToFileURL(path.resolve('documents/research/TrustLens-offline.html')).href+'#check');
  await page.waitForSelector('#photo');
  for(const name of names.length?names:Object.keys(samples)){
   if(!Object.hasOwn(samples,name))throw Error('Unknown public sample');
   const file=path.resolve(dir,name);
   if(!fs.existsSync(file))throw Error('Missing '+name);
   const start=Date.now();
   await (await page.$('#photo')).uploadFile(file);
   await page.waitForFunction(()=>!document.querySelector('textarea').disabled,{timeout:85000});
   const original=await page.$eval('textarea',el=>el.value);
   function measure(text,label,start){
    const found=new Set(text.match(/(?<![\d.,])\d+\.\d{2}(?!\d)/g)||[]);
    const expected=samples[name].split(' ');
    const count=expected.filter(v=>found.has(v)).length;
    console.log(label,{draft:!!text,matched:count,expected:expected.length,unmatched:found.size-count,ms:Date.now()-start});
   }
   measure(original,name,start);
   if(process.env.TL_STRAIGHTEN==='1'){
    const count=await page.$$eval('[id^="straighten-"]',buttons=>buttons.length);
    for(let i=1;i<=count;i++){
     const at=Date.now();
     await page.$eval('#image-review',el=>el.open=true);
     await page.click('#straighten-'+i);
     await page.waitForFunction(()=>document.querySelector('#restore-photo')&&!document.querySelector('textarea').disabled,{timeout:85000});
     if(await page.$eval('#verify-ocr',el=>el.checked))throw Error('Correction was preconfirmed');
     const fallback=await page.$('#ocr-review-log[data-fallback="original"]');
     if(fallback&&await page.$eval('textarea',el=>el.value)!==original)throw Error('Fallback changed original');
     measure(fallback?'':await page.$eval('textarea',el=>el.value),name+' sheet '+i,at);
     await page.$eval('#image-review',el=>el.open=true);
     await page.click('#restore-photo');
     if(await page.$eval('textarea',el=>el.value)!==original)throw Error('Draft not restored');
    }
   }
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
