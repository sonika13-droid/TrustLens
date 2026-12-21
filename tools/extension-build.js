// Generate only allowlisted extension files in a fresh ignored directory.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function build(target){
  if(!['desktop','android'].includes(target))throw Error('Choose desktop or android');
  const mobile=target==='android';
  const manifest=structuredClone(require('../manifest.json'));
  const scripts=manifest.content_scripts[0].js;
  const files=['popup/popup.js','popup/popup.css',...Object.values(manifest.icons)];
  if(mobile){
    manifest.name='TrustLens · Android experiment';
    manifest.description='Check visible checkout choices and English terms on this page. Review the evidence before paying.';
    manifest.incognito='not_allowed';
    manifest.permissions=['storage'];
    delete manifest.host_permissions;
    delete manifest.background;
    scripts.splice(scripts.length-1,0,'src/android.js');
  }else{
    files.push(manifest.background.service_worker,...['LICENSE','reader.html','reader.js','pdf.min.mjs','pdf.worker.min.mjs'].map(f=>'src/pdf/'+f));
  }
  const base=path.join(root,'data','extensions');
  fs.mkdirSync(base,{recursive:true});
  const dir=fs.mkdtempSync(path.join(base,target+'-'));
  for(const file of [...files,...scripts]){
    fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});
    fs.copyFileSync(path.join(root,file),path.join(dir,file));
  }
  const popup=manifest.action.default_popup;
  let html=fs.readFileSync(path.join(root,popup),'utf8');
  if(mobile)html=html.replace('<head>','<head><meta name="viewport" content="width=device-width,initial-scale=1">')
    .replace('<script src="popup.js">','<script src="../src/android.js"></script><script src="popup.js">');
  fs.writeFileSync(path.join(dir,popup),html);
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  return dir;
}
if(require.main===module)console.log(build(process.argv[2]));
module.exports={build};
