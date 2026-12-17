const test=require('node:test'),assert=require('node:assert/strict');
const read=p=>require('fs').readFileSync(require.resolve('../src/'+p),'utf8');
const page='https://shop.example/checkout',blocked=['https://terms.example/terms','https://shop.example:8443/terms','http://shop.example/terms','https://shop.example/terms?ref=test','https://user@shop.example/terms'];
test('unsafe policy URLs never reach fetch and redirects are refused',async()=>{
 const requests=[],listener={addListener(){}};
 const c={URL,TextDecoder,AbortController,setTimeout,clearTimeout,chrome:{tabs:{onUpdated:listener},runtime:{onInstalled:listener,onMessage:listener}},
 fetch:async(url,options)=>{requests.push({url,options});return new Response('Terms')}};
 require('node:vm').runInNewContext(read('background.js'),c);
 for(const url of blocked)assert.equal((await c.fetchText(url,page)).ok,false,url);
 assert.equal(requests.length,0);
 assert.ok((await c.fetchText('https://shop.example/terms',page)).ok);
 assert.equal(requests[0].options.redirect,'error');
 assert.equal(requests[0].options.credentials,'omit');
 assert.equal(requests[0].options.referrerPolicy,'no-referrer');
});
test('link discovery excludes remote and query URLs before messaging',()=>{
 const doc=new(require('jsdom').JSDOM)([...blocked,'/terms#fees'].map(url=>'<a href="'+url+'">Terms</a>').join(''),{url:page}).window.document;
 const s=read('content.js');
 const links=Function('document','location','URL',s.slice(s.indexOf('const POLICY_LINK'),s.indexOf('function consentText'))+';return findPolicyLinks()')(doc,doc.location,URL);
 assert.deepEqual(links.map(l=>l.url),['https://shop.example/terms']);
});