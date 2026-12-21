const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),{JSDOM}=require('jsdom');
const read=name=>fs.readFileSync(name,'utf8');
test('active native speech highlights word boundaries and ignores stale events',t=>{
 const w=new JSDOM('',{runScripts:'outside-only'}).window;t.after(()=>w.close());
 let id;w.prompt=(name,payload)=>{if(name==='trustlens.speak')id=JSON.parse(payload).id;return 'ok'};
 w.eval(read('android/receive.js'));
 const words=[];w.TrustLensNative.speak({voice:{name:'local'},text:'Check fees',rate:1,onboundary:e=>words.push(e.charIndex)});
 w.TrustLensNative.progress(id,6,10);
 w.TrustLensNative.cancel();w.TrustLensNative.progress(id,0,5);
 assert.deepEqual(words,[6]);
 assert.match(read('android/ShareActivity.java'),/onRangeStart/);
});
test('both extension surfaces load the local warning reader and offer controls',()=>{
 assert.ok(require('../manifest.json').content_scripts[0].js.includes('src/warning-reader.js'));
 for(const f of ['src/content.js','popup/popup.js'])assert.match(read(f),/TrustLensReader\?\.control/);
});
test('a skip navigation shortcut is not a hidden decline choice',()=>{
 const w=new JSDOM('<a href="#main" style="font-size:9px">Skip to main content</a>').window;
 try{assert.equal(require('../src/dom-analyzer').create({doc:w.document,win:w,isVisible:()=>true}).scan().findings.length,0)}finally{w.close()}
});

test('warning narration cannot repeat the text of a disguised decline button',()=>{
 const w=new JSDOM('<button style="font-size:9px">No thanks private-marker</button>').window;
 try{
  const f=require('../src/dom-analyzer').create({doc:w.document,win:w,isVisible:()=>true}).scan().findings[0];
  assert.match(f.snippet,/private-marker/);
  assert.doesNotMatch(f.detail,/private-marker/);
 }finally{w.close()}
});
test('Android details do not advertise linked policy access',()=>{
 assert.match(read('src/content.js'),/mobile \? null : h\('button', \{ onclick: \(\) => runPolicy/);
});
