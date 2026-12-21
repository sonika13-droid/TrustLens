// Use Chromium's own packer. The local developer key never enters a build tree.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {build}=require('./extension-build');
const key=path.resolve(process.env.LOCALAPPDATA||os.homedir(),'.trustlens-signing','canary.pem');
function check(bytes){
  if(bytes.length<16||bytes.toString('ascii',0,4)!=='Cr24'||bytes.readUInt32LE(4)!==3)throw Error('Expected CRX3');
  const offset=12+bytes.readUInt32LE(8);
  if(offset<=12||offset+4>=bytes.length||bytes.readUInt32LE(offset)!==0x04034b50)throw Error('Missing ZIP payload');
  return crypto.createHash('sha256').update(bytes).digest('hex');
}
function pack(){
  if(!process.env.CHROME||!fs.existsSync(process.env.CHROME))throw Error('Set CHROME first');
  if(key.toLowerCase().startsWith(path.resolve(__dirname,'..').toLowerCase()+path.sep))throw Error('Use a key outside Git');
  fs.mkdirSync(path.dirname(key),{recursive:true,mode:0o700});
  if(!fs.existsSync(key)){
    const pair=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
    fs.writeFileSync(key,pair.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600});
  }
  const dir=build('android'),file=dir+'.crx';
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'trustlens-pack-'));
  execFileSync(process.env.CHROME,['--user-data-dir='+profile,'--no-first-run','--pack-extension='+dir,'--pack-extension-key='+key],{windowsHide:true,timeout:60000});
  const bytes=fs.readFileSync(file);
  console.log(JSON.stringify({dir,file,bytes:bytes.length,sha256:check(bytes)}));
}
if(require.main===module)pack();
module.exports={key,check};
