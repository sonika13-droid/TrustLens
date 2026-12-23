const test = require('node:test');
test('Review II and reproduction guide point to current paper evidence',()=>{
  const dir='documents/research/';
  for (const file of ['REVIEW-II.md','PROTOCOL.md']) {
    assert.ok(read(dir+file).includes('phase-3-regression.json'), file);
    assert.ok(read(dir+file).includes('](#chapter-phase-3)'), file);
  }
  const snapshot=require('../documents/research/phase-3-regression.json');
  assert.deepEqual(require('../tools/independent').run('regression'),snapshot);
  for(const r of snapshot.categories){
    assert.ok(read(dir+'TrustLens.tex').includes([r.tp,r.fp,r.fn,...[r.precision,r.recall,r.f1].map(n=>n.toFixed(4))].join(' & ')),r.name);
  }
});
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = require('./chapter');

test('README links to local evidence and actual app captures', () => {
  const md = read('README.md');
  assert.ok(md.includes('flowchart'));
  const shots = [...md.matchAll(/!\[.+?\]\((documents\/research\/screens\/.+?\.png)\)/g)];
  assert.ok(shots.length >= 2);
  for (const [, path] of shots) assert.equal(fs.readFileSync(path).toString('hex',0,8), '89504e470d0a1a0a');
  for (const [, path] of md.matchAll(/\]\((documents\/[^)]+)\)/g)) {
    const [target,id]=path.split('#');
    assert.ok(fs.existsSync(target),path);
    if(id?.startsWith('chapter-'))assert.ok(read(target).includes('id="'+id+'"'),path);
  }
});

test('paper reports the frozen counts with separate evidence boundaries', () => {
  const base = 'documents/research/TrustLens';
  const tex = read(base + '.tex');
  assert.ok(tex.includes('TrustLens: A Privacy-Preserving Digital Consumer Literacy and Dark Pattern Detection System'));
  const report = require('../documents/research/phase-3-regression.json');
  for (const row of report.binary) {
    assert.ok(tex.includes([row.tp,row.fp,row.fn,row.tn,...[row.precision,row.recall,row.f1].map(n=>n.toFixed(4))].join(' & ')), row.name);
  }
  assert.ok(tex.includes('Independent reproduction'));
  assert.ok(tex.includes('Proposed learning study'));
  for (const [,key] of tex.matchAll(/\\cite\{([^}]+)\}/g)) assert.ok(tex.includes('\\bibitem{' + key + '}'), key);
  assert.equal(fs.readFileSync(base + '.pdf').toString('ascii',0,5), '%PDF-');
});
