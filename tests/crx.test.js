const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
test('Android signing key is outside the repository and invalid packages fail closed',()=>{
  const pack=require('../tools/pack-android');
  assert.ok(!pack.key.startsWith(path.resolve(__dirname,'..')+path.sep));
  assert.throws(()=>pack.check(Buffer.from('Cr24')));
  assert.throws(()=>pack.check(Buffer.alloc(64)));
  assert.throws(()=>pack.check(Buffer.from('Cr24\x03\0\0\0\xff\xff\xff\xff')));
});

test('ZIP magic alone is not a signed TrustLens package',()=>{
  const bytes=Buffer.from('43723234030000000100000000504b030400','hex');
  assert.throws(()=>require('../tools/pack-android').check(bytes));
});
test('CRX3 proof binds the signing identity, signed ID and every payload byte',()=>{
  const crypto=require('node:crypto'),{check}=require('../tools/pack-android');
  const {privateKey,publicKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
  const pub=publicKey.export({type:'spki',format:'der'});
  const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
  const hex=s=>Buffer.from(s,'hex');
  const signed=hex('0a10'+hash(pub).slice(0,32));
  const payload=hex('504b030401020304');
  const signature=crypto.sign('sha256',Buffer.concat([Buffer.from('CRX3 SignedData\0'),hex('12000000'),signed,payload]),privateKey);
  const bytes=Buffer.concat([hex('43723234030000004502000012ac040aa602'),pub,hex('128002'),signature,hex('82f10412'),signed,payload]);
  assert.equal(check(bytes,hash(pub)),hash(bytes));
  assert.throws(()=>check(bytes)); // valid but not our publisher
  for(const index of [0,8,12,18,315,580,bytes.length-1]){
    const changed=Buffer.from(bytes);changed[index]^=1;
    assert.throws(()=>check(changed,hash(pub)));
  }
  assert.throws(()=>check(Buffer.concat([bytes,Buffer.of(0)]),hash(pub)));
});
