const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const Dom = require('../src/dom-analyzer.js');

function load(html) {
  const dom = new JSDOM(html, { url: 'https://example.test/loan' });
  const mem = {};
  const a = Dom.create({ doc: dom.window.document, win: dom.window, isVisible: () => true, storage: { get: (k) => mem[k] || null, set: (k, v) => { mem[k] = v; } } });
  return { dom, a, mem };
}
const types = (res) => res.findings.map((f) => f.type);

test('demo loan page: detects the main dark patterns', () => {
  const { a } = load(fs.readFileSync(path.join(__dirname, '../demo/loan-app.html'), 'utf8'));
  const res = a.scan();
  console.log('  dom score', res.score, [...new Set(types(res))].join(', '));
  for (const t of ['urgency', 'scarcity', 'social_pressure', 'permission_request', 'prechecked', 'bundled_consent', 'confirmshaming', 'auto_debit', 'cookie_no_reject', 'countdown'])
    assert.ok(types(res).includes(t), 'missing ' + t);
  assert.ok(res.score >= 70, 'score ' + res.score);
});

test('"Remember me" pre-ticked is NOT flagged; user-touched boxes are not flagged', () => {
  const { dom, a } = load('<label><input type="checkbox" checked> Remember me</label><label><input id="n" type="checkbox" checked> Subscribe to newsletter</label>');
  assert.ok(!types(a.scan()).includes('prechecked') === false, 'newsletter should be flagged');
  assert.strictEqual(a.scan().findings.filter((f) => f.type === 'prechecked').length, 1);
  a.markTouched(dom.window.document.getElementById('n'));
  assert.strictEqual(a.scan().findings.filter((f) => f.type === 'prechecked').length, 0);
});

test('clean page produces no findings', () => {
  const { a } = load('<h1>Our company</h1><p>We make good chairs. Contact us for a quote.</p><button>Contact</button>');
  assert.strictEqual(a.scan().findings.length, 0);
});

test('cookie banner with a Reject button is fine', () => {
  const { a } = load('<div id="cookie-banner" role="dialog">We use cookies. <button>Accept all</button><button>Reject all</button></div>');
  assert.ok(!types(a.scan()).includes('cookie_no_reject'));
});

test('timer that resets after reload is flagged as fake', () => {
  const html = (t) => `<div>Offer ends in <span class="countdown">${t}</span></div>`;
  const mem = {};
  const mk = (t) => { const d = new JSDOM(html(t), { url: 'https://example.test/x' }); return Dom.create({ doc: d.window.document, win: d.window, isVisible: () => true, storage: { get: (k) => mem[k] || null, set: (k, v) => { mem[k] = v; } } }); };
  mk('00:09:00').scan();
  for (const k in mem) mem[k].t -= 10000; // pretend 10s passed
  const res = mk('00:09:30').scan(); // should have been ~00:08:50 — it went back up
  assert.ok(types(res).includes('fake_timer'), types(res).join());
});

test('frozen timer is flagged after a couple of seconds', () => {
  const { a } = load('<p>Hurry! Sale ends in <b class="timer">00:14:59</b></p>');
  a.scan();
  const realNow = Date.now; Date.now = () => realNow() + 3000;
  try { assert.ok(types(a.scan()).includes('fake_timer')); } finally { Date.now = realNow; }
});

test('elapsed exercise countdown is benign',()=>{
  const {a}=load('<p>Exercise time remaining <span class="timer">00:05:00</span></p>');
  assert.ok(!types(a.scan()).some(t=>['countdown','fake_timer'].includes(t)));
});
test('an amount written in words signals an optional preselected extra',()=>{
  const {a}=load('<label><input type="checkbox" checked>Reusable bag for ten rupees</label><label><input type="checkbox" checked>Remember my currency in rupees</label>');
  assert.equal(a.scan().findings.filter(f=>f.type==='prechecked').length,1);
});