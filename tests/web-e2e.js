const {createApp}=require('../server/server');
const assert=require('node:assert/strict');
const puppeteer=require('puppeteer-core');
(async()=>{
  const app=createApp({dbPath:':memory:',reporting:false});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true});
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
    await page.setViewport({width:320,height:680});
    await page.goto('http://127.0.0.1:'+app.server.address().port+'/#practice');
    for(const answer of [0,1,2,0,1,2]){
      await page.focus('[data-answer="'+answer+'"]');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
    }
    assert.match(await page.$eval('main',e=>e.innerText),/6 of 6 correct/);
    await page.emulateMediaType('print');
    assert.ok(await page.$eval('#assessment',e=>e.getBoundingClientRect().height>0));
    await page.emulateMediaType('screen');
    // After print emulation, let the screen header settle before clicking.
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.locator('#access').click();
    await page.waitForSelector('#access[aria-expanded="true"]',{timeout:3000});
    assert.ok(await page.$eval('#senior',e=>e===document.activeElement));
    await page.keyboard.press('Escape');
    assert.ok(await page.$eval('#access',e=>e===document.activeElement&&e.getAttribute('aria-expanded')==='false'));
    await page.keyboard.press('Enter');
    await page.click('#senior');
    await page.click('#contrast');
    await page.select('#size','largest');
    for(const id of ['home','money','traps','check','practice']){
      await page.click('nav a[href="#'+id+'"]');
      await page.waitForFunction(id=>document.querySelector('nav a.on').dataset.route===id&&document.querySelector('main h1'),{},id);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320,'Extra-large layout: '+id);
    }
    await page.click('#reset-access');
    await page.click('#access');
    for(const lang of ['hi','kn','en']){
      await page.select('#lang',lang);
      await page.waitForSelector('.takeaway[lang='+lang+']');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
    }
    await page.emulateMediaType('print');
    assert.equal(await page.$eval('.practice',e=>getComputedStyle(e).display),'none');
    await page.emulateMediaType('screen');
    await page.click('a[href="#check"]');
    await page.waitForSelector('textarea');
    await page.locator('.summary-only .btn').click();
    assert.ok(await page.$eval('textarea',e=>e===document.activeElement&&e.getAttribute('aria-invalid')==='true'));
    await page.focus('.skip');await page.keyboard.press('Enter');
    assert.ok(await page.evaluate(()=>location.hash==='#check'&&document.activeElement.id==='main'));
    await page.type('textarea','UniqueTestToken Your music plan is billed monthly until you cancel.');
    await page.click('.summary-only .btn');
    await page.waitForSelector('.finding');
    await page.emulateMediaType('print');
    assert.ok(!(await page.$eval('main',e=>e.innerText)).includes('UniqueTestToken'));
    assert.ok(await page.$$eval('textarea,.private-source',els=>els.every(e=>getComputedStyle(e).display==='none')));
    await page.emulateMediaType('screen');
    // Stop the result scroll and restore the screen header after print layout.
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForFunction(()=>document.querySelector('nav a[href="#research"]').getBoundingClientRect().height>0);
    await page.click('nav a[href="#research"]');
    await page.waitForFunction(()=>location.hash==='#research');
    await page.waitForSelector('meter');
    assert.equal((await page.$$('meter')).length,9);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
    for(const offline of [false,true]){
      if(offline){
        await page.setOfflineMode(true);
        const file=require('node:path').resolve(__dirname,'../documents/research/TrustLens-offline.html');
        await page.goto(require('node:url').pathToFileURL(file).href);
      }
      const click=id=>page.click('[data-act="'+id+'"]');
      const width=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
      await page.click('nav a[href="#money"]');
      await page.waitForSelector('#gap');
      assert.equal(await page.$eval('#gap',e=>e.textContent),'₹3,699');
      await page.focus('#cover');await page.keyboard.press('Space');
      assert.equal(await page.$eval('#gap',e=>e.textContent),'₹3,200');
      await page.focus('#cycles');await page.keyboard.press('Home');
      assert.equal(await page.$eval('#renewal-total',e=>e.textContent),'₹0');
      await click('reset');
      for(const lang of ['kn','hi','en']){
        await page.select('#lang',lang);
        await page.waitForSelector('.sim[lang='+lang+']');
        await width();
      }
      await page.click('nav a[href="#traps"]');
      await page.waitForSelector('#bag-extra');
      await page.click('#bag-extra');
      assert.equal(await page.$eval('#cart-total',e=>e.textContent),'₹600');
      for(const choices of [['buy'],['wait','reload','pause'],['skip'],['sale'],['cancel','keep'],['allow']]){
        await width();
        for(const id of choices) await click(id);
        await width();
        assert.ok(await page.$eval('.debrief',e=>e===document.activeElement));
        await click('next');
      }
      assert.equal((await page.$$('.scene li')).length,6);
      await width();
      await page.emulateMediaType('print');
      assert.equal(await page.$eval('.scene',e=>getComputedStyle(e).display),'none');
      await page.emulateMediaType('screen');
    }
    assert.deepEqual(errors,[]);
    console.log('Web E2E OK · keyboard quiz, three checklist languages, print privacy, mobile width, report, online and offline simulators and GET-only requests');
  }finally{await browser?.close();app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
