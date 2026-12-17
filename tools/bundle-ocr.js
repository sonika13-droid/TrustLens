// Build a self-contained, version-pinned reader. No URLs or runtime downloads.
const fs=require('node:fs'), path=require('node:path');
const dest=name=>path.join(__dirname,'../web',name);
const read=file=>fs.readFileSync(path.join(__dirname,'../node_modules',file));
const js=file=>read(file).toString().replace(/^\/\/# sourceMappingURL=.*$/gm,'');
const pinned={'tesseract.js':'6.0.1','tesseract.js-core':'6.0.0','@tesseract.js-data/eng':'1.0.0'};
// Only enable models explicitly pinned in this project's package manifest.
const declared=require('../package.json').dependencies;
const extra=['hin','kan'].filter(code=>declared['@tesseract.js-data/'+code]);
if(extra.length===1)throw Error('Expected both Hindi and Kannada data packages');
for(const code of extra){
  const pkg='@tesseract.js-data/'+code;
  if(declared[pkg]!=='1.0.0')throw Error('Unpinned OCR data: '+code);
  pinned[pkg]='1.0.0';
}
for(const [pkg,v] of Object.entries(pinned)){
  if(JSON.parse(read(pkg+'/package.json')).version!==v)throw Error('Unexpected version of '+pkg);
}
const notes=JSON.stringify(pinned)+'\n'+['eng',...extra].join(', ')+' LSTM 4.0.0_best_int · MIT package · https://github.com/naptha/tessdata\n'+
  ['tesseract.js/LICENSE.md','tesseract.js-core/LICENSE','tesseract.js/dist/tesseract.min.js.LICENSE.txt','tesseract.js/dist/worker.min.js.LICENSE.txt']
  .map(s=>read(s).toString()).join('\n');
const base64=s=>Buffer.from(s).toString('base64');
const assets={
  main:base64(js('tesseract.js/dist/tesseract.min.js')),
  worker:base64(js('tesseract.js-core/tesseract-core-lstm.wasm.js')+'\n;\n'+js('tesseract.js/dist/worker.min.js')),
  lang:read('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz').toString('base64')
};
for(const code of extra){
  assets[code]=read('@tesseract.js-data/'+code+'/4.0.0_best_int/'+code+'.traineddata.gz').toString('base64');
}
const html=fs.readFileSync(dest('index.html'),'utf8');
fs.writeFileSync(dest('index.html'),html.replace(/<html lang="en"(?: data-indic-ocr="true")?>/,
  extra.length?'<html lang="en" data-indic-ocr="true">':'<html lang="en">'));
fs.writeFileSync(dest('ocr-assets.js'),'/*'+notes.replaceAll('*/','* /')+'*/\nwindow.TrustLensOCRAssets='+JSON.stringify(assets)+';\n');
console.log('Packed OCR bytes',fs.statSync(dest('ocr-assets.js')).size);