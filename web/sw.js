// Only public app files. Never cache uploaded content, requests with queries or registry traffic.
const version='trustlens-literacy-ec142e4f93b4fdb04078b2b5';
const assets=['/','/styles.css','/icon.png','/icon192.png','/icon512.png','/manifest.webmanifest',
  '/shared/i18n.js','/shared/policy-engine.js','/app.js','/simulators.js','/access.js',
  '/ocr.js','/ocr-assets.js','/ml.js','/ml-results.json','/results.json','/results.csv','/api/patterns'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())
    if(key.startsWith('trustlens-literacy-')&&key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin||u.search||!assets.includes(u.pathname))return;
  e.respondWith(caches.open(version).then(async c=>(await c.match(u.pathname))||fetch(e.request)));
});