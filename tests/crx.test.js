const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
test('Android signing key is outside the repository and invalid packages fail closed',()=>{
  const pack=require('../tools/pack-android');
  assert.ok(!pack.key.startsWith(path.resolve(__dirname,'..')+path.sep));
  assert.throws(()=>pack.check(Buffer.from('Cr24')));
  assert.throws(()=>pack.check(Buffer.alloc(64)));
  assert.throws(()=>pack.check(Buffer.from('Cr24\x03\0\0\0\xff\xff\xff\xff')));
});
