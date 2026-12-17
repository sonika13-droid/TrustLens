// TrustLens background service worker.
// Two jobs: (1) toolbar badge, (2) fetch a site's own policy pages for the content script
// (cross-origin fetches must happen here). No data is sent to any TrustLens server — there is none.

const MAX_BYTES = 3 * 1024 * 1024;
const COLORS = { low: '#16a34a', moderate: '#d97706', high: '#dc2626', severe: '#7f1d1d' };

function isPrivateHost(h) {
  h = h.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h === '[::1]' || h.startsWith('[')) return true;
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

let pdfQueue=Promise.resolve();
function parsePdf(data){
  const run=async()=>{
    let timer;
    try{
      if(!await chrome.offscreen.hasDocument())await chrome.offscreen.createDocument({
        url:'src/pdf/reader.html',reasons:['WORKERS'],justification:'Read policy text with a local PDF worker'
      });
      let raw='';
      for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
      const result=await Promise.race([chrome.runtime.sendMessage({type:'tl:pdf',bytes:btoa(raw)}),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),15000);})]);
      if(result?.ok)return result;
    }catch{}finally{
      clearTimeout(timer);
      if(chrome.offscreen)await chrome.offscreen.closeDocument().catch(()=>{});
    }
    return {ok:false,error:'Policy unavailable'};
  };
  pdfQueue=pdfQueue.then(run,run);
  return pdfQueue;
}

async function fetchText(url, pageUrl) {
  let u, p;
  try { u = new URL(url); p = new URL(pageUrl); } catch (e) { return { ok: false, error: 'Bad URL' }; }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, error: 'Unsupported link type' };
  // Never let a page make us probe someone's private network.
  if (isPrivateHost(u.hostname) && u.hostname !== p.hostname) return { ok: false, error: 'Blocked: private address' };
  const unavailable = { ok: false, error: 'Policy unavailable' };

  if(u.origin!==p.origin || u.username || u.password || u.search)return unavailable;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(u.href, { credentials: 'omit', redirect: 'error', signal: ctl.signal, referrerPolicy: 'no-referrer', cache: 'no-store' });
    if (!res.ok) return { ok: false, error: 'HTTP ' + res.status };
    const type = res.headers.get('content-type') || '';
    const pdf=/application\/pdf/i.test(type)||/\.pdf$/i.test(u.pathname);
    if (!pdf && !/html|text\/plain|xml/i.test(type)) return { ok: false, error: 'Not an HTML page (' + (type.split(';')[0] || 'unknown') + ')' };
    const len = Number(res.headers.get('content-length') || 0);
    if (len > MAX_BYTES) return unavailable;
    const reader = res.body?.getReader();
    if (!reader) return unavailable;
    const decoder = new TextDecoder();
    const chunks=[]; let size = 0;
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); return unavailable; }
      chunks.push(value);
    }
    const bytes=new Uint8Array(size);
    let offset=0;
    for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    if(pdf)return parsePdf(bytes);
    const text=decoder.decode(bytes);
    if (text.slice(0,1024).includes('%PDF-')) return unavailable;
    return { ok: true, text };
  } catch (e) {
    return { ok: false, error: e.name === 'AbortError' ? 'Timed out' : 'Could not fetch' };
  } finally { clearTimeout(timer); }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !sender.tab) return false; // only accept messages from our own content scripts
  if (msg.type === 'tl:fetchText') {
    fetchText(String(msg.url), sender.tab.url).then(sendResponse);
    return true;
  }
  if (msg.type === 'tl:badge') {
    const tabId = sender.tab.id;
    chrome.action.setBadgeText({ tabId, text: msg.count > 0 ? String(Math.min(msg.count, 99)) : '' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: COLORS[msg.level] || COLORS.low });
    return false;
  }
  return false;
});

chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === 'loading') chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
});

chrome.runtime.onInstalled.addListener((d) => {
  if (d.reason === 'install') chrome.storage.local.set({ enabled: true, highlights: true, chip: true, autoPolicy: true, disabledHosts: [], guard: true });
});
