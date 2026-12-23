const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const pu=require('puppeteer-core'),{build}=require('../tools/extension-build');
const server=http.createServer((req,res)=>{
 const name=req.url.split('/').pop();
 if(!['trial.html','basket.html','checkout.js','checkout.css'].includes(name)){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html; charset=utf-8');
 res.end(fs.readFileSync('web/practice/'+name));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.TL_PUBLIC_DEMO==='1'?'https://trustlens-taupe.vercel.app':'http://127.0.0.1:'+server.address().port;
 try{
  for(const target of ['desktop','android']){
   const b=await pu.launch({executablePath:process.env.CHROME,headless:true,pipe:true,enableExtensions:true});
   try{
    const ext=await b.installExtension(build(target));
    const tab=await b.newPage(),popup=await b.newPage();
    if(target==='android')await tab.setViewport({width:360,height:800,isMobile:true,hasTouch:true});
    await popup.goto('chrome-extension://'+ext.id+'/popup/popup.html');
    await tab.bringToFront();
    for(const name of ['basket','trial']){
     const resp=await tab.goto(base+'/practice/'+name+'.html');
     assert.equal(resp.status(),200);
     await new Promise(r=>setTimeout(r,2200));
     const s=await popup.evaluate(async()=>{
      const [t]=await chrome.tabs.query({active:true,currentWindow:true});
      return chrome.tabs.sendMessage(t.id,{type:'tl:getState'});
     });
     const cues=[...s.domFindings.map(f=>f.type),...s.policy.findings.map(f=>f.category)];
     console.log(target,name,cues);
     assert.ok(s.active&&cues.includes(name==='basket'?'prechecked':'auto_debit'));
     await tab.$eval('#option',e=>e.click());
     assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     assert.ok(await tab.evaluate(()=>document.querySelector('#total')?.textContent==='₹499'||document.querySelector('#terms')?.hidden));
    }
   }finally{await b.close();}
  }
 }finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
