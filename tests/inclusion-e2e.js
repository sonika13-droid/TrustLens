// Automated WCAG-related samples, not a conformance determination.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await require('puppeteer-core').launch({executablePath:process.env.CHROME,headless:true});
 try{
  const p=await browser.newPage(),problems=[],requests=[];
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await p.setOfflineMode(true);
  await p.setViewport({width:320,height:760});
  await p.goto(pathToFileURL(resolve('documents/research/TrustLens-offline.html')).href+'#check');
  for(const [lang,text] of [['en','हर महीने 249 रुपये काटे जाएंगे।'],['hi','प्रोसेसिंग शुल्क २% देना होगा।'],['kn','ರದ್ದು ಮಾಡಲು ಶಾಖೆಗೆ ಹೋಗಬೇಕು.']]){
    await p.select('#lang',lang);
    await p.waitForFunction(l=>document.querySelector('.summary-only')?.lang===l,{},lang);
    await p.evaluate(s=>{
      const ta=document.querySelector('textarea');ta.value=s;ta.dispatchEvent(new Event('input'));
    },text);
    await p.focus('#regional');await p.keyboard.press('Enter');
    assert.ok(await p.$eval('.results',e=>e===document.activeElement&&e.getAttribute('aria-live')==='polite'));
    assert.equal(await p.$eval('.finding blockquote',e=>e.textContent),text.slice(0,-1));
    await p.emulateMediaType('print');
    assert.equal(await p.$eval('.finding blockquote',e=>getComputedStyle(e).display),'none');
    await p.emulateMediaType('screen');
    for(const scheme of ['light','dark','contrast']){
      await p.emulateMediaFeatures([{name:'prefers-color-scheme',value:scheme==='dark'?'dark':'light'},{name:'prefers-reduced-motion',value:'reduce'}]);
      const audit=await p.evaluate(mode=>{
        const q=s=>document.querySelector(s),css=s=>getComputedStyle(q(s));
        const toggle=(s,v)=>{if(q(s).checked!==v)q(s).click()};
        toggle('#contrast',mode==='contrast');toggle('#senior',mode==='contrast');
        const errors=[];
        const lum=c=>c.match(/\d+/g).slice(0,3).map(n=>n/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
          .reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
        const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
        const stop=q('#stop'),hidden=stop.hidden;
        stop.hidden=false;
        if(ratio(css('#stop').color,css('#stop').backgroundColor)<4.5)errors.push('Stop contrast');
        stop.hidden=hidden;
        const field=css('textarea');
        const boundary=ratio(field.borderColor,field.backgroundColor);
        if(boundary<3)errors.push('field outline '+boundary.toFixed(2));
        for(const [selector,bg] of [['.summary-only .lead','body'],['.finding blockquote','.finding'],['#regional','#regional'],['textarea','textarea']]){
          if(ratio(css(selector).color,css(bg).backgroundColor)<4.5)errors.push('text contrast '+selector);
        }
        if(q('textarea').getAttribute('aria-label')&&!q('textarea').getAttribute('aria-label').includes(q('.input-label').innerText))errors.push('label in name');
        if(mode==='contrast'&&parseFloat(field.fontSize)<parseFloat(css('body').fontSize))errors.push('small senior input');
        if(css('html').scrollBehavior!=='auto')errors.push('motion');
        if(!q('#lang').closest('label').textContent.trim()||!q('#settings').getAttribute('aria-label'))errors.push('label');
        if(q('#lang').getBoundingClientRect().top<q('nav').getBoundingClientRect().top&&
           !(q('#lang').compareDocumentPosition(q('nav'))&Node.DOCUMENT_POSITION_FOLLOWING))errors.push('header order');
        for(const e of document.querySelectorAll('button,textarea,select,nav a,input')){
          const r=e.getBoundingClientRect();
          if(r.width&&(r.width<24||r.height<24))errors.push('small target '+e.id);
        }
        return {errors,boundary};
      },scheme);
      if(lang==='en')console.log(scheme,'field boundary',audit.boundary.toFixed(2));
      problems.push(...audit.errors);
      for(const width of [320,360,390,768]){
        await p.setViewport({width,height:760});
        if(!await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))problems.push('overflow '+lang+' '+scheme+' '+width);
      }
      await p.setViewport({width:320,height:760});
      await p.evaluate(()=>document.documentElement.style.fontSize='200%');
      if(!await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))problems.push('200% text overflow '+lang+' '+scheme);
      await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await p.focus('#policy-text');await p.keyboard.press('Tab');
      assert.ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2));
    }
  }
  assert.deepEqual(requests,[]);
  console.log('Issues',JSON.stringify([...new Set(problems)]));
  assert.deepEqual([...new Set(problems)],[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
