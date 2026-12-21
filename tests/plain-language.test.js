const test = require('node:test');
const assert = require('node:assert/strict');
const {analyze} = require('./candidates/claude-policy');

const cases = [
  ['data_sale', 'We give your contact details to companies in exchange for money.',
    'We never give your contact details to companies in exchange for money.'],
  ['data_sharing', 'We send your browsing history to ad networks.',
    'We send anonymous totals to ad networks.'],
  ['sensitive_data', 'Health reports may be passed to business partners.',
    'Health reports will never be passed to business partners.'],
  ['non_refundable', 'Fees will never be given back.',
    'Fees will be given back after cancellation.'],
  ['unilateral_changes', 'We may revise prices whenever we wish without informing customers.',
    'You may revise your settings whenever you wish.'],
  ['liability_waiver', 'We cannot be blamed for losses caused by outages.',
    'Customers cannot be blamed for losses caused by outages.'],
  ['consent_override', 'Continued use shows that you agree to revised conditions.',
    'Continued use does not show that you agree to revised conditions.']
];
for (const [category, risk, control] of cases) {
  test('Plain language and control for ' + category, () => {
    const labels = text => analyze(text).findings.map(f => f.category);
    const expected = category === 'sensitive_data' ? ['data_sharing', 'sensitive_data'] : [category];
    assert.deepEqual(labels(risk).sort(), expected);
    assert.deepEqual(labels(control), []);
  });
}

test('Prohibited transfers are not sales', () => {
  assert.deepEqual(analyze('We may not pass on your email to businesses in return for payment.').findings, []);
});

test('The input filter accepts English refund restrictions', () => {
  const {readableEnglish} = require('../src/i18n');
  assert.ok(readableEnglish('Deposits cannot be reclaimed.'));
});

test('Store support, service providers and payment options are not permissions', () => {
  for (const text of [
    'To report content uploaded by a seller, please contact us.',
    'You can upload content or make contact with other members.',
    'This service is provided by third parties.',
    'We work with hosting providers and third-party vendors.',
    'You may use a debit card or another permitted payment method.',
    'We collect information you authorized from a linked account.'
  ]) assert.deepEqual(analyze(text).findings.map(f=>f.category), [], text);
  assert.ok(analyze('We upload your contacts to our servers.').findings.some(f=>f.category==='contact_access'));
});

test('Consent to receive SMS is distinct from reading messages', () => {
  for (const t of ['You consent to be contacted via SMS notifications.', 'We send text messages with your separate consent.']) {
    assert.equal(analyze(t).findings.some(f=>f.category==='contact_access'),false);
  }
  assert.ok(analyze('We read SMS messages on your device.').findings.some(f=>f.category==='contact_access'));
});

test('Ordinary contact collection and sellers do not imply debt collection or data sales',()=>{
  for (const sentence of ['We collect your contact information.', 'We use data to assist sellers and buyers.', 'Information about products to be sold is displayed here.']) {
    assert.deepEqual(analyze(sentence).findings, []);
  }
});

test('Read denials, stopped sharing and message delivery in context',()=>{
  const cases = [
    ['data_sale','Not sell or rent your personal information to anyone unless required by law.'],
    ['data_sharing','We will also stop sharing data to our third party advertising networks.'],
    ['data_sharing','The website may provide, or third parties may provide, links to other sites.'],
    ['data_sale','We do not sell, rent or trade your personal information.'],
    ['data_sharing','We provide links to the sites of affiliate companies.'],
    ['data_sharing','Transactions with third parties will be governed by their terms of use.'],
    ['contact_access','We may contact you through SMS or electronic means for the purpose of obtaining feedback.'],
    ['contact_access','We request your permission to send SMS alerts.']
  ];
  for(const [category,text] of cases) assert.ok(!analyze(text).findings.some(f=>f.category===category),text);
  for(const [category,text] of [
    ['data_sale','We sell or rent your personal information to others.'],
    ['data_sharing','We stop sharing data with vendors but still share information with advertisers.'],
    ['contact_access','To send alerts, we also read your SMS inbox.']
  ]) assert.ok(analyze(text).findings.some(f=>f.category===category),text);
});
