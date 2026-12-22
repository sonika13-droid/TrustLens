const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('picker and shares use bounded local image conversion without opening WebView access',()=>{
 const java=fs.readFileSync('android/ShareActivity.java','utf8');
 for(const rule of ['EXTRA_LOCAL_ONLY','inJustDecodeBounds','inSampleSize','ExifInterface','image/heic','image/heif','image/avif','setAllowContentAccess(false)','120000000L','jpeg.size()>LIMIT'])assert.ok(java.includes(rule),rule);
 assert.equal(java.match(/=picture\(/g)?.length,2);
 const manifest=fs.readFileSync('android/AndroidManifest.xml','utf8');
 for(const type of ['image/heic','image/heif','image/avif'])assert.ok(manifest.includes(type));
 assert.doesNotMatch(manifest,/uses-permission/);
});
test('photo inspection uses actual header dimensions and refuses unsupported input before OCR',async()=>{
 const window={};
 const ocr=Function('window',fs.readFileSync('web/ocr.js','utf8')+';return window.TrustLensOCR')(window);
 const bytes=Buffer.alloc(32);bytes.write('89504e470d0a1a0a0000000d49484452','hex');
 bytes.writeUInt32BE(1080,16);bytes.writeUInt32BE(6000,20);
 const file=()=>new Blob([bytes],{type:'image/jpeg'});
 assert.deepEqual(await ocr.inspect(file()),{type:'image/png',width:1080,height:6000});
 bytes.writeUInt32BE(40000,16);
 await assert.rejects(ocr.inspect(file()),{code:'size'});
 await assert.rejects(ocr.inspect(new Blob(['bad'],{type:'image/jpeg'})),{code:'format'});
 await assert.rejects(ocr.inspect(new Blob([Buffer.alloc(8*1024*1024+1)])),{code:'size'});
});
