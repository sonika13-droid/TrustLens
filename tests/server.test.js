const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../server/server.js');

async function boot(opts = {}) {
  const app = createApp(Object.assign({ reporting:true, dbPath: ':memory:', kAnon: 3, adminToken: 'secret-token', rateLimit: 100 }, opts));
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  const post = (body, raw) => fetch(base + '/api/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw ?? JSON.stringify(body) });
  return { app, base, post, get: (p) => fetch(base + p) };
}
const good = (host = 'quickcash.example.com') => ({ host, patterns: { fake_timer: 1, prechecked: 2 }, categories: ['contact_access'], domScore: 80, policyScore: 90, v: '1.0.0' });

test('accepts a valid report; site stays private until k reports', async () => {
  const { app, post, get, base } = await boot();
  try {
    assert.strictEqual((await post(good('www.QuickCash.example.com'))).status, 201);
    assert.strictEqual((await post(good())).status, 201);
    assert.strictEqual((await (await get('/api/sites')).json()).sites.length, 0, 'published below k');
    assert.strictEqual((await get('/api/sites/quickcash.example.com')).status, 404);
    await post(good());
    await approve(base);
    const sites = (await (await get('/api/sites')).json()).sites;
    assert.strictEqual(sites.length, 1);
    assert.strictEqual(sites[0].host, 'quickcash.example.com'); // www stripped, lowercased
    assert.strictEqual(sites[0].reports, 3);
    assert.deepStrictEqual(sites[0].topPatterns, ['prechecked', 'fake_timer']);
    const st = await (await get('/api/stats')).json();
    assert.strictEqual(st.totalReports, 3); assert.strictEqual(st.publishedSites, 1);
  } finally { app.close(); }
});

test('rejects anything that could carry personal data', async () => {
  const { app, post } = await boot();
  try {
    const bad = [
      { ...good(), url: 'https://quickcash.example.com/user/42?token=abc' },     // extra field
      { ...good(), text: 'my phone is 9999999999' },                             // extra field
      { ...good(), host: 'https://quickcash.example.com/path' },                // not a bare host
      { ...good(), host: '192.168.1.5' },                                        // IP
      { ...good(), host: 'router.local' },                                       // private suffix
      { ...good(), host: 'localhost' },
      { ...good(), patterns: { 'drop table': 1 } },                              // unknown pattern
      { ...good(), categories: ['my_secret_note'] },                             // unknown category
      { ...good(), patterns: {}, categories: [] },                               // nothing to report
      { ...good(), domScore: 1000 },
      { ...good(), patterns: { fake_timer: 'lots' } },
    ];
    for (const b of bad) assert.strictEqual((await post(b)).status, 400, JSON.stringify(b));
    assert.strictEqual((await post(null, '{not json')).status, 400);
    assert.strictEqual((await post(null, JSON.stringify({ host: 'a.com', pad: 'x'.repeat(6000) }))).status, 413);
    const r = await fetch(app.server.address() && `http://127.0.0.1:${app.server.address().port}/api/reports`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' });
    assert.strictEqual(r.status, 415);
  } finally { app.close(); }
});

test('rate limiting', async () => {
  const { app, post } = await boot({ rateLimit: 3 });
  try {
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await post(good())).status);
    assert.deepStrictEqual(codes, [201, 201, 201, 429, 429]);
  } finally { app.close(); }
});

test('admin takedown needs the token and removes a site', async () => {
  const { app, post, get, base } = await boot();
  try {
    for (let i = 0; i < 3; i++) await post(good());
    assert.strictEqual((await fetch(base + '/api/admin/sites/quickcash.example.com', { method: 'DELETE' })).status, 401);
    assert.strictEqual((await fetch(base + '/api/admin/sites/quickcash.example.com', { method: 'DELETE', headers: { authorization: 'Bearer wrong-token' } })).status, 401);
    const ok = await fetch(base + '/api/admin/sites/quickcash.example.com', { method: 'DELETE', headers: { authorization: 'Bearer secret-token' } });
    assert.strictEqual((await ok.json()).deleted, 3);
    assert.strictEqual((await (await get('/api/sites')).json()).sites.length, 0);
  } finally { app.close(); }
});

test('CSV export is safe, search works, static files and path traversal', async () => {
  const { app, post, get, base } = await boot({ kAnon: 1 });
  try {
    await post(good('alpha.example.com')); await post(good('beta.example.org'));
    await approve(base,'alpha.example.com'); await approve(base,'beta.example.org');
    assert.strictEqual((await (await get('/api/sites?q=alpha')).json()).sites.length, 1);
    assert.strictEqual((await (await get('/api/sites?q=%25')).json()).sites.length, 0, 'LIKE wildcard must be escaped');
    const csv = await (await get('/api/export.csv')).text();
    assert.match(csv, /^host,reports/); assert.match(csv, /alpha\.example\.com/);
    assert.strictEqual((await get('/api/patterns')).status, 200);
    const idx = await get('/');
    assert.strictEqual(idx.status, 200);
    assert.match(idx.headers.get('content-security-policy'), /default-src 'self'/);
    assert.strictEqual((await get('/shared/policy-engine.js')).status, 200);
    const t = await new Promise((resolve) => require('node:http').get(base.replace('http://', 'http://') + '/..%2f..%2fetc%2fpasswd', (r) => resolve(r.statusCode)));
    assert.ok([403, 404].includes(t), 'traversal status ' + t);
  } finally { app.close(); }
});

test('right of reply: operators can file a dispute; only admins can read/resolve', async () => {
  const { app, base } = await boot();
  try {
    const post = (b) => fetch(base + '/api/disputes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
    assert.strictEqual((await post({ host: 'quickcash.example.com', message: 'We removed the fake timer last week.', contact: 'ops@quickcash.example.com' })).status, 201);
    assert.strictEqual((await post({ host: 'quickcash.example.com', message: 'short' })).status, 400);
    assert.strictEqual((await post({ host: 'localhost', message: 'a perfectly long message here' })).status, 400);
    assert.strictEqual((await post({ host: 'quickcash.example.com', message: 'a perfectly long message here', extra: 1 })).status, 400);
    assert.strictEqual((await fetch(base + '/api/admin/disputes')).status, 401);
    const auth = { authorization: 'Bearer secret-token' };
    const list = (await (await fetch(base + '/api/admin/disputes', { headers: auth })).json()).disputes;
    assert.strictEqual(list.length, 1); assert.strictEqual(list[0].status, 'open');
    assert.strictEqual((await fetch(base + '/api/admin/disputes/' + list[0].id + '/resolve', { method: 'POST', headers: auth })).status, 200);
    assert.strictEqual((await (await fetch(base + '/api/admin/disputes', { headers: auth })).json()).disputes[0].status, 'resolved');
    // disputes are never exposed publicly
    assert.ok(!(await (await fetch(base + '/api/stats')).text()).includes('fake timer'));
  } finally { app.close(); }
});

test('only completed policy checks count, including genuine zero', async () => {
  const {app,post,get,base}=await boot({kAnon:1});
  try {
    await post({...good(),policyScore:undefined});
    const site=async()=> { await approve(base); return (await (await get('/api/sites')).json()).sites[0]; };
    assert.equal((await site()).avgPolicyScore,null);
    await post(good()); await post({...good(),policyScore:0});
    assert.equal((await site()).completedChecks,2);
    assert.equal((await site()).avgPolicyScore,45);
  } finally {app.close();}
});

test('pilot rejects reports and dispute forms by default',async()=>{
  const {app,post,base}=await boot({reporting:undefined});
  try {
    assert.equal((await post(good())).status,403);
    assert.equal((await fetch(base+'/api/disputes',{method:'POST'})).status,403);
  } finally {app.close();}
});
test('publication requires authenticated dated review of current submissions',async()=>{
  const {app,post,get,base}=await boot({reporting:true});
  try {
    for(let i=0;i<4;i++) await post(good());
    const sites=async()=> (await (await get('/api/sites')).json()).sites;
    assert.equal((await sites()).length,0);
    assert.equal((await (await get('/api/stats')).json()).publishedSites,0);
    assert.ok(!(await (await get('/api/export.csv')).text()).includes(good().host));
    assert.equal((await approve(base,good().host,'','wrong')).status,401);
    assert.equal((await approve(base,good().host,'')).status,400);
    assert.equal((await approve(base)).status,200);
    const [site]=await sites();
    assert.equal(site.reviewReason,'Reviewed fictional example');
    assert.equal(site.reviewDate,new Date().toISOString().slice(0,10));
    await post(good());
    assert.equal((await sites()).length,0);
  } finally {app.close();}
});
function approve(base,host=good().host,reason='Reviewed fictional example',token='secret-token'){
  return fetch(base+'/api/admin/sites/'+host+'/approve',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({reason})});
}

test('aggregate statistics include only currently reviewed submissions',async()=>{
 const {app,post,get,base}=await boot();
 try{
  const stats=async()=> (await get('/api/stats')).json();
  for(let i=0;i<3;i++)await post(good());
  const before=await stats();
  assert.equal(before.totalReports,0);
  assert.deepEqual(before.patterns,[]);assert.deepEqual(before.policyRisks,[]);assert.deepEqual(before.last30Days,[]);
  await approve(base);
  assert.equal((await stats()).totalReports,3);
  await post(good());
  assert.equal((await stats()).totalReports,0);
 }finally{app.close()}
});
test('invalid limits fail closed before opening storage',()=>{
 for(const options of [{kAnon:0},{kAnon:1.5},{rateLimit:NaN},{rateLimit:-1}]){
  assert.throws(()=>createApp({dbPath:':memory:',...options}),/positive integer/);
 }
});
test('admin access requires bearer format and limits repeated failures separately',async()=>{
 const {app,base,post}=await boot({rateLimit:2});
 try{
  const auth=authorization=>fetch(base+'/api/admin/disputes',{headers:{authorization}});
  assert.equal((await auth(app.cfg.adminToken)).status,401);
  assert.equal((await auth('Bearer invalid')).status,401);
  assert.equal((await auth('Bearer invalid')).status,429);
  assert.equal((await post(good())).status,201);
  assert.equal((await auth('Bearer '+app.cfg.adminToken)).status,200);
 }finally{app.close()}
});

test('configured submission minimum cannot be lowered below three through environment',()=>{
 const previous=process.env.K_ANON;
 try{
  process.env.K_ANON='2';
  assert.throws(()=>createApp({dbPath:':memory:'}),/at least 3/);
 }finally{
  if(previous===undefined)delete process.env.K_ANON;
  else process.env.K_ANON=previous;
 }
});
