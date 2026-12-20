const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

test('README links to local evidence and actual app captures', () => {
  const md = read('README.md');
  assert.ok(md.includes('flowchart'));
  const shots = [...md.matchAll(/!\[.+?\]\((documents\/research\/screens\/.+?\.png)\)/g)];
  assert.ok(shots.length >= 2);
  for (const [, path] of shots) assert.equal(fs.readFileSync(path).toString('hex',0,8), '89504e470d0a1a0a');
  for (const [, path] of md.matchAll(/\]\((documents\/[^)]+)\)/g)) assert.ok(fs.existsSync(path), path);
});
