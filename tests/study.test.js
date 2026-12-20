const test = require('node:test');
test('the analysis worksheet gates every derived measure on validated pairs',()=>{
 const plan=read('ANALYSIS.md');
 const formulas=plan.split('\n').filter(line=>/^\| [M-P] \|/.test(line));
 assert.equal(formulas.length,4);
 for(const f of formulas)assert.ok(f.includes('Q2'),f);
 for(const check of ['COUNT(E2:H2)=4','E2+G2<=6','F2+H2<=6','OR(A2="AB",A2="BA")'])assert.ok(plan.includes(check),check);
});
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = file => fs.readFileSync('documents/research/study/' + file, 'utf8');

test('study handout follows the actual local controls and keeps withdrawal visible', () => {
  const sheet = read('PARTICIPANT.md');
  const consent = read('CONSENT.md');
  const protocol = read('PROTOCOL.md');
  const app = fs.readFileSync('web/app.js', 'utf8');
  let previous = -1;
  for (const label of ['Start first round', 'Practise with feedback', 'Start second round', 'Your learning report']) {
    assert.ok(app.includes(label) && sheet.indexOf(label) > previous, label);
    previous = sheet.indexOf(label);
  }
  for (const page of [sheet, consent]) {
    assert.match(page, /Clear this session/);
    assert.match(page, /withdraw/i);
    assert.match(page, /anonymous submission/i);
  }
  assert.match(protocol, /guide approval/i);
  assert.match(protocol, /10–15/);
  assert.match(protocol, /AB, BA/);
});

test('public results template contains only the approved header and no participant rows', () => {
  assert.equal(read('RESULTS.csv').trim(), 'order,status,stop_stage,difficulty,before_score,after_score,before_false_alarms,after_false_alarms,before_seconds,after_seconds,before_help,after_help');
  const plan = read('ANALYSIS.md');
  for (const term of ['median', 'incomplete', 'false alarms', 'invalid', 'unknown']) assert.ok(plan.toLowerCase().includes(term), term);
  assert.match(read('LIMITATIONS.md'), /retention/i);
  assert.match(read('README.md'), /Awaiting guide approval/);
});
