const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=(dir,name)=>fs.readFileSync(path.join(dir,name));
test('mobile branch is excluded from automatic deployment',()=>{
  assert.equal(require('../vercel.json').git.deploymentEnabled['feature/android-chromium-extension'],false);
});
test('separate reproducible extension trees share code and exclude unrelated assets',()=>{
  const {build}=require('../tools/extension-build');
  for(const target of ['android','desktop']){
    const dir=build(target),again=build(target);
    const list=fs.readdirSync(dir,{recursive:true}).filter(x=>fs.statSync(path.join(dir,x)).isFile());
    for(const name of list){
      assert.doesNotMatch(name,/\.pem|\.key|\.env|node_modules|web[\\/]|fixtures|\.crx/i);
      assert.ok(read(dir,name).equals(read(again,name)));
    }
    const m=JSON.parse(read(dir,'manifest.json'));
    assert.equal(m.manifest_version,3);
    assert.equal(m.content_scripts[0].all_frames,false);
    assert.deepEqual(m.content_scripts[0].matches,['http://*/*','https://*/*']);
    for(const file of [...m.content_scripts[0].js,...Object.values(m.icons),m.action.default_popup,'popup/popup.js','popup/popup.css'])assert.ok(read(dir,file).length);
    for(const file of require('../manifest.json').content_scripts[0].js)assert.ok(read(dir,file).equals(read(root,file)));
    if(target==='desktop'){
      assert.deepEqual(m,require('../manifest.json'));
      for(const f of ['src/pdf/reader.html','src/pdf/pdf.worker.min.mjs',m.background.service_worker])assert.ok(read(dir,f).length);
    }else{
      assert.equal(m.incognito,'not_allowed');
      assert.deepEqual(m.permissions,['storage']);
      assert.ok(!m.host_permissions&&!m.background&&!m.externally_connectable);
      assert.equal(m.content_scripts[0].js.at(-2),'src/android.js');
      assert.ok(!list.some(x=>/pdf|background/.test(x)));
    }
  }
});
