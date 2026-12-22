// Use Chromium's own packer. The local developer key never enters a build tree.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {build}=require('./extension-build');
const key=path.resolve(process.env.LOCALAPPDATA||os.homedir(),'.trustlens-signing','canary.pem');
// Only accept the canonical single RSA-2048 proof emitted by our Chrome packer.
// Pin the public SPKI fingerprint independently of the package being checked.
const publisher='18a564826c48c8a899e4c7e525df0f60179e50e55e9707f06d12a785ecbd686c';
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function check(bytes,expected=publisher){
  if(bytes.length<16||bytes.toString('latin1',0,4)!=='Cr24'||bytes.readUInt32LE(4)!==3)throw Error('Expected CRX3');
  const offset=12+bytes.readUInt32LE(8);
  if(offset<=12||offset+4>=bytes.length||bytes.readUInt32LE(offset)!==0x04034b50)throw Error('Missing ZIP payload');
  // Chromium crx3.proto, length-delimited fields in Chrome's packing order.
  let cursor=12;
  function take(n){
    if(cursor+n>offset)throw Error('Truncated CRX header');
    const part=bytes.subarray(cursor,cursor+n);
    cursor+=n;
    return part;
  }
  function expect(hex){
    if(!take(hex.length/2).equals(Buffer.from(hex,'hex')))throw Error('Unexpected CRX proof format');
  }
  expect('12ac040aa602'); // RSA proof, 556 bytes. SPKI, 294 bytes.
  const pub=take(294);
  if(digest(pub)!==expected)throw Error('Unexpected publisher');
  expect('128002');
  const signature=take(256);
  expect('82f10412');
  const signed=take(18);
  if(cursor!==offset||signed.toString('hex')!=='0a10'+expected.slice(0,32))throw Error('Invalid extension identity');
  const size=Buffer.alloc(4);
  size.writeUInt32LE(signed.length);
  const verifier=crypto.createVerify('sha256');
  verifier.update('CRX3 SignedData\0');
  verifier.update(size);
  verifier.update(signed);
  verifier.update(bytes.subarray(offset));
  if(!verifier.verify({key:pub,format:'der',type:'spki'},signature))throw Error('Invalid CRX signature');
  return digest(bytes);
}
function pack(){
  if(!process.env.CHROME||!fs.existsSync(process.env.CHROME))throw Error('Set CHROME first');
  if(key.toLowerCase().startsWith(path.resolve(__dirname,'..').toLowerCase()+path.sep))throw Error('Use a key outside Git');
  if(!fs.existsSync(key))throw Error('Original TrustLens signing key required. No replacement generated.');
  const pub=crypto.createPublicKey(fs.readFileSync(key)).export({type:'spki',format:'der'});
  if(digest(pub)!==publisher)throw Error('Wrong local signing identity');
  const dir=build('android'),file=dir+'.crx';
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'trustlens-pack-'));
  execFileSync(process.env.CHROME,['--user-data-dir='+profile,'--no-first-run','--pack-extension='+dir,'--pack-extension-key='+key],{windowsHide:true,timeout:60000});
  const bytes=fs.readFileSync(file);
  console.log(JSON.stringify({dir,file,bytes:bytes.length,sha256:check(bytes)}));
}
if(require.main===module){
  if(process.argv.length===2)pack();
  else if(process.argv[2]==='--verify'&&process.argv.length===4){
    const sha256=check(fs.readFileSync(process.argv[3]));
    console.log(JSON.stringify({publisher,sha256}));
  }else throw Error('Usage: node tools/pack-android.js [--verify file.crx]');
}
module.exports={key,check};
