const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=name=>fs.readFileSync('android/'+name,'utf8');
test('selection sharing, back navigation and explicit print use the local activity',()=>{
 const java=read('ShareActivity.java'),manifest=read('AndroidManifest.xml');
 assert.match(java,/EXTRA_PROCESS_TEXT/);
 assert.match(manifest,/android.intent.action.PROCESS_TEXT/);
 assert.match(manifest,/android:icon="@mipmap/);
 assert.match(java,/canGoBack/);
 assert.match(java,/createPrintDocumentAdapter/);
 assert.match(read('receive.js'),/trustlens.print/);
 assert.match(read('build.ps1'),/aapt2.exe" compile/);
 assert.doesNotMatch(manifest,/uses-permission/);
});
