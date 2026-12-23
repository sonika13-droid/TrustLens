const assert=require('node:assert/strict');
const {createApp}=require('../server/server');
const puppeteer=require('puppeteer-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const app=createApp({dbPath:':memory:',reporting:false});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true});
    const base='http://127.0.0.1:'+app.server.address().port;
    for(const standalone of [true,false]){
      const page=await browser.newPage();
      const requests=[];
      page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,250));});
      page.on('pageerror',err=>console.error(err.message.slice(0,160)));
      page.on('request',r=>{
        if((r.url().startsWith('http')&&!r.url().startsWith(base+'/'))||r.method()!=='GET')requests.push(r.url().slice(0,90));
      });
      if(standalone){
        await page.setOfflineMode(true);
        await page.goto(pathToFileURL(path.resolve(__dirname,'../documents/research/TrustLens-offline.html')).href+'#check');
      }else{
        await page.goto(base+'/#check');
        await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:12000});
        const cdp=await page.createCDPSession();
        const install=await cdp.send('Page.getInstallabilityErrors');
        console.log('Installability checks',JSON.stringify(install));
        assert.deepEqual(install.installabilityErrors,[]);
        await page.setOfflineMode(true);
        await page.reload({waitUntil:'load'});
        assert.ok(await page.evaluate(()=>navigator.serviceWorker.controller!==null));
        assert.equal(await page.evaluate(()=>!!window.TrustLensOCRAssets),false);
      }
      await page.waitForSelector('#photo',{timeout:3000});
      for(const width of [320,360,390,768]){
        await page.setViewport({width,height:760});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'checker overflow '+width);
      }
      for(const sample of ['clear','blank','noise','hi','kn','mixed']){
        await page.evaluate((sample)=>{
          const c=document.createElement('canvas');c.width=1080;c.height=170;
          const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
          g.fillStyle='black';g.font='34px Arial';
          if(sample==='clear'){
            g.fillText('Your plan is billed monthly until you cancel.',30,65);
            g.fillText('The subscription renews automatically.',30,112);
            g.fillText('249.50',30,156);
          }
          if(sample==='hi'||sample==='mixed')g.fillText('आपके खाते से हर महीने पैसे काटे जाएंगे।',30,65);
          if(sample==='kn')g.fillText('ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ',30,65);
          if(sample==='mixed')g.fillText('Your plan is billed monthly until you cancel.',30,120);
          if(sample==='noise'){
            for(let i=0;i<900;i++)g.fillRect(i*43%1080,i*97%170,8,4);
          }
          return new Promise(resolve=>c.toBlob(blob=>{
            const dt=new DataTransfer();dt.items.add(new File([blob],'fictional.png',{type:'image/png'}));
            const input=document.querySelector('#photo');input.files=dt.files;
            input.dispatchEvent(new Event('change'));resolve();
          }));
        },sample);
        await page.waitForFunction(()=>!document.querySelector('textarea').disabled,{timeout:65000});
        const status=await page.$eval('#ocr-status',e=>e.textContent);
        console.log(standalone?'File':'Cached PWA',sample,status);
        assert.equal((await page.$$('.finding')).length,0);
        if(sample==='clear'){
          assert.ok(await page.evaluate(()=>!!window.TrustLensOCRAssets));
          assert.match(await page.$eval('textarea',e=>e.value),/billed monthly/i);
          assert.match(await page.$eval('textarea',e=>e.value),/249\.50/);
          await page.focus('textarea');await page.keyboard.press('End');await page.keyboard.type(' Review.');
          assert.match(await page.$eval('textarea',e=>e.value),/Review/);
          await page.click('.summary-only .btn');
          assert.equal(await page.$('.finding'),null);
          for(const width of [320,360,390,768]){
            await page.setViewport({width,height:760});
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'review overflow '+width);
          }
          await page.click('#verify-ocr');
          await page.click('.summary-only .btn');await page.waitForSelector('.finding',{timeout:2000});
        }else if(sample==='mixed'){
          assert.match(await page.$eval('textarea',e=>e.value),/billed monthly/i);
          await page.click('#verify-ocr');
          await page.click('.summary-only button.btn');
          assert.match(await page.$eval('main',e=>e.innerText),/Only the English parts were checked/);
        }else{
          assert.match(status,/Could not check this screenshot. Only English text is supported/);
          assert.match(status,/Could not read screenshot/);
          assert.ok(!(await page.$eval('main',e=>e.innerText)).includes('No warning found'));
          assert.equal(await page.$eval('textarea',e=>e.value),'');
        }
      }
      // Exercise the shipped models on offline Chrome screenshots as well as canvas images.
      const indic=await page.evaluate(()=>document.documentElement.dataset.indicOcr==='true');
      assert.equal(await page.$eval('#ocr-language',e=>e.parentElement.hidden),!indic);
      assert.ok(indic);
      if(indic){
        for(const [code,line,word] of [
          ['hin','आपके खाते से हर महीने पैसे काटे जाएंगे','खाते'],
          ['kan','ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ','ಹಣ']
        ]){
          await page.select('#ocr-language',code);
          await page.evaluate(async text=>{
            const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=140;
            const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1500,140);
            g.font='44px sans-serif';g.fillStyle='black';g.fillText(text,30,80);
            const dt=new DataTransfer();
            dt.items.add(new File([await new Promise(resolve=>canvas.toBlob(resolve))],'example.png',{type:'image/png'}));
            const input=document.querySelector('#photo');input.files=dt.files;
            input.dispatchEvent(new Event('change'));
          },line);
          await page.waitForFunction(()=>!document.querySelector('textarea').disabled,{timeout:85000});
          const value=await page.$eval('textarea',el=>el.value);
          assert.ok(value.includes(word),code+' expected word missing');
          await page.click('.summary-only button.btn');
          assert.match(await page.$eval('.results',el=>el.textContent),/English only/);
          assert.equal((await page.$$('.finding')).length,0);
          const checkout=await browser.newPage();
          await checkout.setOfflineMode(true);
          await checkout.setViewport({width:390,height:210,deviceScaleFactor:3});
          const copy=code==='hin'?'हर महीने 249 रुपये काटे जाएंगे':'ಪ್ರತಿ ತಿಂಗಳು 249 ರೂಪಾಯಿ ಪಾವತಿ';
          await checkout.setContent('<style>body{background:#edf3fa;padding:12px}article{background:white;color:#172439;border-radius:12px;padding:16px;font:21px/1.8 sans-serif}button{font:18px sans-serif;background:#174d78;color:white;padding:10px 20px;border:none;border-radius:8px}</style><article><div>'+copy+'</div><button>'+(code==='hin'?'आगे बढ़ें':'ಮುಂದುವರಿಸಿ')+'</button></article>');
          const png=await checkout.screenshot({encoding:'base64'});
          await checkout.close();
          await page.evaluate(data=>{
            const dt=new DataTransfer();
            dt.items.add(new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'checkout.png',{type:'image/png'}));
            const input=document.querySelector('#photo');input.files=dt.files;
            input.dispatchEvent(new Event('change'));
          },png);
          await page.waitForFunction(()=>!document.querySelector('textarea').disabled,{timeout:85000});
          const result=await page.$eval('textarea',el=>el.value);
          console.log(standalone?'File':'Cached PWA',code,JSON.stringify(result));
          assert.ok(result.includes(code==='hin'?'हर महीने':'ಪ್ರತಿ ತಿಂಗಳು'));
          assert.match(result,/\b249\b/);
          assert.ok(result.replace(/\s+/g,' ').includes(copy));
          assert.match(await page.$eval('#ocr-status',el=>el.textContent),/No warning check was run/);
          await page.click('#regional');
          assert.ok(await page.$eval('#verify-ocr',el=>document.activeElement===el));
          await page.click('#verify-ocr');
          await page.click('#regional');
          assert.match(await page.$eval('.results',el=>el.innerText),/Experimental/);
          // Only the Hindi checkout states a deduction. The Kannada price alone is ambiguous.
          assert.equal((await page.$$('.finding')).length,code==='hin'?1:0);
          if(code==='hin')assert.equal(await page.$eval('.finding blockquote',el=>el.textContent),result.trim());
          assert.doesNotMatch(await page.$eval('.results',el=>el.textContent),/No warning found/);
        }
      }
      // A rupee glyph can merge into the digits. Reject a confidently wrong amount.
      const bill=await browser.newPage();
      await bill.setOfflineMode(true);
      await bill.setViewport({width:480,height:145,deviceScaleFactor:2});
      for(const [code,copy] of [['eng','Your plan is billed monthly'],['hin','आपके खाते से हर महीने पैसे कटेंगे'],['kan','ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ']]){
        await bill.setContent('<div style="font:26px/2 sans-serif;padding:6px">'+copy+'<br>₹ 1,249.50</div>');
        const png=await bill.screenshot({encoding:'base64'});
        const [value,partial]=await page.evaluate(async(code,data)=>{
          let partial=false;
          const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'bill.png',{type:'image/png'});
          const value=await window.TrustLensOCR.read(file,()=>{},code,()=>{partial=true;});
          return [value,partial];
        },code,png);
        const digits=value.match(/[0-9.,]+/g)||[];
        if(digits.length)assert.deepEqual(digits,['1,249.50']);
        else assert.ok(partial,'Missing amount without warning');
        console.log(code,digits.length?'amount retained':'amount withheld with warning');
      }
      await bill.close();
      const fixture=name=>path.resolve(__dirname,'fixtures/ocr/development',name);
      const photo=await page.$('#photo');
      await page.select('#ocr-language','mixed');
      await photo.uploadFile(fixture('mixed.png'));
      await page.waitForSelector('#ocr-review-log button',{timeout:65000});
      const mixed=await page.$eval('textarea',el=>el.value);
      assert.match(mixed,/billed monthly/);
      assert.match(mixed,/\p{Script=Kannada}/u);assert.match(mixed,/\p{Script=Devanagari}/u);
      assert.ok(!await page.$('.finding'));
      assert.equal(await page.$eval('#image-review',el=>el.open),false);
      await page.click('#image-review > summary');
      await page.click('#ocr-review-log button');
      await page.waitForSelector('#ocr-review-log canvas:not([hidden])');
      await page.select('#ocr-language','eng');
      await photo.uploadFile(fixture('scroll.png'));
      await page.waitForSelector('#ocr-cancel:not([hidden])');
      await page.click('#ocr-cancel');
      assert.equal(await page.$eval('textarea',el=>el.value),'');
      assert.equal(await page.$eval('#ocr-review-log',el=>el.childElementCount),0);
      await page.click('#image-options > summary');
      await page.click('#ocr-threshold');
      await photo.uploadFile(fixture('low.jpg'));
      await page.waitForFunction(()=>document.getElementById('ocr-review-log').textContent.includes('threshold /'),{timeout:65000});
      assert.ok(!await page.$('.finding'));
      assert.deepEqual(requests,[]);
      await page.close();
    }
  }finally{await browser?.close();app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
