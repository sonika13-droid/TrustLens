// End-to-end: loads the unpacked extension in real Chrome, opens the demo page over HTTP,
// and checks what the content script found. Usage: node tests/e2e.js [screenshot.png]
const puppeteer = require('puppeteer-core');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.join(__dirname, '..');
const shot = process.argv[2];

const pdfs=new Map();
const server = http.createServer((req, res) => {
  if(pdfs.has(req.url)){
    res.writeHead(200,{'content-type':'application/pdf'});
    return res.end(pdfs.get(req.url));
  }
  if (req.url === '/checkout' || req.url === '/practice') {
    res.writeHead(200,{'content-type':'text/html'});
    return res.end(req.url === '/checkout'
      ? '<label><input type="checkbox" checked> Add insurance for $49</label><a href="/missing">Terms and Conditions</a>'
      : '<p>Exercise time remaining <span class="timer">00:05:00</span></p>');
  }
  const f = path.join(ROOT, 'demo', decodeURIComponent(req.url.split('?')[0].replace(/^\//, '') || 'loan-app.html'));
  if (!f.startsWith(path.join(ROOT, 'demo')) || !fs.existsSync(f)) { res.writeHead(404); return res.end('nope'); }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(f));
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new', pipe: false, ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--disable-extensions-except=' + ROOT, '--load-extension=' + ROOT, '--no-first-run', '--disable-features=DisableLoadExtensionCommandLineSwitch,DisableDisableExtensionsExceptCommandLineSwitch', '--window-size=1100,900'],
    defaultViewport: { width: 1100, height: 900 },
  });
  const sw = await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().includes('background.js'), { timeout: 15000 });
  const worker = await sw.worker();
  const fixture=await browser.newPage();
  const table='<h1>Key Fact Statement</h1><table><tr><th>Processing fee</th><td>INR 450</td></tr><tr><th>Schedule</th><td>Your plan is billed monthly until you cancel.</td></tr></table>';
  const scan='<canvas width="550" height="80"></canvas><script>document.querySelector("canvas").getContext("2d").fillText("Fee 450",15,40)</script>';
  for(const [name,html] of Object.entries({fee:table,scan,partial:table+'<div style="break-before:page">'+scan+'</div>',many:('<div style="break-after:page">'+table+'</div>').repeat(11)})){
    await fixture.setContent(html);pdfs.set('/'+name+'.pdf',Buffer.from(await fixture.pdf()));
  }
  pdfs.set('/large.pdf',Buffer.alloc(3*1024*1024+1));
  pdfs.set('/broken.pdf',Buffer.from('%PDF-1.7 corrupt'));
  await fixture.close();
  for(const key of pdfs.keys()){
    const answer=await worker.evaluate(url=>fetchText(url,url),base+key);
    console.log(key,answer.ok,answer.error);
    if(key==='/fee.pdf')require('node:assert/strict').match(answer.text||'',/Processing fee\s+INR 450/i);
    else require('node:assert/strict').deepEqual(answer,{ok:false,error:'Policy unavailable'});
  }
  const page = await browser.newPage();
  await page.goto(base + '/loan-app.html', { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 6500)); // let timer checks + policy fetch settle

  const getState = () => worker.evaluate(async (u) => {
    const [tab] = await chrome.tabs.query({ url: u + '/*' });
    return chrome.tabs.sendMessage(tab.id, { type: 'tl:getState' });
  }, base);
  const s = await getState();
  console.log('active:', s.active, '| page score:', s.pageScore, s.grade.label);
  console.log('DOM findings (' + s.domFindings.length + '):', [...new Set(s.domFindings.map((f) => f.type))].join(', '));
  console.log('Policy status:', s.policy.status, '| score', s.policy.score, '| sources:', s.policy.sources.map((x) => x.label + (x.error ? ' ERR ' + x.error : ' ok')).join('; '));
  console.log('Policy categories:', [...new Set(s.policy.findings.map((f) => f.category))].join(', '));

  const badge = await worker.evaluate(async (u) => { const [tab] = await chrome.tabs.query({ url: u + '/*' }); return chrome.action.getBadgeText({ tabId: tab.id }); }, base);
  console.log('Toolbar badge text:', badge);

  const fails = [];
  const need = (cond, msg) => { if (!cond) fails.push(msg); };
  const hasCard=async()=> (await (await page.createCDPSession()).send('Accessibility.getFullAXTree')).nodes.some(n=>n.role.value==='button'&&n.name?.value==='View details');
  need(await hasCard(),'automatic loan card');
  need(s.active, 'content script not active');
  for (const t of ['urgency', 'scarcity', 'prechecked', 'confirmshaming', 'cookie_no_reject', 'permission_request', 'bundled_consent'])
    need(s.domFindings.some((f) => f.type === t), 'DOM: missing ' + t);
  need(s.policy.sources.some((x) => !x.error), 'policy: linked terms.html was not fetched/analysed');
  need(s.policy.score >= 75, 'policy: score too low ' + s.policy.score);
  need(badge && badge !== '0', 'badge not set');

  if (shot) { await page.screenshot({ path: shot }); console.log('screenshot ->', shot); }

  // pre-agree guard: a real click on a high-risk "Get Money Now" must be intercepted...
  await page.click('#getmoney');
  await new Promise((r) => setTimeout(r, 400));
  const heldBack = await page.evaluate(() => window.__clicks);
  console.log('Guard: page click handler ran before confirmation?', heldBack !== 0 ? 'YES (bad)' : 'no (good)');
  need(heldBack === 0, 'guard did not intercept the click');
  if (shot) await page.screenshot({ path: shot.replace(/\.png$/, '-guard.png') });
  // ...Escape = "go back": still not submitted
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 200));
  need((await page.evaluate(() => window.__clicks)) === 0, 'Escape must not proceed');
  need(await page.evaluate(()=>document.activeElement.id==='getmoney'),'Escape focus');
  // click again, Tab to "I understand - continue", Enter -> now it goes through exactly once
  await page.click('#getmoney');
  await new Promise((r) => setTimeout(r, 300));
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 400));
  const after = await page.evaluate(() => window.__clicks);
  console.log('Guard: clicks after user confirmed =', after);
  need(after === 1, 'confirmed click should reach the page once, got ' + after);

  // A 320 CSS pixel viewport also approximates 200% zoom on a 640px screen.
  await page.setViewport({width:320,height:360,deviceScaleFactor:2});
  await page.evaluate(()=>{
    const b=document.createElement('button');
    b.id='second'; b.textContent='Agree'; b.onclick=()=>window.__clicks++;
    document.body.prepend(b); b.focus();
  });
  await page.keyboard.press('Enter');
  const cdp=await page.createCDPSession();
  const {nodes}=await cdp.send('Accessibility.getFullAXTree');
  const dialog=nodes.find(n=>n.role.value==='alertdialog');
  need(dialog && dialog.name.value && dialog.description?.value,'named and described screen reader dialog');
  if(dialog){
    const {model}=await cdp.send('DOM.getBoxModel',{backendNodeId:dialog.backendDOMNodeId});
    need(model.height<=360 && model.width<=320,'small-screen dialog fits');
  }
  need(await page.evaluate(()=>window.__clicks===1),'second action intercepted');
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  need(await page.evaluate(()=>window.__clicks===2 && document.activeElement.id==='second'),'second confirmation and focus');
  await page.setViewport({width:1100,height:900});

  // reload: the demo timer restarts at 09:59 -> should now be flagged as resetting
  await page.reload({ waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 4500));
  const s2 = await getState();
  const t2 = s2.domFindings.filter((f) => f.type === 'fake_timer');
  console.log('After reload, fake_timer findings:', t2.map((f) => f.title).join(' | ') || 'none');
  need(t2.length > 0, 'reload-reset timer not detected');

  await page.goto(base+'/checkout');
  await new Promise(r=>setTimeout(r,1500));
  const failed=await getState();
  need(await hasCard(),'automatic checkout card');
  need(failed.domFindings.some(f=>f.type==='prechecked') && failed.policy.status==='failed' && failed.policy.score===null,'unreadable checkout');
  await page.goto(base+'/practice');
  await new Promise(r=>setTimeout(r,700));
  need(!await page.$('trustlens-root')&&!(await getState()).active,'silent practice');
  need((await getState()).policy.status==='unchecked','practice unchecked');
  await page.evaluate(()=>setTimeout(()=>document.body.insertAdjacentHTML('beforeend',
    '<label><input type="checkbox" checked> Add insurance for $49</label><p>I agree to automatic payments every month from my bank account.</p><a href="/missing">Privacy Policy</a>'),200));
  await new Promise(r=>setTimeout(r,4100));
  const delayed=await getState();
  need(!delayed.domFindings.some(f=>['countdown','fake_timer'].includes(f.type)),'benign timer');
  need(delayed.domFindings.some(f=>f.type==='prechecked'),'delayed add-on');
  need(delayed.policy.status==='partial' && delayed.policy.score===null,'delayed partial policy');

  need(await hasCard(),'delayed automatic card');
  await page.evaluate(()=>{history.pushState({},'','/news');document.body.innerHTML='<h1>Loan news</h1>';});
  await new Promise(r=>setTimeout(r,700));
  need(!await page.$('trustlens-root')&&!(await getState()).active,'SPA returns to silence');
  await page.evaluate(()=>{document.body.innerHTML='<h1>Subscription</h1><p>Your plan is billed monthly until you cancel.</p><button>Subscribe</button>';document.querySelector('button').focus();});
  await new Promise(r=>setTimeout(r,800));
  need(await hasCard()&&await page.evaluate(()=>document.activeElement.textContent==='Subscribe'),'SPA subscription card without focus theft');
  const overlap=await page.evaluate(()=>{
    const r=document.querySelector('button').getBoundingClientRect();
    return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)!==document.querySelector('button');
  });
  need(!overlap,'warning card must leave checkout control reachable');
  await page.setViewport({width:760,height:620});
  await page.evaluate(()=>document.querySelector('button').style.cssText='position:fixed;left:250px;right:250px;top:0;bottom:0');
  await new Promise(r=>setTimeout(r,850));
  need(await hasCard(),'fit warning in space beside tall consent control');
  const popup=await browser.newPage();
  await popup.setViewport({width:240,height:420,deviceScaleFactor:2});
  await popup.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await popup.goto(new URL('/popup/popup.html',sw.url()).href);
  await popup.waitForSelector('#gradeLabel');
  await popup.setViewport({width:100,height:420});
  need(await popup.evaluate(()=>document.body.offsetWidth>=300),'popup must request a readable initial width');
  await popup.setViewport({width:240,height:420,deviceScaleFactor:2});
  await popup.keyboard.press('Tab');
  need(await popup.evaluate(()=>document.activeElement.matches(':focus-visible')),'popup keyboard focus');
  for(const language of ['en','hi','kn']){
    await popup.select('#lang',language);
    for(const id of ['settings','page']){
      await popup.click('[data-tab="'+id+'"]');
      need(await popup.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'narrow popup '+language+' '+id);
    }
  }
  await popup.select('#lang','en');await popup.close();
  // the policy page itself: clause highlighting
  const p2 = await browser.newPage();
  await p2.goto(base + '/terms.html', { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 3000));
  const hl = await p2.evaluate(() => (CSS.highlights ? [...CSS.highlights.keys()].map((k) => k + ':' + CSS.highlights.get(k).size).join(', ') : 'no highlight api'));
  console.log('terms.html highlights:', hl);
  need(/tl-high:\d+/.test(hl), 'policy page highlights missing');
  if (shot) await p2.screenshot({ path: shot.replace(/\.png$/, '-terms.png') });

  await browser.close(); server.close();
  if (fails.length) { console.error('\nFAILED:\n - ' + fails.join('\n - ')); process.exit(1); }
  console.log('\nE2E OK');
})().catch((e) => { console.error(e); process.exit(2); });
