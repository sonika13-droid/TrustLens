/* TrustLens Community web app — plain JS, no build step, no third-party requests, textContent only. */
(() => {
  'use strict';
  const I18n = window.TrustLensI18n, Policy = window.TrustLensPolicy;
  const main = document.getElementById('main');
  const langSel = document.getElementById('lang');
  let lang = (() => { try { return localStorage.getItem('tl-lang'); } catch (e) { return null; } })() || I18n.detectLang();
  langSel.value = lang;

  // Small dictionary for the site chrome (the engine/pattern text uses I18n).
  const W = {
    en: { money:'Money', traps:'Spot tricks', practice:'Practise', research:'Evidence', home: 'Home', registry: 'Registry', check: 'Check text or image', learn: 'Learn & act', about: 'About & SDGs',
      heroTitle: "Know what you're agreeing to.", heroLead: 'Buying online for the first time? Practise spotting unwanted extras, repeat charges and loan fees. Keep a free checklist in English, Hindi or Kannada.',
      cta1: 'Check a policy now', cta2: 'See the registry' },
    hi: { money:'पैसे का हिसाब', traps:'चाल पहचानें', practice:'अभ्यास', research:'परिणाम', home: 'होम', registry: 'रजिस्ट्री', check: 'नीति जाँचें', learn: 'जानें और कदम उठाएँ', about: 'परिचय और SDG',
      heroTitle: 'जानिए, आप किस पर "सहमत" हो रहे हैं।', heroLead: 'इंस्टैंट-लोन ऐप, हेल्थ पोर्टल और चेकआउट पेज "I Agree" के पीछे जोखिम भरी शर्तें और भ्रामक बटन छिपा देते हैं। TrustLens आपके अपने डिवाइस पर, सरल भाषा में यह दिखाता है और समुदाय को जवाबदेही तय करने में मदद करता है।',
      cta1: 'अभी नीति जाँचें', cta2: 'रजिस्ट्री देखें' },
    kn: { money:'ಹಣದ ಲೆಕ್ಕ', traps:'ತಂತ್ರ ಗುರುತಿಸಿ', practice:'ಅಭ್ಯಾಸ', research:'ಫಲಿತಾಂಶ', home: 'ಮುಖಪುಟ', registry: 'ನೋಂದಣಿ ಪಟ್ಟಿ', check: 'ನೀತಿ ಪರಿಶೀಲಿಸಿ', learn: 'ತಿಳಿಯಿರಿ ಮತ್ತು ಕ್ರಮ ಕೈಗೊಳ್ಳಿ', about: 'ಕುರಿತು ಮತ್ತು SDG',
      heroTitle: 'ನೀವು ಯಾವುದಕ್ಕೆ ಒಪ್ಪುತ್ತಿದ್ದೀರಿ ಎಂದು ತಿಳಿಯಿರಿ.', heroLead: 'ತ್ವರಿತ ಸಾಲ ಆ್ಯಪ್‌ಗಳು, ಆರೋಗ್ಯ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ಚೆಕ್‌ಔಟ್ ಪುಟಗಳು "I Agree" ಹಿಂದೆ ಅಪಾಯಕಾರಿ ಷರತ್ತುಗಳನ್ನೂ ದಾರಿ ತಪ್ಪಿಸುವ ಬಟನ್‌ಗಳನ್ನೂ ಅಡಗಿಸುತ್ತವೆ. TrustLens ಅದನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ, ಸರಳ ಭಾಷೆಯಲ್ಲಿ ತೋರಿಸುತ್ತದೆ ಮತ್ತು ಸಮುದಾಯಕ್ಕೆ ಹೊಣೆಗಾರಿಕೆ ಕೇಳಲು ನೆರವಾಗುತ್ತದೆ.',
      cta1: 'ಈಗ ನೀತಿ ಪರಿಶೀಲಿಸಿ', cta2: 'ನೋಂದಣಿ ಪಟ್ಟಿ ನೋಡಿ' },
  };
  const w = (k) => (W[lang] && W[lang][k]) || W.en[k];

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'class') el.className = attrs[k];
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k]);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }
  const api = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const gradeKey = (s) => (s >= 75 ? 'severe' : s >= 50 ? 'high' : s >= 25 ? 'moderate' : 'low');
  const badge = (s) => h('span', { class: 'badge b-' + gradeKey(s), title: I18n.grade(lang, gradeKey(s)) }, String(s));
  let patternsCache = null;
  const patterns = () => (patternsCache ||= api('/api/patterns'));

  // ------------------------------------------------------------------ pages
  async function home(){
    const t=(en,hi,kn)=>lang==='hi'?hi:lang==='kn'?kn:en;
    const card=(href,num,title,desc)=>h('a',{class:'choice card',href:'#'+href},
      h('span',{class:'step', 'aria-hidden':'true'},num),h('strong',{},title+' →'),h('span',{},desc));
    return h('div',{class:'welcome'},
      h('section',{class:'hero'},
        h('div',{},h('p',{class:'kicker'},t('Free consumer learning centre','निःशुल्क उपभोक्ता शिक्षा','ಉಚಿತ ಗ್ರಾಹಕ ಶಿಕ್ಷಣ')),
          h('h1',{},t('Know the cost before you agree.','सहमति से पहले लागत जानें।','ಒಪ್ಪುವ ಮೊದಲು ವೆಚ್ಚ ತಿಳಿಯಿರಿ.')),
          h('p',{class:'lead'},t('Try a checkout, spot repeat payments and understand a loan. Learn at your pace, without spending a rupee.',
            'खरीदारी का अभ्यास करें, बार-बार लगने वाले शुल्क पहचानें और ऋण समझें।','ಖರೀದಿ ಅಭ್ಯಾಸ ಮಾಡಿ, ಮರುಪಾವತಿ ಮತ್ತು ಸಾಲದ ವೆಚ್ಚ ತಿಳಿಯಿರಿ.')),
          h('div',{class:'row'},h('a',{class:'btn',href:'#traps'},w('traps')+' →'),
            h('a',{class:'btn ghost',href:'#check'},t('Check text or image','टेक्स्ट या चित्र जाँचें','ಪಠ್ಯ ಅಥವಾ ಚಿತ್ರ ಪರಿಶೀಲಿಸಿ')))),
        h('div',{class:'ticket'},h('small',{},t('PRACTICE RECEIPT','अभ्यास रसीद','ಅಭ್ಯಾಸದ ರಸೀದಿ')),
          h('p',{},t('Bag','बैग','ಚೀಲ'),h('b',{},'₹600')),
          h('p',{class:'cost'},t('✓ Extra cover','✓ अतिरिक्त कवर','✓ ಹೆಚ್ಚುವರಿ ಕವಚ'),h('b',{},'+ ₹90')),
          h('p',{},t('Total','कुल','ಒಟ್ಟು'),h('b',{},'₹690')),
          h('a',{href:'#traps'},t('Did you choose the cover?','क्या आपने कवर चुना?','ಕವಚ ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಾ?')))),
      h('h2',{},t('What would you like to learn?','क्या सीखना चाहेंगे?','ಏನು ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?')),
      h('div',{class:'grid'},
        card('money','01',w('money'),t('See what reaches your account after fees.','शुल्क कटने के बाद की राशि देखें।','ಶುಲ್ಕ ಕಡಿತದ ನಂತರದ ಮೊತ್ತ ನೋಡಿ.')),
        card('practice','02',w('practice'),t('Answer six questions and print a personal learning plan.','छह सवालों का जवाब दें और अभ्यास योजना पाएँ।','ಆರು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ಕಲಿಕೆಯ ಯೋಜನೆ ಪಡೆಯಿರಿ.')),
        card('learn','03',w('learn'),t('Recognise pressure tactics and find consumer support.','दबाव की चालें पहचानें और सहायता पाएँ।','ಒತ್ತಡದ ತಂತ್ರಗಳನ್ನು ಗುರುತಿಸಿ ಸಹಾಯ ಪಡೆಯಿರಿ.'))),
      h('p',{class:'note',lang:'en'},'No account or facilitator needed. Phone-only users can use the simulators and printable checklist. Detection works in English only. Hindi and Kannada drafts are awaiting native review.'),
      checklist());
  }

  async function registry() {
    const wrap = h('div', {}, h('h1', {}, 'Registry of deceptive design'),
      h('p', { class: 'lead' }, 'Registry summaries describe voluntarily submitted flagged pages. They cannot measure site-wide frequency. Community reporting is disabled by default.'),
      h('div', { class: 'note', role: 'note' }, 'Automated community signals — not a legal finding. Companies can request review or removal. Three submissions may come from one person. Publication requires dated human review with a reason.'));
    const input = h('input', { type: 'search', placeholder: 'Search a site, e.g. example.com', 'aria-label': 'Search sites', maxlength: '60' });
    const body = h('tbody');
    const table = h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ...['Site', 'Reports', 'Tricks', 'Policy risk', 'Most seen', 'Last report', 'Review date and reason'].map((t) => h('th', { scope: 'col' }, t)))), body));
    const empty = h('p', { class: 'muted' });
    const pt = (await patterns().catch(() => ({ domPatterns: {}, policyCategories: {} })));
    async function load() {
      const res = await api('/api/sites?limit=100&q=' + encodeURIComponent(input.value.trim())).catch(() => null);
      body.textContent = '';
      if (!res) { empty.textContent = 'Could not load the registry.'; return; }
      empty.textContent = res.sites.length ? '' : 'No reviewed sites listed.';
      correction.textContent = 'Corrections · ' + (res.correctionContact || 'Contact pending') + ' · ' + (res.responseTime || 'Response time pending');
      dispute.hidden = !res.reporting;
      for (const s of res.sites) {
        body.append(h('tr', {}, h('td', {}, h('b', {}, s.host)), h('td', {}, s.reports), h('td', {}, badge(s.avgDomScore)), h('td', {}, s.completedChecks ? badge(s.avgPolicyScore) : 'Policy unavailable', ' · completed checks: ' + s.completedChecks),
          h('td', {}, s.topPatterns.map((t) => h('span', { class: 'chip' }, I18n.domTitle(lang, t, (pt.domPatterns[t] || {}).label || t))),
            s.topPolicyRisks.map((c) => h('span', { class: 'chip' }, I18n.category(lang, c, { label: pt.policyCategories[c] }).label))),
          h('td', {}, s.lastReported), h('td', {}, s.reviewDate + ' · ' + s.reviewReason)));
      }
    }
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(load, 250); });
    const dHost = h('input', { type: 'text', placeholder: 'your-site.com', 'aria-label': 'Site', maxlength: '100' });
    const dMsg = h('textarea', { placeholder: 'What should we review? (10–600 characters)', 'aria-label': 'Message', maxlength: '600' });
    const dContact = h('input', { type: 'text', placeholder: 'Contact email or phone (optional)', 'aria-label': 'Contact', maxlength: '120' });
    const dOut = h('p', { role: 'status', class: 'muted' });
    const dSend = h('button', { class: 'btn', onclick: async () => {
      dOut.textContent = '';
      const r = await fetch('/api/disputes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ host: dHost.value, message: dMsg.value, contact: dContact.value || undefined }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      dOut.textContent = r && r.ok ? j.message : (j.error || 'Could not send. Try again later.');
      if (r && r.ok) { dHost.value = dMsg.value = dContact.value = ''; }
    } }, 'Send review request');
    const dispute = h('div', {}, h('h2', {}, 'Site operator? Ask for a review'),
      h('p', { class: 'muted' }, 'If a listing is wrong or you have fixed the issue, tell us. Findings are automated signals and you have a right of reply. Your message is visible only to the maintainers.'),
      h('div', { class: 'card' }, dHost, h('div', { class: 'row' }, dMsg), dContact, h('div', { class: 'row' }, dSend), dOut));
    dispute.hidden = true;
    const correction = h('p');
    wrap.append(correction, h('div', { class: 'row' }, input, h('a', { class: 'btn ghost', href: '/api/export.csv', download: 'trustlens-registry.csv' }, 'Download open data (CSV)')), table, empty, dispute);
    load();
    return wrap;
  }

  function renderResult(r, into, text) {
    into.textContent = '';
    into.append(h('div', { class: 'card' }, h('div', { class: 'row' }, badge(r.score), h('b', {}, I18n.grade(lang, r.grade.key)),
      h('span', { class: 'muted' }, r.stats.words.toLocaleString() + ' words · ~' + r.stats.readingMinutes + ' min read · ' + r.findings.length + ' flagged'))));
    into.append(h('div', { class: 'note', role: 'note' }, I18n.t(lang, 'caveat')));
    into.append(h('button',{class:'btn ghost',onclick:()=>window.print()},'Print a text-free summary'));
    const ml=window.TrustLensML?.predict(text);
    if (!r.findings.length && !ml?.review) into.append(h('p', {}, I18n.t(lang, 'noPol')));
    if(ml?.review) into.append(h('section',{class:'ml-signal'},
      h('strong',{},'Experimental second check · Review the wording'),
      h('p',{},'Two local models found wording similar to flagged examples. This can be a false alarm. Check the full sentence, especially any exceptions or denials.'),
      h('p',{class:'private-source'},'Influential terms · '+ml.terms.join(', ')),
      h('a',{href:'#research'},'How the models were tested')));
    for (const f of r.findings) {
      const c = I18n.category(lang, f.category, { label: f.label, plain: f.plain });
      into.append(h('div', { class: 'finding ' + f.severity }, h('b', {}, c.label), ' ', h('span', { class: 'muted' }, '(' + f.severity + ')'),
        h('p', {}, c.plain), h('blockquote', {class:'private-source'}, f.matched), h('p', {class:'private-source'}, f.excerpt), h('p', { class: 'muted' }, '→ ' + f.tip)));
    }
  }
  async function check() {
    const ta = h('textarea', { id:'policy-text', spellcheck:'false', autocomplete:'off', maxlength:50000, placeholder: 'Paste Terms of Service, a loan agreement or a privacy policy here…', 'aria-label': 'Policy text' });
    const out = h('div', { class:'results', 'aria-live': 'polite' });
    const status=h('p',{id:'ocr-status',role:'status'});
    const photo=h('input',{type:'file',id:'photo',accept:'image/png,image/jpeg,image/webp'});
    let pending=false, ticket=0;
    function clear(){
      ticket++;pending=false;photo.value='';ta.value='';ta.disabled=false;
      out.replaceChildren();status.textContent='';
    }
    photo.onchange=async()=>{
      const file=photo.files[0];if(!file)return;
      const task=++ticket;
      pending=true;ta.disabled=true;ta.value='';out.replaceChildren();
      status.textContent='Reading on this device…';
      try{
        const text=await window.TrustLensOCR.read(file);
        if(ticket!==task || !photo.isConnected)return;
        ta.value=text;
        status.textContent='Check the extracted words, numbers and dates. Edit any errors, then select Analyse text.';
      }catch{
        if(ticket===task)status.textContent='Could not read screenshot. Try a sharper crop or type the wording below.';
      }finally{
        if(ticket===task){pending=false;ta.disabled=false;photo.value='';}
      }
    };
    ta.oninput=()=>{out.replaceChildren();if(!pending)status.textContent='';};
    const run=()=>{
      if(pending)return;
      const text=ta.value.trim();
      if(text.length<12){out.textContent='Enter a complete sentence before checking.';return;}
      renderResult(Policy.analyze(text),out,text);
    };
    const sample = 'The app will access and upload your entire contact list, SMS inbox and call logs to our servers, even when the app is running in the background. Our collection agents may contact your family members, friends and employer for recovery purposes without prior notice. The interest rate applicable is 0.15% per day. A processing fee of 12% is deducted upfront. You authorize us to debit your account through auto-debit for any outstanding amount without further notice. All fees are non-refundable under any circumstances.';
    return h('div', {class:'summary-only',lang:'en'}, h('p',{class:'kicker'},'On-device text check'),
      h('h1', {}, 'Read the fine print'),h('p',{class:'lead'},'Use a fictional or public example. Remove private details first. Detection works in English only.'),
      h('section',{class:'card capture private-source'},
        h('label',{for:'photo'},'Read a screenshot'),h('p',{},'PNG, JPEG or WebP · 8 MB maximum. Crop to a few lines of English text. Pictures stay on this device. Layout and checkbox states are not analysed.'),
        photo,status),h('label',{for:'policy-text',class:'input-label'},'Paste or review English text'), ta,
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: run }, I18n.t(lang, 'analyse')), h('button', { class: 'btn ghost', onclick: () => { clear(); ta.value = sample; run(); } }, 'Try a sample (typical predatory loan app)'),
        h('button', { class: 'btn ghost', onclick: clear }, I18n.t(lang, 'clear'))), out);
  }

  async function learn() {
    const pt = await patterns().catch(() => null);
    const wrap = h('div', {}, h('h1', {}, 'Learn & act'),
      h('p', { class: 'lead' }, 'Dark patterns are design choices that trick or pressure you into decisions that benefit the company. Here is how to recognise them and what you can do.'));
    wrap.append(h('h2', {}, 'The tricks, explained'));
    const g = h('div', { class: 'grid' });
    if (pt) for (const [id, p] of Object.entries(pt.domPatterns)) g.append(h('div', { class: 'card' }, h('h3', {}, I18n.domTitle(lang, id, p.label)), h('p', {}, p.text), h('p', { class: 'muted' }, 'Closest named pattern: ' + p.guideline)));
    wrap.append(g, h('p', { class: 'muted' }, pt ? pt.disclaimer : ''));

    wrap.append(h('h2', {}, 'Red flags in loan apps'),
      h('div', { class: 'card' }, h('ul', { class: 'clean' },
        h('li', {}, 'Asks for your contacts, SMS, call log, photos or files. Pause and check why access is requested.'),
        h('li', {}, 'Interest or fees quoted “per day” or “per month” (0.1% per day is about 36.5% a year), or fees deducted before you receive the money.'),
        h('li', {}, 'Threatens or mentions contacting your family, friends or employer.'),
        h('li', {}, 'Not clearly linked to a bank or an RBI-regulated lender. Check the lender’s name on the RBI website before you borrow.'),
        h('li', {}, 'Pressure: “money in 2 minutes”, “offer ends in 09:59”, “only 3 slots left”.'))));

    wrap.append(h('h2', {}, 'Where to ask for help in India'),
      h('p',{},'For consumer grievances call 1915 or visit the ',h('a',{href:'https://consumerhelpline.gov.in/public/index.php/contact',rel:'noreferrer'},'National Consumer Helpline'),'.'),
      h('p',{},'Read the ',h('a',{href:'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1988681',rel:'noreferrer'},'CCPA overview of dark patterns'),'. A flag alone cannot establish a violation.'),checklist());
    return wrap;
  }

  async function about() {
    const S = (n, cls, title, targets, text) => h('div', { class: 'card sdg' }, h('div', { class: 'sdgnum ' + cls, 'aria-hidden': 'true' }, n),
      h('div', {}, h('h3', {}, 'SDG ' + n + ' — ' + title), h('p', { class: 'muted' }, 'Targets: ' + targets), h('p', {}, text)));
    return h('div', {}, h('h1', {}, 'About & the Sustainable Development Goals'),
      h('p', { class: 'lead' }, 'TrustLens is a public-interest project: free, open source and built to protect people who are least able to absorb the cost of a deceptive contract. It has no ads, no investors to satisfy, and no data to sell.'),
      h('h2', {}, 'Self-guided consumer education'),
      S('12', 's12', 'Responsible consumption', '12.8 information and awareness',
        'Practise recognising unwanted extras and recurring payments before agreeing.'),
      S('10', 's10', 'Inclusion to test', '10.2 access',
        'Can people using different languages and devices explain the same choices?'),
      simLinks(),h('h2', {}, 'Principles'),
      h('div', { class: 'card' }, h('ul', { class: 'clean' },
        h('li', {}, h('b', {}, 'Privacy first. '), 'No page content leaves your device. Reporting is disabled for this pilot.'),
        h('li', {}, h('b', {}, 'Not a business. '), 'No ads, no data sales, no paywall.'),
        h('li', {}, h('b', {}, 'Fair to companies. '), 'Publication requires a human review, reason and date. Operators can request corrections.'),
        h('li', {}, h('b', {}, 'Honest limits. '), 'Heuristics can miss tricks and sometimes flag legitimate wording (a real “only 2 left”). Unfamiliar wording may be missed. Check fees, renewal and cancellation yourself. Hindi and Kannada need native review.'))),
      h('p', { class: 'muted' }, 'We measure detection errors on fixed examples. No improvements in behaviour or inclusion have been established.'));
  }

  // ------------------------------------------------------------------ router
  const cases = [
    ['Checkout', 'You want a ₹600 bag. A ₹90 rain cover is already ticked. The total is ₹690.',
      ['Untick the cover and check for ₹600','Pay because the cover is selected','Assume the extra is free'],0,
      'An optional item can raise the total before you choose it. Remove the ₹90 cover and verify the final price.'],
    ['Trial', 'A seven-day trial becomes ₹80 each month. You only want the free days.',
      ['Delete the app on day seven','Check the cancellation steps and deadline first','Assume the trial stops itself'],1,
      'The charge repeats until cancellation. If the stopping rule is unclear, decline the trial.'],
    ['Loan offer', 'A fictional lender offers ₹10,000 and deducts a ₹500 fee before transferring the money. How much arrives?',
      ['₹10,500','₹10,000','₹9,500'],2,
      'The fee is withheld. Compare what arrives with the total of all repayments and any other charges.'],
    ['Optional extra', 'A single ₹40 bus ticket shows an unticked insurance box. The total remains ₹40.',
      ['Leave it unticked and verify the ₹40 total','Report an extra charge','Tick it to remove the fee'],0,
      'There is no evidence of an extra charge here. An unselected option is different from a preselected purchase.'],
    ['Permissions', 'A loan form asks for access to your whole contact list. The page shows no warning.',
      ['Approve because the checker is quiet','Pause and ask why access is needed','Upload a friend’s contact list instead'],1,
      'A scanner can miss a request. Contact lists also contain other people’s information. Decline unnecessary access.'],
    ['A missed payment clause', '“At every new moon we take another fifty rupees from your saved wallet until you write to us.” The checker finds nothing. What does this mean?',
      ['The payment is free','There is only one payment','Money will be taken repeatedly'],2,
      'The unusual wording still describes repeated withdrawals. Find the amount, dates and cancellation route yourself.']
  ];
  function checklist(){
    const versions={
      en:['Before I agree','What is selected already? Remove extras I do not want.','What will I pay in total? For a loan, how much will I receive?','Will I be charged again? Find the date, amount and cancellation steps.','What permissions am I giving? Pause if anything is unclear.','Print or save checklist'],
      hi:['सहमति देने से पहले','पहले से क्या चुना गया है? अनचाही चीज़ें हटाएँ।','कुल कितना भुगतान करना है? ऋण लेने पर मुझे कितना मिलेगा?','क्या फिर से पैसे कटेंगे? तारीख, राशि और रद्द करने का तरीका देखें।','मैं कौन सी अनुमतियाँ दे रहा हूँ? बात स्पष्ट न हो तो रुकें।','सूची प्रिंट या सेव करें'],
      kn:['ಒಪ್ಪುವ ಮೊದಲು','ಈಗಾಗಲೇ ಏನು ಆಯ್ಕೆಯಾಗಿದೆ? ಬೇಡದ ಆಯ್ಕೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.','ಒಟ್ಟು ಎಷ್ಟು ಪಾವತಿಸಬೇಕು? ಸಾಲ ಪಡೆದರೆ ನನಗೆ ಎಷ್ಟು ಸಿಗುತ್ತದೆ?','ಮತ್ತೆ ಹಣ ಕಡಿತವಾಗುತ್ತದೆಯೇ? ದಿನಾಂಕ, ಮೊತ್ತ ಮತ್ತು ರದ್ದು ಮಾಡುವ ವಿಧಾನ ನೋಡಿ.','ಯಾವ ಅನುಮತಿಗಳನ್ನು ನೀಡುತ್ತಿದ್ದೇನೆ? ಸ್ಪಷ್ಟವಾಗದಿದ್ದರೆ ನಿಲ್ಲಿಸಿ.','ಪಟ್ಟಿ ಮುದ್ರಿಸಿ ಅಥವಾ ಉಳಿಸಿ']
    };
    const v=versions[lang] || versions.en;
    return h('section',{class:'card takeaway',lang},h('h2',{},v[0]),
      h('ol',{},v.slice(1,5).map(line=>h('li',{},line))),
      h('p',{lang:'en',class:'muted'},'TrustLens · Keep this card. A missing warning cannot guarantee safety. Hindi and Kannada drafts await native review.'),
      h('button',{class:'btn ghost',onclick:()=>window.print()},v[5]));
  }
  function simLinks(){
    const text={
      en:['Follow the money','See how ₹10,000 becomes ₹8,301 and what you can change.','Try six mock screens','Remove an extra, test a timer and stop a renewal.'],
      hi:['पैसे का हिसाब','देखें कि ₹10,000 से ₹8,301 कैसे बचे और क्या बदल सकते हैं।','छह स्क्रीन पर अभ्यास करें','अतिरिक्त सामान हटाएँ, घड़ी जाँचें और नवीनीकरण रोकें।'],
      kn:['ಹಣದ ಲೆಕ್ಕ','₹10,000 ಹೇಗೆ ₹8,301 ಆಗುತ್ತದೆ ಎಂದು ನೋಡಿ.','ಆರು ಪರದೆಗಳಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿ','ಹೆಚ್ಚುವರಿ ಆಯ್ಕೆ ತೆಗೆದು ಸಮಯ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನವೀಕರಣ ನಿಲ್ಲಿಸಿ.']
    }[lang]||[];
    return h('div',{class:'sim-grid sim-links'},['money','traps'].map((id,i)=>
      h('a',{class:'card',href:'#'+id},h('strong',{},text[2*i]+' →'),h('span',{},text[2*i+1]))));
  }
  function practice(){
    const area=h('div',{class:'card practice'});
    const answers=[];
    function assessment(){
      const topics=[
        ['Optional extras',[0,3],'traps','Compare the selected items with the final price.'],
        ['Repeat payments',[1,5],'money','Find the first charge and count the paid months.'],
        ['Loan costs',[2],'money','Subtract upfront costs from the advertised amount.'],
        ['Privacy',[4],'traps','Question access to contacts before allowing it.']
      ];
      return h('section',{id:'assessment'},h('h2',{tabindex:-1},score+' of 6 correct'),
        h('p',{},'Your practice results for these six situations only. No financial or vulnerability rating.'),
        ...topics.map(([name,ids,route,tip])=>{
          const n=ids.filter(i=>answers[i]).length;
          return h('div',{class:'topic'},h('strong',{},name+' · '+n+' of '+ids.length),
            h('p',{},n===ids.length?'You spotted this in the exercise. '+tip:tip),
            h('a',{href:'#'+route},n===ids.length?'Explore further':'Practise this skill'));
        }),
        h('button',{class:'btn ghost',onclick:()=>window.print()},'Print my learning plan'));
    }
    let index=0, score=0;
    function draw(){
      area.replaceChildren();
      if(index===cases.length){
        area.append(assessment(),
          h('p',{},'This is a practice score. It stays on this page and is not collected. Keep the checklist for your next purchase.'),
          h('button',{class:'btn','data-retry':'',onclick:()=>{index=score=0;answers.length=0;draw();area.querySelector('h2').focus();}},'Try again'));
        return;
      }
      const [topic,question,options,correct,why]=cases[index];
      const feedback=h('p',{role:'status','aria-live':'polite'});
      const next=h('button',{class:'btn',hidden:true,'data-next':'',onclick:()=>{index++;draw();area.querySelector('h2').focus();}},
        index===5?'See my score':'Next situation');
      const buttons=options.map((option,i)=>h('button',{class:'btn ghost','data-answer':i,onclick:()=>{
        if(!next.hidden) return;
        buttons.forEach((b,j)=>{b.disabled=true;if(j===correct)b.classList.add('correct');});
        answers[index]=i===correct;
        score+=Number(answers[index]);
        feedback.textContent=(i===correct?'Correct. ':'Best choice · '+options[correct]+'. ')+why;
        next.hidden=false;
        next.focus({preventScroll:true});
      }},option));
      area.append(h('progress',{max:6,value:index+1,'aria-label':'Question number'}),
        h('h2',{tabindex:-1},(index+1)+' of 6 · '+topic),h('p',{class:'lead'},question),...buttons,feedback,next);
    }
    draw();
    return h('div',{lang:'en'},h('h1',{},'Would you agree?'),
      h('p',{},'Six fictional choices in English. No sign-in or personal information. Choose one answer for each. The printable checklist follows your language setting.'),simLinks(),area,checklist());
  }
  async function research(){
    const wrap=h('div',{lang:'en'},h('h1',{},'What did the checker miss?'),
      h('p',{class:'note'},'Regression only. These examples informed development. The results cannot establish performance on unseen providers or benefits to people.'));
    const r=await api('/results.json').catch(()=>null);
    if(!r){wrap.append('No benchmark loaded. Run npm run research.');return wrap;}
    const comparison=await api('/ml-results.json').catch(()=>null);
    if(comparison)wrap.append(h('h2',{},'Should a passage get a second look?'),
      h('p',{},'Binary comparison on 30 familiar passages. The models trained on 129 other examples. Eighteen passages have one or more labels. This task does not identify which category applies.'),
      h('div',{class:'tablewrap'},h('table',{},h('thead',{},h('tr',{},['Method','Found','False alarms','Missed','F1'].map(s=>h('th',{scope:'col'},s)))),
        h('tbody',{},comparison.methods.map(m=>h('tr',{},h('th',{scope:'row'},m.name),[m.tp,m.fp,m.fn,m.f1].map(n=>h('td',{},n))))))),
      h('p',{},'The hybrid flags a passage if a rule matches or both text models flag it. A model suggestion may be wrong. No independent accuracy estimate is available.'),
      h('h2',{},'Which categories were identified?'));
    const engine=r.methods.find(m=>m.name==='TrustLens');
    wrap.append(h('p',{class:'lead'},'On '+r.samples+' English examples, TrustLens found '+engine.tp+' of '+(engine.tp+engine.fn)+' expected labels. '+engine.fn+' were missed.'),
      h('div',{class:'grid'},r.methods.map(m=>h('section',{class:'card'},h('h2',{},m.name),
        ['precision','recall','f1'].map(k=>h('div',{class:'metric'},h('span',{},k==='f1'?'F1':k),h('meter',{min:0,max:1,value:m[k],'aria-label':k}),h('b',{},m[k]?.toFixed(3)??'—'))),
        h('p',{},m.tp+' correct · '+m.fp+' false · '+m.fn+' missed'),
        h('p',{},m.benignAlerts+' of '+r.benign+' benign examples flagged'),
        h('small',{},m.msPerClause+' ms per clause')))),
      h('p',{},'Precision asks how many flags were correct. Recall asks how many expected labels were found. F1 balances both. A single example can have multiple labels. Timing is the median of 31 local batches after five warm-ups.'),
      h('h2',{},'TrustLens by category'),
      h('div',{class:'tablewrap'},h('table',{},h('thead',{},h('tr',{},['Category','Correct','False alarms','Missed'].map(k=>h('th',{scope:'col'},k)))),
        h('tbody',{},Object.entries(engine.per).map(([id,m])=>h('tr',{},h('th',{scope:'row'},id.replaceAll('_',' ')),[m.tp,m.fp,m.fn].map(n=>h('td',{},n))))))),
      h('p',{class:'muted'},r.node+' · '+r.cpu+' · Text rules only. Interface tests are separate.'),
      h('div',{class:'row'},h('a',{class:'btn',href:'/results.csv',download:'regression.csv'},'Download comparison CSV'),
        h('a',{class:'btn ghost',href:'/results.json',download:'regression.json'},'Full results and hashes'),
        h('button',{class:'btn ghost',onclick:()=>window.print()},'Print report')));
    return wrap;
  }

  const money=()=>window.TrustLensSimulators(h,lang,checklist,'money');
  const traps=()=>window.TrustLensSimulators(h,lang,checklist,'traps');
  const routes = { home, money, traps, practice, research, registry, check, learn, about };
  async function render() {
    const id = (location.hash || '#home').slice(1);
    const route = routes[id] ? id : 'home';
    document.documentElement.lang = lang;
    document.querySelectorAll('nav a').forEach((a) => { a.textContent = w(a.dataset.route); a.classList.toggle('on', a.dataset.route === route); a.toggleAttribute('aria-current', a.dataset.route === route); });
    main.textContent = '';
    const page = await routes[route]();
    if (id !== (location.hash || '#home').slice(1)) return;
    main.replaceChildren(page);
    document.title='TrustLens · '+w(route);
    document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.route===route)a.setAttribute('aria-current','page');});
    if (!window.__first) { window.__first = true; } else main.focus({ preventScroll: true });
  }
  langSel.addEventListener('change', () => { lang = langSel.value; try { localStorage.setItem('tl-lang', lang); } catch (e) { /* ignore */ } render(); });
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  render();
})();
