// Bundle only local public material. No server, network requests or extension required.
const fs=require('node:fs');
const path=require('node:path');
const {DOM_PATTERNS,POLICY_CATEGORIES}=require('../server/taxonomy');
const file=p=>path.join(__dirname,'..',p);
const read=p=>fs.readFileSync(file(p),'utf8');
function build(){
  const data={
    '/patterns.json':{domPatterns:DOM_PATTERNS,policyCategories:POLICY_CATEGORIES,
      disclaimer:'Pattern names are approximate educational descriptions.'},
    '/ml-results.json':JSON.parse(read('web/ml-results.json')),
    '/results.json':JSON.parse(read('web/results.json'))
  };
  const app=read('web/app.js')
    .replace(/  async function registry\(\)[\s\S]*?(?=  function renderResult)/,'')
    .replace('practice, research, registry,','practice, research,')
    .replace(/  const api = .*/,()=> '  const offline='+JSON.stringify(data)+';\n  const api=async p=>offline[p];')
    .replaceAll("location.hash || '#home'","location.hash || '#practice'")
    .replace(/href:'\/results\.(json|csv)'/g,(_,type)=>"href:'data:application/octet-stream;base64,"+
      Buffer.from(read('web/results.'+type)).toString('base64')+"'");
  if(app.includes('fetch(')||app.includes('/api/disputes'))throw Error('Offline build contains a network route');
  const icon='data:image/png;base64,'+fs.readFileSync(file('web/icon.png')).toString('base64');
  return read('web/index.html')
    .replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'wasm-unsafe-eval\' blob:; worker-src blob:; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'">')
    .replace(/<link rel="manifest"[^>]*>/,'')
    .replaceAll('icon.png',icon)
    .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('web/styles.css')+'</style>')
    .replace(/<script src=[\s\S]*?<\/body>/,()=>[read('src/i18n.js'),read('src/policy-engine.js'),read('src/warning-reader.js'),read('web/simulators.js'),read('web/ml.js'),read('web/access.js'),read('web/ocr-assets.js'),read('web/ocr.js'),read('web/literacy.js'),read('src/regional.js'),app]
      .map(js=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>').join('\n')+'</body>');
}
if(require.main===module){
  // node tools/offline.js [--android <output>] writes the Android asset; no flag writes the shared offline file.
  const at=process.argv.indexOf('--android');
  if(at>0)fs.writeFileSync(path.resolve(process.argv[at+1]||'check.html'),build());
  else fs.writeFileSync(file('documents/research/TrustLens-offline.html'),build());
}
module.exports={build};
