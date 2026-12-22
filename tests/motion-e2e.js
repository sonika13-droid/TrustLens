const assert=require('node:assert/strict'),pu=require('puppeteer-core');
(async()=>{
 const browser=await pu.launch({headless:true,executablePath:process.env.CHROME});
 try{
  const p=await browser.newPage();
  await p.setViewport({width:360,height:780});
  await p.setOfflineMode(true);
  await p.goto(require('url').pathToFileURL('documents/research/TrustLens-offline.html').href+'#home');
  await p.waitForSelector('.hero');
  await p.evaluate(()=>{window.moves=[];document.querySelector('main').addEventListener('animationstart',e=>{
   if(e.target===e.currentTarget)window.moves.push(e.animationName);
  })});
  async function go(id){
   await p.evaluate(id=>location.hash=id,id);
   await p.waitForFunction(id=>document.querySelector('nav [aria-current="page"]')?.dataset.route===id,{},id);
   await new Promise(r=>setTimeout(r,350));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.activeElement.id==='main'));
  }
  await go('check');await go('home');
  assert.deepEqual(await p.evaluate(()=>moves),['slide-next','slide-back']);
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await go('learn');
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
  await p.evaluate(()=>document.body.classList.add('senior'));await go('about');
  assert.equal(await p.evaluate(()=>moves.length),2);
  assert.equal(await p.$eval('meta[name="theme-color"]',m=>m.content),'#244ac2');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
