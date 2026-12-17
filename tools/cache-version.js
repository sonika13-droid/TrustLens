const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=path.join(__dirname,'..'), file=path.join(root,'web/sw.js');
const source=fs.readFileSync(file,'utf8');
const assets=source.match(/const assets=\[([^\]]+)\]/)[1].match(/'[^']+'/g).map(s=>s.slice(1,-1));
function digest(changed){
  const hash=crypto.createHash('sha256');
  for(const url of assets){
    const files=url==='/api/patterns'?['server/taxonomy.js','server/server.js']:
      [url==='/'?'web/index.html':url.startsWith('/shared/')?'src/'+url.slice(8):'web'+url];
    for(const name of files){
      const bytes=fs.readFileSync(path.join(root,name));
      hash.update(url+' '+bytes.length+' ').update(bytes);
      if(changed===url)hash.update('changed');
    }
  }
  return hash.digest('hex').slice(0,24);
}
if(require.main===module)fs.writeFileSync(file,source.replace(/trustlens-literacy-[a-z0-9]+'/,"trustlens-literacy-"+digest()+"'"));
module.exports={digest};
