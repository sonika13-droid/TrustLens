// Only public app files. Never cache uploaded content, requests with queries or registry traffic.
const version='trustlens-literacy-be4508b06a09791b4275ad1e';
const assets=['/','/styles.css','/icon.png','/icon192.png','/icon512.png','/manifest.webmanifest',
  '/shared/i18n.js','/shared/warning-reader.js','/shared/policy-engine.js','/app.js','/shared/regional.js','/literacy.js','/simulators.js','/access.js',
  '/ocr.js','/ocr-assets.js','/ml.js','/ml-results.json','/results.json','/results.csv','/patterns.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())
    if(key.startsWith('trustlens-literacy-')&&key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  // Resolve only public app navigations to the clean shell. Never store the incoming query.
  const shell=e.request.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html');
  if(!shell&&(u.search||!assets.includes(u.pathname)))return;
  const key=shell?'/':u.pathname;
  e.respondWith(caches.open(version).then(async c=>(await c.match(key))||fetch(shell?'/':e.request)));
});