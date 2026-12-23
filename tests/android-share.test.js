const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('Android system bars and keyboard reserve space outside the scrolling WebView',()=>{
 const src=read('ShareActivity.java');
 assert.match(src,/FrameLayout/);
 assert.doesNotMatch(src,/view\.setOnApplyWindowInsetsListener/);
 assert.match(src,/Type\.ime\(\)/);
});
test('launcher, screenshot selection and offline Android speech are wired',()=>{
 const manifest=read('AndroidManifest.xml'),src=read('ShareActivity.java');
 for(const key of ['android.intent.category.LAUNCHER','android.intent.action.TTS_SERVICE'])assert.ok(manifest.includes(key),key);
 for(const key of ['onShowFileChooser','ACTION_OPEN_DOCUMENT','isNetworkConnectionRequired','KEY_FEATURE_NOT_INSTALLED','ACTION_INSTALL_TTS_DATA','onJsPrompt','shutdown()'])assert.ok(src.includes(key),key);
 assert.doesNotMatch(src,/FLAG_SECURE/);
});
test('Android speech resolves only the active request',()=>{
 const w=new(require('jsdom').JSDOM)('',{runScripts:'outside-only'}).window;
 const ids=[];w.prompt=(k,p)=>{if(k==='trustlens.speak')ids.push(JSON.parse(p).id);return 'ok';};
 w.eval(read('receive.js'));let done=0;
 const u={voice:{name:'en-IN'},text:'Hello',rate:1,onend:()=>done++};
 w.TrustLensNative.speak(u);w.TrustLensNative.cancel();w.TrustLensNative.speak(u);
 w.TrustLensNative.finish(ids[0],true);assert.equal(done,0);
 w.TrustLensNative.finish(ids[1],true);assert.equal(done,1);w.close();
});
const read=f=>fs.readFileSync(require('path').join(__dirname,'..','android',f),'utf8');
test('Android share receiver is local and rejects arbitrary file sources',()=>{
 const manifest=read('AndroidManifest.xml'),src=read('ShareActivity.java');
 assert.match(manifest,/android.intent.action.SEND/);
 assert.doesNotMatch(manifest,/uses-permission/);
 assert.match(src,/setBlockNetworkLoads\(true\)/);
 assert.match(src,/setAllowFileAccess\(false\)/);
 assert.match(src,/FLAG_GRANT_READ_URI_PERMISSION/);
 assert.match(src,/"content".equals/);
 assert.doesNotMatch(src,/addJavascriptInterface|setAllowUniversalAccessFromFileURLs\(true/);
});
test('shared content stays editable and does not trigger analysis or navigation',()=>{
 const w=new(require('jsdom').JSDOM)('<textarea id="policy-text"></textarea><input type=file id=photo>',{runScripts:'outside-only'}).window;
 w.eval(read('receive.js'));
 const text='<script>location.href="https://example.org"</script>';
 w.receiveShare('text/plain',text);
 assert.equal(w.document.querySelector('textarea').value,text);
 assert.equal(w.document.querySelectorAll('script').length,0);
 assert.equal(w.location.href,'about:blank');
 assert.throws(()=>w.receiveShare('text/html','any'));
 assert.throws(()=>w.receiveShare('text/plain','a'.repeat(50001)));
 let file;
 w.DataTransfer=class {items={add:f=>file=f};files=[]};
 const input=w.document.querySelector('input');Object.defineProperty(input,'files',{writable:true});
 let changes=0;input.onchange=()=>changes++;
 w.receiveShare('image/png','aGVsbG8=');
 assert.equal(file.size,5);assert.equal(file.type,'image/png');assert.equal(changes,1);
 w.close();
});
test('Android screenshot export requires an explicit tap and a local destination',()=>{
 const w=new(require('jsdom').JSDOM)('<div class="reader"><button id="access"></button></div><select id="lang"><option>en</option></select>',{runScripts:'outside-only'}).window;
 const commands=[];w.prompt=k=>commands.push(k);
 w.eval(read('receive.js'));
 assert.deepEqual(commands,[]);
 const button=w.document.querySelector('#save-screen');
 assert.equal(button.textContent,'Save screenshot');button.click();
 assert.deepEqual(commands,['trustlens.screenshot']);
 const java=read('ShareActivity.java');
 for(const key of ['PixelCopy.request','ACTION_CREATE_DOCUMENT','Bitmap.CompressFormat.PNG','EXTRA_LOCAL_ONLY'])assert.ok(java.includes(key));
 w.close();
});

test('reused Android activity accepts new shares and ignores outdated photo callbacks',()=>{
 const java=read('ShareActivity.java');
 assert.match(java,/onNewIntent\(Intent incoming\)/);
 assert.match(java,/request==generation/);
 assert.match(java,/pendingShare=null/);
 assert.match(java,/resetShare/);
});
