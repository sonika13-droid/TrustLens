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
    hi: { money:'पैसे का हिसाब', traps:'चाल पहचानें', practice:'अभ्यास', research:'प्रमाण', home: 'होम', registry: 'रजिस्ट्री', check: 'टेक्स्ट या चित्र जाँचें', learn: 'जानें और कदम उठाएँ', about: 'परिचय और SDG',
      heroTitle: 'जानिए, आप किस पर "सहमत" हो रहे हैं।', heroLead: 'इंस्टैंट-लोन ऐप, हेल्थ पोर्टल और चेकआउट पेज "I Agree" के पीछे जोखिम भरी शर्तें और भ्रामक बटन छिपा देते हैं। TrustLens आपके अपने डिवाइस पर, सरल भाषा में यह दिखाता है और समुदाय को जवाबदेही तय करने में मदद करता है।',
      cta1: 'अभी नीति जाँचें', cta2: 'रजिस्ट्री देखें' },
    kn: { money:'ಹಣದ ಲೆಕ್ಕ', traps:'ತಂತ್ರ ಗುರುತಿಸಿ', practice:'ಅಭ್ಯಾಸ', research:'ಪುರಾವೆ', home: 'ಮುಖಪುಟ', registry: 'ನೋಂದಣಿ ಪಟ್ಟಿ', check: 'ಪಠ್ಯ ಅಥವಾ ಚಿತ್ರ ಪರಿಶೀಲಿಸಿ', learn: 'ತಿಳಿಯಿರಿ ಮತ್ತು ಕ್ರಮ ಕೈಗೊಳ್ಳಿ', about: 'ಕುರಿತು ಮತ್ತು SDG',
      heroTitle: 'ನೀವು ಯಾವುದಕ್ಕೆ ಒಪ್ಪುತ್ತಿದ್ದೀರಿ ಎಂದು ತಿಳಿಯಿರಿ.', heroLead: 'ತ್ವರಿತ ಸಾಲ ಆ್ಯಪ್‌ಗಳು, ಆರೋಗ್ಯ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ಚೆಕ್‌ಔಟ್ ಪುಟಗಳು "I Agree" ಹಿಂದೆ ಅಪಾಯಕಾರಿ ಷರತ್ತುಗಳನ್ನೂ ದಾರಿ ತಪ್ಪಿಸುವ ಬಟನ್‌ಗಳನ್ನೂ ಅಡಗಿಸುತ್ತವೆ. TrustLens ಅದನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ, ಸರಳ ಭಾಷೆಯಲ್ಲಿ ತೋರಿಸುತ್ತದೆ ಮತ್ತು ಸಮುದಾಯಕ್ಕೆ ಹೊಣೆಗಾರಿಕೆ ಕೇಳಲು ನೆರವಾಗುತ್ತದೆ.',
      cta1: 'ಈಗ ನೀತಿ ಪರಿಶೀಲಿಸಿ', cta2: 'ನೋಂದಣಿ ಪಟ್ಟಿ ನೋಡಿ' },
  };
  const w = (k) => (W[lang] && W[lang][k]) || W.en[k];
  const tr = (en, hi, kn) => (lang === 'hi' ? hi : lang === 'kn' ? kn : en);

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
  function svg(vb, cls, shapes) {
    const ns = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(ns, 'svg');
    el.setAttribute('viewBox', vb);
    el.setAttribute('aria-hidden', 'true');
    if (cls) el.setAttribute('class', cls);
    for (const [tag, attrs] of shapes) {
      const node = document.createElementNS(ns, tag);
      for (const k in attrs) node.setAttribute(k, String(attrs[k]));
      el.append(node);
    }
    return el;
  }
  const heroArt = () => svg('0 0 180 120', 'hero-svg', [
    ['rect', { x: 14, y: 12, width: 152, height: 96, rx: 14, fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 1.5 }],
    ['rect', { x: 28, y: 26, width: 72, height: 10, rx: 5, fill: '#b5d5ff' }],
    ['rect', { x: 28, y: 44, width: 102, height: 7, rx: 3.5, fill: 'rgba(255,255,255,0.45)' }],
    ['rect', { x: 28, y: 58, width: 88, height: 7, rx: 3.5, fill: 'rgba(255,255,255,0.35)' }],
    ['rect', { x: 28, y: 76, width: 64, height: 16, rx: 6, fill: '#FDE68A' }],
    ['circle', { cx: 132, cy: 68, r: 22, fill: '#101c50', stroke: '#ffd278', 'stroke-width': 3 }],
    ['path', { d: 'M124 68l5 5 11-11', fill: 'none', stroke: '#ffd278', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]
  ]);
  const dropArt = () => svg('0 0 36 36', 'drop-svg', [
    ['rect', { x: 6, y: 4, width: 20, height: 28, rx: 4, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }],
    ['path', { d: 'M11 12h10M11 18h10M11 24h6', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }],
    ['circle', { cx: 26, cy: 25, r: 6, fill: 'var(--card)', stroke: 'currentColor', 'stroke-width': 2 }],
    ['path', { d: 'M30 29l4 4', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }]
  ]);
  function trickIcon(id) {
    const stroke = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (/timer|countdown|urgency|scarcity/.test(id)) return svg('0 0 28 28', 'tl-ico', [
      ['circle', { cx: 14, cy: 15, r: 9, ...stroke }],
      ['path', { d: 'M14 10v5l3 2M11 3h6', ...stroke }]
    ]);
    if (/prechecked|bundled/.test(id)) return svg('0 0 28 28', 'tl-ico', [
      ['rect', { x: 4, y: 4, width: 20, height: 20, rx: 5, ...stroke }],
      ['path', { d: 'M9 14l3.5 3.5L19 10.5', ...stroke }]
    ]);
    if (/hidden|lopsided|fine_print/.test(id)) return svg('0 0 28 28', 'tl-ico', [
      ['path', { d: 'M3 14s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z', ...stroke }],
      ['circle', { cx: 14, cy: 14, r: 3, ...stroke }]
    ]);
    return svg('0 0 28 28', 'tl-ico', [
      ['path', { d: 'M14 3l9 4v6c0 5.5-3.8 10.4-9 12-5.2-1.6-9-6.5-9-12V7l9-4z', ...stroke }],
      ['path', { d: 'M14 9v5M14 18h.01', ...stroke }]
    ]);
  }
  const api = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const badge = s=>h('span',{},String(s));
  let patternsCache = null;
  const patterns = () => (patternsCache ||= api('/patterns.json'));

  // ------------------------------------------------------------------ pages
  const Reader = () => window.TrustLensReader;
  // Review sections mirror the browser extension: documents, topics and cookie settings.
  // Hindi and Kannada copy are drafts pending native review.
  const GROUPS = [
    ['money', /debit|cost|fee|charge|trial|renew/, ['Payments & fees', 'भुगतान और शुल्क', 'ಪಾವತಿ ಮತ್ತು ಶುಲ್ಕ']],
    ['refunds', /refund|cancel/, ['Refunds & cancellation', 'रिफ़ंड और रद्द करना', 'ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ']],
    ['data', /data|contact|tracking|permission/, ['Data & permissions', 'डेटा और अनुमतियाँ', 'ಡೇಟಾ ಮತ್ತು ಅನುಮತಿಗಳು']],
    ['rights', /./, ['Rights & other terms', 'अधिकार और अन्य शर्तें', 'ಹಕ್ಕುಗಳು ಮತ್ತು ಇತರ ಷರತ್ತುಗಳು']]
  ];
  const groupOf = (f) => GROUPS.find(([, re]) => re.test(f.category))[0];
  // Whole-line document headings only, so a clause that mentions "privacy policy" does not split the text.
  const DOC_HEADING = /^[ \t]*(?:\d+[.)]?[ \t]*)?((?:website[ \t]+|app[ \t]+)?(?:terms(?:[ \t]+(?:of[ \t]+(?:service|use)|(?:and|&)[ \t]+conditions))?|conditions[ \t]+of[ \t]+use|privacy(?:[ \t]+(?:policy|notice|statement))?|cookies?[ \t]+(?:policy|notice|statement)|(?:refunds?|returns?|cancellation)(?:[ \t]+(?:and|&)[ \t]+(?:refunds?|returns?|cancellation))?[ \t]+policy|loan[ \t]+agreement|key[ \t]+facts?[ \t]+statement|subscription[ \t]+terms))[ \t]*:?[ \t]*$/gim;
  function docName(heading) {
    const s = heading.toLowerCase();
    if (/privacy/.test(s)) return tr('Privacy Policy', 'गोपनीयता नीति', 'ಗೌಪ್ಯತಾ ನೀತಿ');
    if (/cookie/.test(s)) return tr('Cookie Policy', 'कुकी नीति', 'ಕುಕೀ ನೀತಿ');
    if (/refund|return|cancel/.test(s)) return tr('Refunds & returns policy', 'रिफ़ंड और वापसी नीति', 'ಮರುಪಾವತಿ ಮತ್ತು ಹಿಂತಿರುಗಿಸುವ ನೀತಿ');
    if (/loan|key fact/.test(s)) return tr('Loan terms', 'ऋण की शर्तें', 'ಸಾಲದ ಷರತ್ತುಗಳು');
    if (/subscription/.test(s)) return tr('Subscription terms', 'सदस्यता की शर्तें', 'ಚಂದಾದಾರಿಕೆ ಷರತ್ತುಗಳು');
    return tr('Terms & Conditions', 'नियम और शर्तें', 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು');
  }
  function textParts(text) {
    const heads = [...text.matchAll(DOC_HEADING)];
    const parts = [];
    if (heads.length && text.slice(0, heads[0].index).trim().length > 20)
      parts.push({ label: tr('Opening text', 'शुरुआती पाठ', 'ಆರಂಭಿಕ ಪಠ್ಯ'), start: 0, end: heads[0].index });
    heads.forEach((m, i) => parts.push({ label: docName(m[1]), start: m.index, end: i + 1 < heads.length ? heads[i + 1].index : text.length }));
    const seen = new Map();
    for (const p of parts) { const n = (seen.get(p.label) || 0) + 1; seen.set(p.label, n); if (n > 1) p.label += ' · ' + n; }
    return parts.length > 1 ? parts : [];
  }
  function cookieEvidence(text) {
    return [...new Set(text.split(/\n|(?<=[.!?])\s+/).map((x) => x.trim())
      .filter((x) => x.length > 16 && /\bcookies?\b/i.test(x)).map((x) => x.slice(0, 450)))].slice(0, 6);
  }
  const COOKIE_REJECT = /^(?:reject all(?: cookies)?|decline all(?: cookies)?|reject (?:optional|non-essential) cookies|(?:accept )?(?:only necessary|necessary only|essential only)(?: cookies)?)$/i;
  const COOKIE_MANAGE = /^(?:manage|customi[sz]e|cookie settings|cookie preferences|privacy choices|preferences|more options)/i;
  const COOKIE_OPTION = /\b(?:accept all(?: cookies)?|allow all(?: cookies)?|reject all(?: cookies)?|decline all(?: cookies)?|reject (?:optional|non-essential) cookies|(?:accept )?(?:only necessary|necessary only|essential only)(?: cookies)?|manage (?:preferences|settings|cookies|options|choices)|customi[sz]e(?: cookies| settings)?|cookie (?:settings|preferences)|privacy choices|more options)\b/gi;
  // Pasted or photographed text only. No cookies are read and no consent is changed.
  function cookieGuide(text) {
    const items = cookieEvidence(text);
    const options = [...new Map([...text.matchAll(COOKIE_OPTION)].map((m) => [m[0].toLowerCase(), m[0]])).values()].slice(0, 8);
    const reject = options.find((t) => COOKIE_REJECT.test(t));
    const manage = options.find((t) => COOKIE_MANAGE.test(t));
    const copy = items.join(' ');
    const topics = [
      [/cart|basket/i, 'shopping cart', 'खरीदारी की टोकरी', 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್'],
      [/login|log in|sign.in|signed in|session/i, 'login or session', 'लॉगिन या सत्र', 'ಲಾಗಿನ್ ಅಥವಾ ಸೆಷನ್'],
      [/language|preferences/i, 'saved preferences', 'पसंद या भाषा', 'ಉಳಿಸಿದ ಆಯ್ಕೆಗಳು'],
      [/analytics|statistics|audience measurement/i, 'usage analytics', 'इस्तेमाल के आँकड़े', 'ಬಳಕೆಯ ಅಂಕಿಅಂಶಗಳು'],
      [/advertis|targeting|marketing/i, 'advertising', 'विज्ञापन', 'ಜಾಹೀರಾತು'],
      [/identifier|device ID/i, 'identifiers', 'पहचान संख्या', 'ಗುರುತಿನ ಸಂಖ್ಯೆಗಳು'],
      [/browsing|pages visited/i, 'browsing activity', 'देखे गए पेज', 'ಬ್ರೌಸಿಂಗ್ ಚಟುವಟಿಕೆ']
    ].filter(([re]) => re.test(copy)).map(([, en, hi, kn]) => tr(en, hi, kn));
    const kept = /\b(?:\d+\s*(?:days?|weeks?|months?|years?))\b/i.exec(copy);
    const rows = [];
    rows.push([tr('What this text says', 'यह पाठ क्या बताता है', 'ಈ ಪಠ್ಯ ಏನು ಹೇಳುತ್ತದೆ'),
      !items.length ? tr('The text you checked does not mention cookies. To review a cookie banner, paste its wording or share a screenshot of it.',
        'जाँचे गए पाठ में कुकी का ज़िक्र नहीं है। कुकी बैनर जाँचने के लिए उसका पाठ पेस्ट करें या उसका स्क्रीनशॉट साझा करें।',
        'ಪರಿಶೀಲಿಸಿದ ಪಠ್ಯದಲ್ಲಿ ಕುಕೀ ಉಲ್ಲೇಖವಿಲ್ಲ. ಕುಕೀ ಬ್ಯಾನರ್ ಪರಿಶೀಲಿಸಲು ಅದರ ಪಠ್ಯ ಅಂಟಿಸಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಹಂಚಿಕೊಳ್ಳಿ.') :
      topics.length ? tr('The notice mentions ', 'सूचना में इनका ज़िक्र है: ', 'ಸೂಚನೆಯಲ್ಲಿ ಇವುಗಳ ಉಲ್ಲೇಖವಿದೆ: ') + topics.join(', ') + '. ' +
        (kept ? tr('It gives a storage period of ', 'संग्रह अवधि बताई गई है: ', 'ಸಂಗ್ರಹ ಅವಧಿ: ') + kept[0] + '. ' : '') +
        tr('Check the wording below for limits or exclusions.', 'अपवादों के लिए नीचे दिया मूल पाठ देखें।', 'ಮಿತಿ ಅಥವಾ ವಿನಾಯಿತಿಗಳಿಗಾಗಿ ಕೆಳಗಿನ ಮೂಲ ಪಠ್ಯ ನೋಡಿ.') :
        tr('The text mentions cookies but does not say what they collect.', 'पाठ में कुकी का ज़िक्र है, पर यह नहीं बताया कि वे क्या जानकारी लेती हैं।', 'ಪಠ್ಯದಲ್ಲಿ ಕುಕೀ ಉಲ್ಲೇಖವಿದೆ, ಆದರೆ ಅವು ಏನು ಸಂಗ್ರಹಿಸುತ್ತವೆ ಎಂದು ಹೇಳಿಲ್ಲ.'),
      tr('This check cannot see stored cookies or your current consent.', 'इस जाँच से सेव की गई कुकी या आपकी मौजूदा सहमति पता नहीं चलती।', 'ಈ ಪರಿಶೀಲನೆಯಿಂದ ಉಳಿಸಿದ ಕುಕೀ ಅಥವಾ ನಿಮ್ಮ ಈಗಿನ ಒಪ್ಪಿಗೆ ತಿಳಿಯುವುದಿಲ್ಲ.')]);
    rows.push([tr('Should I accept all?', 'क्या सभी कुकी स्वीकार करूँ?', 'ಎಲ್ಲಾ ಕುಕೀ ಒಪ್ಪಿಕೊಳ್ಳಬೇಕೇ?'),
      tr('For more privacy, keep necessary cookies only. These can keep you signed in or remember your cart. Optional analytics and advertising cookies can link visits to an identifier.',
        'निजता के लिए सिर्फ़ ज़रूरी कुकी रखें। ये आपका लॉगिन और कार्ट याद रख सकती हैं। आँकड़ों या विज्ञापन की कुकी आपकी अलग-अलग विज़िट को एक पहचान से जोड़ सकती हैं।',
        'ಹೆಚ್ಚಿನ ಗೌಪ್ಯತೆಗಾಗಿ ಅಗತ್ಯ ಕುಕೀಗಳನ್ನು ಮಾತ್ರ ಇಟ್ಟುಕೊಳ್ಳಿ. ಅವು ನಿಮ್ಮ ಲಾಗಿನ್ ಮತ್ತು ಕಾರ್ಟ್ ನೆನಪಿಡಬಹುದು. ಅಂಕಿಅಂಶ ಮತ್ತು ಜಾಹೀರಾತು ಕುಕೀಗಳು ನಿಮ್ಮ ಭೇಟಿಗಳನ್ನು ಒಂದು ಗುರುತಿಗೆ ಜೋಡಿಸಬಹುದು.')]);
    const path = reject ? tr('Choose “', 'यह विकल्प चुनें: “', 'ಈ ಆಯ್ಕೆ ಮಾಡಿ: “') + reject + '”.' :
      manage ? tr('Open “', 'यह विकल्प खोलें: “', 'ಇದನ್ನು ತೆರೆಯಿರಿ: “') + manage + '”. ' +
        tr('Turn off optional categories and save your choices.', 'गैरज़रूरी विकल्प बंद करके अपनी पसंद सेव करें।', 'ಐಚ್ಛಿಕ ವರ್ಗಗಳನ್ನು ಆಫ್ ಮಾಡಿ ನಿಮ್ಮ ಆಯ್ಕೆ ಉಳಿಸಿ.') :
      tr('No reject or settings option was found in this text. Look for Cookie settings or Privacy choices on the banner or at the bottom of the page. Choose necessary only if available.',
        'इस पाठ में अस्वीकार या सेटिंग का विकल्प नहीं मिला। बैनर पर या पेज के नीचे कुकी सेटिंग या प्राइवेसी विकल्प खोजें। उपलब्ध हो तो सिर्फ़ ज़रूरी कुकी चुनें।',
        'ಈ ಪಠ್ಯದಲ್ಲಿ ತಿರಸ್ಕರಿಸುವ ಅಥವಾ ಸೆಟ್ಟಿಂಗ್ ಆಯ್ಕೆ ಸಿಗಲಿಲ್ಲ. ಬ್ಯಾನರ್‌ನಲ್ಲಿ ಅಥವಾ ಪುಟದ ಕೆಳಭಾಗದಲ್ಲಿ ಕುಕೀ ಸೆಟ್ಟಿಂಗ್ ಅಥವಾ ಗೌಪ್ಯತಾ ಆಯ್ಕೆ ಹುಡುಕಿ. ಲಭ್ಯವಿದ್ದರೆ ಅಗತ್ಯ ಕುಕೀ ಮಾತ್ರ ಆಯ್ಕೆಮಾಡಿ.');
    rows.push([tr('Continue without optional cookies', 'गैरज़रूरी कुकी के बिना आगे बढ़ें', 'ಐಚ್ಛಿಕ ಕುಕೀ ಇಲ್ಲದೆ ಮುಂದುವರಿಯಿರಿ'), path,
      tr('Some features may need cookies. If there is no choice, check your browser’s site settings or leave the site. TrustLens does not change your consent.',
        'कुछ सुविधाओं को कुकी चाहिए हो सकती हैं। विकल्प न मिले तो ब्राउज़र की साइट सेटिंग देखें या साइट छोड़ दें। ट्रस्टलेंस आपकी सहमति नहीं बदलता।',
        'ಕೆಲವು ಸೌಲಭ್ಯಗಳಿಗೆ ಕುಕೀ ಬೇಕಾಗಬಹುದು. ಆಯ್ಕೆ ಇಲ್ಲದಿದ್ದರೆ ಬ್ರೌಸರ್‌ನ ಸೈಟ್ ಸೆಟ್ಟಿಂಗ್ ನೋಡಿ ಅಥವಾ ಸೈಟ್ ಬಿಟ್ಟುಬಿಡಿ. TrustLens ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯನ್ನು ಬದಲಿಸುವುದಿಲ್ಲ.')]);
    const original = tr('Original wording', 'मूल पाठ', 'ಮೂಲ ಪಠ್ಯ');
    const node = h('div', { class: 'sections', 'data-section': 'cookies' }, rows.map(([title, ...body], i) => {
      const article = h('article', { class: 'finding' }, h('h3', {}, title), body.map((t) => h('p', {}, t)));
      if (!i && items.length) article.append(h('details', {}, h('summary', {}, original), items.map((t) => h('blockquote', { class: 'private-source' }, t))));
      if (i === 2 && options.length) article.append(h('p', {}, tr('Options named in the text · ', 'पाठ में दिए विकल्प · ', 'ಪಠ್ಯದಲ್ಲಿರುವ ಆಯ್ಕೆಗಳು · ') + options.join(' · ')));
      return article;
    }));
    return { node, lines: rows.map((row) => row.join('. ')) };
  }
  function topicsOf(findings) {
    const topics = new Map();
    for (const f of findings) {
      const c = I18n.category(lang, f.category, { label: f.label, plain: f.plain });
      if (!topics.has(c.label)) topics.set(c.label, { title: c.label, why: c.plain, action: I18n.action(lang, f.category, f.tip), severity: f.severity, items: [] });
      topics.get(c.label).items.push(f);
    }
    return [...topics.values()];
  }
  const spokenTopic = (t) => [t.title, t.why, t.action].filter(Boolean).join('. ');
  function speechTools(lines) {
    const tools = h('div', { class: 'speech-tools no-speech' });
    for (const [code, name, label] of [['en', 'English', 'Read in English'], ['hi', 'हिन्दी', 'हिन्दी में पढ़ें'],['kn','ಕನ್ನಡ','ಕನ್ನಡದಲ್ಲಿ ಓದಿ']]) {
      if (code !== lang) tools.append(h('button', { type: 'button', class: 'lang-switch', lang: code, 'aria-label': label, 'data-switch': code, onclick: () => switchLang(code) }, name));
    }
    tools.append(Reader() ? Reader().control(lang, lines) : h('span'));
    return tools;
  }
  function switchLang(code) {
    Reader()?.stop();
    langSel.value = code;
    langSel.dispatchEvent(new Event('change'));
  }
  // Separate review sections for one result. Mirrors the extension's source and topic selector.
  function reviewSections(r, text, into, tools, overview, allLines, chosen) {
    const choices = new Map(), views = new Map();
    const parts = textParts(text);
    parts.forEach((p, i) => { choices.set('part-' + i, p.label); views.set('part-' + i, r.findings.filter((f) => f.start >= p.start && f.start < p.end)); });
    for (const [id, , names] of GROUPS) {
      const items = r.findings.filter((f) => groupOf(f) === id);
      if (items.length) { choices.set(id, tr(...names)); views.set(id, items); }
    }
    choices.set('cookies', tr('Cookie settings', 'कुकी सेटिंग', 'ಕುಕೀ ಸೆಟ್ಟಿಂಗ್'));
    const option = (id) => h('option', { value: id }, choices.get(id));
    const select = h('select', { 'aria-label': tr('Review section', 'समीक्षा का भाग', 'ಪರಿಶೀಲನೆಯ ಭಾಗ') },
      h('option', { value: '' }, tr('All warnings', 'सभी चेतावनियाँ', 'ಎಲ್ಲಾ ಎಚ್ಚರಿಕೆಗಳು')),
      parts.length ? h('optgroup', { label: tr('Documents', 'दस्तावेज़', 'ದಾಖಲೆಗಳು') }, parts.map((p, i) => option('part-' + i))) : null,
      h('optgroup', { label: tr('Topics', 'विषय', 'ವಿಷಯಗಳು') }, [...choices.keys()].filter((id) => !id.startsWith('part-')).map(option)));
    const label = h('label', { class: 'section-choice no-speech' }, tr('Review', 'भाग', 'ಭಾಗ'), select);
    const detail = h('div', { class: 'sections' });
    const original = tr('Original wording', 'मूल पाठ', 'ಮೂಲ ಪಠ್ಯ');
    const show = () => {
      Reader()?.stop();
      const id = select.value;
      into.dataset.section = id;
      overview.forEach((el) => { el.hidden = !!id; });
      detail.replaceChildren();
      let lines = allLines;
      if (id === 'cookies') {
        const guide = cookieGuide(text);
        detail.append(guide.node);
        lines = guide.lines;
      } else if (id) {
        const topics = topicsOf(views.get(id));
        if (topics.length) {
          lines = topics.map(spokenTopic);
          for (const t of topics) detail.append(h('article', { class: 'finding ' + t.severity }, h('h3', {}, t.title), h('p', {}, t.why), h('p', {}, h('strong', {}, t.action)),
            h('details', {}, h('summary', {}, original), t.items.map((f) => h('blockquote', { class: 'private-source' }, f.excerpt || f.matched)))));
        } else {
          const none = tr('No distinct warning was found in this part. This does not guarantee safety.', 'इस भाग में कोई अलग चेतावनी नहीं मिली। यह सुरक्षा की गारंटी नहीं है।', 'ಈ ಭಾಗದಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಎಚ್ಚರಿಕೆ ಸಿಗಲಿಲ್ಲ. ಇದು ಸುರಕ್ಷತೆಯ ಭರವಸೆಯಲ್ಲ.');
          detail.append(h('article', { class: 'finding' }, h('p', {}, none)));
          lines = [none];
        }
      }
      tools.lastElementChild.replaceWith(Reader() ? Reader().control(lang, lines) : h('span'));
    };
    select.addEventListener('change', show);
    if (chosen && choices.has(chosen)) { select.value = chosen; show(); }
    return { label, detail };
  }

  async function home(){
    const t=(en,hi,kn)=>lang==='hi'?hi:lang==='kn'?kn:en;
    const card=(href,num,title,desc)=>h('a',{class:'choice card',href:'#'+href},
      h('span',{class:'step', 'aria-hidden':'true'},num),h('strong',{},title+' →'),h('span',{},desc));
    return h('div',{class:'welcome'},
      h('section',{class:'hero'},
        h('div',{},h('p',{class:'kicker'},t('Free consumer learning centre','निःशुल्क उपभोक्ता शिक्षा','ಉಚಿತ ಗ್ರಾಹಕ ಶಿಕ್ಷಣ')),
          h('h1',{},t('Know the cost before you agree.','सहमति से पहले लागत जानें।','ಒಪ್ಪುವ ಮೊದಲು ವೆಚ್ಚ ತಿಳಿಯಿರಿ.')),
          h('p',{class:'lead'},t('Try a checkout, spot repeat payments and understand a loan. Learn at your pace, without spending a rupee.',
            'खरीदारी का अभ्यास करें, बार-बार लगने वाले शुल्क पहचानें और ऋण समझें। बिना एक भी रुपया खर्च किए अपनी गति से सीखें।',
            'ಖರೀದಿಯ ಅಭ್ಯಾಸ ಮಾಡಿ, ಮರುಕಳಿಸುವ ಪಾವತಿಗಳನ್ನು ಗುರುತಿಸಿ ಮತ್ತು ಸಾಲದ ವೆಚ್ಚ ತಿಳಿಯಿರಿ. ಒಂದು ರೂಪಾಯಿಯನ್ನೂ ಖರ್ಚು ಮಾಡದೆ ನಿಮ್ಮದೇ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ.')),
          h('div',{class:'row'},h('a',{class:'btn',href:'#check'},t('Check text or image','टेक्स्ट या चित्र जाँचें','ಪಠ್ಯ ಅಥವಾ ಚಿತ್ರ ಪರಿಶೀಲಿಸಿ')),h('a',{class:'btn ghost',href:'#traps'},w('traps')+' →'))),
        h('div',{class:'hero-visual'},heroArt(),h('div',{class:'ticket'},h('small',{},t('PRACTICE RECEIPT','अभ्यास रसीद','ಅಭ್ಯಾಸದ ರಸೀದಿ')),
          h('p',{},t('Bag','बैग','ಚೀಲ'),h('b',{},'₹600')),
          h('p',{class:'cost'},t('✓ Extra cover','✓ अतिरिक्त कवर','✓ ಹೆಚ್ಚುವರಿ ಕವಚ'),h('b',{},'+ ₹90')),
          h('p',{},t('Total','कुल','ಒಟ್ಟು'),h('b',{},'₹690')),
          h('a',{href:'#traps'},t('Did you choose the cover?','क्या आपने कवर चुना?','ಕವಚ ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಾ?')))),
      ),
      h('h2',{},t('What would you like to learn?','क्या सीखना चाहेंगे?','ಏನು ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?')),
      h('div',{class:'grid'},
        card('money','01',w('money'),t('See what reaches your account after fees.','शुल्क कटने के बाद की राशि देखें।','ಶುಲ್ಕ ಕಡಿತದ ನಂತರದ ಮೊತ್ತ ನೋಡಿ.')),
        card('practice','02',w('practice'),t('Answer six questions and print a personal learning plan.','छह सवालों का जवाब दें और अभ्यास योजना पाएँ।','ಆರು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ಕಲಿಕೆಯ ಯೋಜನೆ ಪಡೆಯಿರಿ.')),
        card('learn','03',w('learn'),t('Recognise pressure tactics and find consumer support.','दबाव की चालें पहचानें और सहायता पाएँ।','ಒತ್ತಡದ ತಂತ್ರಗಳನ್ನು ಗುರುತಿಸಿ ಸಹಾಯ ಪಡೆಯಿರಿ.'))),
      h('p',{class:'note'},t('No account or facilitator needed. Phone-only users can use the simulators and printable checklist. Full detection works in English only. Experimental Hindi, Kannada and Hinglish checks and drafts are awaiting native review.',
        'किसी खाते या प्रशिक्षक की आवश्यकता नहीं। फ़ोन उपयोगकर्ता भी सिम्युलेटर और प्रिंट करने योग्य सूची का उपयोग कर सकते हैं। पूरी जाँच अंग्रेज़ी में है। हिन्दी और कन्नड़ की प्रयोगात्मक जाँच और अनुवाद की मातृभाषी समीक्षा बाकी है।',
        'ಯಾವುದೇ ಖಾತೆ ಅಥವಾ ಮಾರ್ಗದರ್ಶಕರ ಅಗತ್ಯವಿಲ್ಲ. ಫೋನ್ ಬಳಕೆದಾರರು ಸಿಮ್ಯುಲೇಟರ್‌ಗಳು ಮತ್ತು ಮುದ್ರಿಸಬಹುದಾದ ಪಟ್ಟಿಯನ್ನು ಬಳಸಬಹುದು. ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ. ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದ ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆ ಮತ್ತು ಅನುವಾದಗಳಿಗೆ ಮಾತೃಭಾಷಿಕರ ವಿಮರ್ಶೆ ಬಾಕಿ ಇದೆ.')),
      checklist());
  }

  async function registry() {
    const wrap = h('div', { lang }, h('h1', {}, tr('Registry of deceptive design', 'भ्रामक डिज़ाइन की रजिस्ट्री', 'ದಾರಿ ತಪ್ಪಿಸುವ ವಿನ್ಯಾಸದ ನೋಂದಣಿ ಪಟ್ಟಿ')),
      h('p', { class: 'lead' }, tr('Registry summaries describe voluntarily submitted flagged pages. They cannot measure site-wide frequency. Community reporting is disabled by default.',
        'रजिस्ट्री सारांश स्वेच्छा से भेजे गए चिह्नित पेजों का विवरण देते हैं। ये पूरी वेबसाइट की आवृत्ति नहीं मापते। सामुदायिक रिपोर्टिंग डिफ़ॉल्ट रूप से बंद है।',
        'ನೋಂದಣಿ ಸಾರಾಂಶಗಳು ಸ್ವಯಂಪ್ರೇರಿತವಾಗಿ ಸಲ್ಲಿಸಿದ ಗುರುತಿಸಿದ ಪುಟಗಳನ್ನು ವಿವರಿಸುತ್ತವೆ. ಅವು ಇಡೀ ಸೈಟ್‌ನ ಪ್ರಮಾಣವನ್ನು ಅಳೆಯುವುದಿಲ್ಲ. ಸಮುದಾಯ ವರದಿ ಡೀಫಾಲ್ಟ್ ಆಗಿ ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ.')),
      h('div', { class: 'note', role: 'note' }, tr('Automated community signals — not a legal finding. Companies can request review or removal. Three submissions may come from one person. Publication requires dated human review with a reason.',
        'स्वचालित सामुदायिक संकेत — कोई कानूनी निष्कर्ष नहीं। कंपनियाँ समीक्षा या हटाने का अनुरोध कर सकती हैं। तीन रिपोर्ट एक ही व्यक्ति से आ सकती हैं। प्रकाशन के लिए कारण और तारीख के साथ मानव समीक्षा ज़रूरी है।',
        'ಸ್ವಯಂಚಾಲಿತ ಸಮುದಾಯ ಸೂಚನೆಗಳು — ಕಾನೂನು ತೀರ್ಪಲ್ಲ. ಕಂಪನಿಗಳು ಪರಿಶೀಲನೆ ಅಥವಾ ತೆಗೆದುಹಾಕುವಂತೆ ಕೋರಬಹುದು. ಮೂರು ವರದಿಗಳು ಒಬ್ಬರಿಂದಲೇ ಬರಬಹುದು. ಪ್ರಕಟಣೆಗೆ ದಿನಾಂಕ ಮತ್ತು ಕಾರಣದೊಂದಿಗೆ ಮಾನವ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.')));
    const input = h('input', { type: 'search', placeholder: tr('Search a site, e.g. example.com', 'साइट खोजें, जैसे example.com', 'ಸೈಟ್ ಹುಡುಕಿ, ಉದಾ. example.com'), 'aria-label': tr('Search sites', 'साइटें खोजें', 'ಸೈಟ್‌ಗಳನ್ನು ಹುಡುಕಿ'), maxlength: '60' });
    const body = h('tbody');
    const cols = [
      tr('Site', 'साइट', 'ಸೈಟ್'),
      tr('Reports', 'रिपोर्ट', 'ವರದಿಗಳು'),
      tr('Tricks', 'चालें', 'ತಂತ್ರಗಳು'),
      tr('Policy risk', 'नीति जोखिम', 'ನೀತಿ ಅಪಾಯ'),
      tr('Most seen', 'सबसे ज़्यादा देखा गया', 'ಹೆಚ್ಚಾಗಿ ಕಂಡಿದ್ದು'),
      tr('Last report', 'अंतिम रिपोर्ट', 'ಕೊನೆಯ ವರದಿ'),
      tr('Review date and reason', 'समीक्षा तिथि और कारण', 'ಪರಿಶೀಲನೆ ದಿನಾಂಕ ಮತ್ತು ಕಾರಣ')
    ];
    const table = h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ...cols.map((t) => h('th', { scope: 'col' }, t)))), body));
    const empty = h('p', { class: 'muted' });
    const pt = (await patterns().catch(() => ({ domPatterns: {}, policyCategories: {} })));
    async function load() {
      const res = await api('/api/sites?limit=100&q=' + encodeURIComponent(input.value.trim())).catch(() => null);
      body.textContent = '';
      if (!res) { empty.textContent = tr('Could not load the registry.', 'रजिस्ट्री लोड नहीं हो सकी।', 'ನೋಂದಣಿ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'); return; }
      empty.textContent = res.sites.length ? '' : tr('No reviewed sites listed.', 'कोई समीक्षित साइट सूचीबद्ध नहीं है।', 'ಪರಿಶೀಲಿಸಿದ ಯಾವುದೇ ಸೈಟ್ ಪಟ್ಟಿ ಮಾಡಲಾಗಿಲ್ಲ.');
      correction.textContent = tr('Corrections', 'सुधार अनुरोध', 'ತಿದ್ದುಪಡಿಗಳು') + ' · ' + (res.correctionContact || tr('Contact pending', 'संपर्क जानकारी प्रतीक्षित', 'ಸಂಪರ್ಕ ಮಾಹಿತಿ ಬಾಕಿ ಇದೆ')) + ' · ' + (res.responseTime || tr('Response time pending', 'प्रतिक्रिया समय प्रतीक्षित', 'ಪ್ರತಿಕ್ರಿಯೆ ಸಮಯ ಬಾಕಿ ಇದೆ'));
      dispute.hidden = !res.reporting;
      for (const s of res.sites) {
        body.append(h('tr', {}, h('td', {}, h('b', {}, s.host)), h('td', {}, s.reports), h('td', {}, badge(s.avgDomScore)), h('td', {}, s.completedChecks ? badge(s.avgPolicyScore) : tr('Policy unavailable', 'नीति उपलब्ध नहीं', 'ನೀತಿ ಲಭ್ಯವಿಲ್ಲ'), ' · ' + tr('completed checks: ', 'पूरी जाँचें: ', 'ಪೂರ್ಣಗೊಂಡ ಪರಿಶೀಲನೆಗಳು: ') + s.completedChecks),
          h('td', {}, s.topPatterns.map((t) => h('span', { class: 'chip' }, I18n.domTitle(lang, t, (pt.domPatterns[t] || {}).label || t))),
            s.topPolicyRisks.map((c) => h('span', { class: 'chip' }, I18n.category(lang, c, { label: pt.policyCategories[c] }).label))),
          h('td', {}, s.lastReported), h('td', {}, s.reviewDate + ' · ' + s.reviewReason)));
      }
    }
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(load, 250); });
    const dHost = h('input', { type: 'text', placeholder: 'your-site.com', 'aria-label': tr('Site', 'साइट', 'ಸೈಟ್'), maxlength: '100' });
    const dMsg = h('textarea', { placeholder: tr('What should we review? (10–600 characters)', 'हमें क्या समीक्षा करनी चाहिए? (10–600 अक्षर)', 'ನಾವು ಏನನ್ನು ಪರಿಶೀಲಿಸಬೇಕು? (10–600 ಅಕ್ಷರಗಳು)'), 'aria-label': tr('Message', 'संदेश', 'ಸಂದೇಶ'), maxlength: '600' });
    const dContact = h('input', { type: 'text', placeholder: tr('Contact email or phone (optional)', 'संपर्क ईमेल या फ़ोन (वैकल्पिक)', 'ಸಂಪರ್ಕ ಇಮೇಲ್ ಅಥವಾ ಫೋನ್ (ಐಚ್ಛಿಕ)'), 'aria-label': tr('Contact', 'संपर्क', 'ಸಂಪರ್ಕ'), maxlength: '120' });
    const dOut = h('p', { role: 'status', class: 'muted' });
    const dSend = h('button', { class: 'btn', onclick: async () => {
      dOut.textContent = '';
      const r = await fetch('/api/disputes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ host: dHost.value, message: dMsg.value, contact: dContact.value || undefined }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      dOut.textContent = r && r.ok ? j.message : (j.error || tr('Could not send. Try again later.', 'भेजा नहीं जा सका। बाद में फिर प्रयास करें।', 'ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'));
      if (r && r.ok) { dHost.value = dMsg.value = dContact.value = ''; }
    } }, tr('Send review request', 'समीक्षा अनुरोध भेजें', 'ಪರಿಶೀಲನೆ ವಿನಂತಿ ಕಳುಹಿಸಿ'));
    const dispute = h('div', {}, h('h2', {}, tr('Site operator? Ask for a review', 'साइट संचालक हैं? समीक्षा का अनुरोध करें', 'ಸೈಟ್ ನಿರ್ವಾಹಕರೇ? ಪರಿಶೀಲನೆಗೆ ವಿನಂತಿಸಿ')),
      h('p', { class: 'muted' }, tr('If a listing is wrong or you have fixed the issue, tell us. Findings are automated signals and you have a right of reply. Your message is visible only to the maintainers.',
        'यदि कोई प्रविष्टि गलत है या आपने समस्या ठीक कर दी है, तो हमें बताएँ। ये स्वचालित संकेत हैं और आपको जवाब देने का अधिकार है। आपका संदेश केवल व्यवस्थापकों को दिखेगा।',
        'ಪಟ್ಟಿಯಲ್ಲಿ ತಪ್ಪಿದ್ದರೆ ಅಥವಾ ನೀವು ಸಮಸ್ಯೆಯನ್ನು ಸರಿಪಡಿಸಿದ್ದರೆ ನಮಗೆ ತಿಳಿಸಿ. ಫಲಿತಾಂಶಗಳು ಸ್ವಯಂಚಾಲಿತ ಸೂಚನೆಗಳಾಗಿವೆ ಮತ್ತು ನಿಮಗೆ ಪ್ರತಿಕ್ರಿಯಿಸುವ ಹಕ್ಕಿದೆ. ನಿಮ್ಮ ಸಂದೇಶ ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ ಕಾಣಿಸುತ್ತದೆ.')),
      h('div', { class: 'card' }, dHost, h('div', { class: 'row' }, dMsg), dContact, h('div', { class: 'row' }, dSend), dOut));
    dispute.hidden = true;
    const correction = h('p');
    wrap.append(correction, h('div', { class: 'row' }, input, h('a', { class: 'btn ghost', href: '/api/export.csv', download: 'trustlens-registry.csv' }, tr('Download open data (CSV)', 'ओपन डेटा डाउनलोड करें (CSV)', 'ಮುಕ್ತ ಡೇಟಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (CSV)'))), table, empty, dispute);
    load();
    return wrap;
  }

  function renderResult(r, into, text, incomplete, section) {
    into.textContent = '';
    delete into.dataset.section;
    const top=r.findings[0];
    const ml= window.TrustLensML?.predict(text);
    const scope=tr('Only the English text you provided was checked. Other terms, layout and selected options were not checked.',
      'केवल दिए गए अंग्रेज़ी टेक्स्ट की जाँच हुई। अन्य शर्तें, लेआउट और चुने विकल्प नहीं जाँचे गए।',
      'ನೀವು ನೀಡಿದ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯವನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಇತರ ಷರತ್ತುಗಳು, ವಿನ್ಯಾಸ ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.');
    // A billing interval on an invoice does not establish an active renewal.
    const monthlyBill=!top&&/\b(?:bill total|amount due|subtotal|invoice)\b/i.test(text)&&
      /(?:[$₹€£]\s*\d|\d\s*(?:USD|INR)\b)/i.test(text)&&
      text.split(/\r?\n/).some(line=>/(?:\[\s*monthly\s*\]|\bmonthly\s+(?:plan|subscription|fee|charge)\b)/i.test(line)&&
        !/\b(?:no|never|not|without|free|waived)\b/i.test(line));
    const action=top?I18n.action(lang,top.category,top.tip):monthlyBill?tr(
      '“Monthly” describes a billing period. This bill alone cannot confirm another charge. Check the subscription status, renewal date and cancellation confirmation.',
      '“Monthly” मासिक बिल की अवधि बताता है। इस बिल से अगले शुल्क की पुष्टि नहीं होती। सदस्यता की स्थिति, नवीनीकरण की तारीख और रद्द करने की पुष्टि जाँचें।',
      '“Monthly” ಮಾಸಿಕ ಬಿಲ್ ಅವಧಿಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಈ ಬಿಲ್ ಮುಂದಿನ ಶುಲ್ಕವನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ. ಚಂದಾದಾರಿಕೆಯ ಸ್ಥಿತಿ, ನವೀಕರಣ ದಿನಾಂಕ ಮತ್ತು ರದ್ದತಿಯ ದೃಢೀಕರಣ ಪರಿಶೀಲಿಸಿ.'):I18n.t(lang,'checkOwn');
    into.append(h('header',{class:'answer'},
      h('h2',{},top?I18n.t(lang,'hasWarnings'):incomplete?tr('Screenshot incomplete','स्क्रीनशॉट अधूरा है','ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪೂರ್ಣವಾಗಿದೆ'):
        monthlyBill?tr('Check the monthly item','मासिक मद जाँचें','ಮಾಸಿಕ ಶುಲ್ಕ ಪರಿಶೀಲಿಸಿ'):
        ml?.review?tr('Review the wording','शब्दों की जाँच करें','ಪದಗಳನ್ನು ಪರಿಶೀಲಿಸಿ'):I18n.t(lang,'noneFound')),
      h('p',{},scope),h('strong',{class:monthlyBill?'next-step bill-review':'next-step'},action)));
    const verdict=into.querySelector('.answer h2').textContent;
    const topics=topicsOf(r.findings);
    const allLines=topics.length?[verdict+'. '+action,...topics.map(spokenTopic)]:[verdict+'. '+scope+' '+action];
    const tools=speechTools(allLines);
    into.append(tools);
    const overview=[];
    const more=h('details',{class:'evidence'},h('summary',{},I18n.t(lang,'viewDetails')));
    const seen=new Set();
    for(const f of r.findings){
      const c=I18n.category(lang,f.category,{label:f.label,plain:f.plain});
      const reason=h('article',{class:'finding '+f.severity},h('h3',{},c.label),h('p',{},c.plain),
        h('blockquote',{class:'private-source'},f.matched));
      if(!seen.has(f.category)&&seen.size<3){into.append(reason);overview.push(reason);seen.add(f.category);}
      more.append(h('h4',{class:'finding'},c.label),h('p',{class:'private-source'},f.excerpt),h('p',{},I18n.action(lang,f.category,f.tip)));
    }
    const sections=reviewSections(r,text,into,tools,overview,allLines,section);
    tools.after(sections.label);
    into.append(sections.detail);
    more.append(h('p',{},I18n.t(lang,'caveat')));
    if(ml?.review) more.append(h('section',{class:'ml-signal'},
      h('strong',{},tr('Experimental second check · Review the wording','प्रयोगात्मक दूसरी जाँच · शब्दों की समीक्षा करें','ಪ್ರಾಯೋಗಿಕ ಎರಡನೇ ಪರಿಶೀಲನೆ · ಪದಗಳನ್ನು ಪರಿಶೀಲಿಸಿ')),
      h('p',{},tr('Two local models found wording similar to flagged examples. This can be a false alarm. Check the full sentence, especially any exceptions or denials.',
        'दो स्थानीय मॉडल को चिह्नित उदाहरणों जैसे शब्द मिले। यह गलत चेतावनी भी हो सकती है। पूरा वाक्य जाँचें, खासकर अपवाद या इनकार।',
        'ಎರಡು ಸ್ಥಳೀಯ ಮಾದರಿಗಳು ಗುರುತಿಸಿದ ಉದಾಹರಣೆಗಳಂತಹ ಪದಗಳನ್ನು ಕಂಡುಕೊಂಡಿವೆ. ಇದು ತಪ್ಪು ಎಚ್ಚರಿಕೆಯೂ ಆಗಿರಬಹುದು. ಪೂರ್ಣ ವಾಕ್ಯವನ್ನು, ವಿಶೇಷವಾಗಿ ವಿನಾಯಿತಿ ಅಥವಾ ನಿರಾಕರಣೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.')),
      h('p',{class:'private-source'},tr('Influential terms · ','प्रमुख शब्द · ','ಪ್ರಮುಖ ಪದಗಳು · ')+ml.terms.join(', ')),
      h('a',{href:'#research'},tr('How the models were tested','मॉडल कैसे जाँचे गए','ಮಾದರಿಗಳನ್ನು ಹೇಗೆ ಪರೀಕ್ಷಿಸಲಾಯಿತು'))));
    into.append(more);
    into.append(h('button',{class:'btn ghost',onclick:()=>window.print()},tr('Print a text-free summary','बिना टेक्स्ट वाला सारांश प्रिंट करें','ಪಠ್ಯರಹಿತ ಸಾರಾಂಶವನ್ನು ಮುದ್ರಿಸಿ')));
  }
  // Shopping copy can signal pressure. A still image cannot verify stock or a timer.
  function shoppingCue(text){
    const shop=/\b(?:cart|basket|checkout|order|buy|purchase|shop|discount|sale|deal|offer|stock|shipping|price)\b/i;
    for(const [category,pattern] of [
      ['scarcity',/\b(?:selling fast|in high demand|low stock|limited (?:stock|availability|quantities)|almost sold out|(?:only|just) \d+ (?:items? )?(?:left|remaining))\b/ig],
      ['urgency',/\b(?:(?:offer|deal|sale|discount)\s+(?:ends?|expires?)|limited[- ]time offer|hurry|last chance|while (?:stocks?|supplies) last)\b/ig]
    ]){
      for(const m of text.matchAll(pattern)){
        const start=m.index,end=start+m[0].length;
        const excerpt=text.slice(Math.max(0,start-120),end+120);
        if(!shop.test(excerpt)||/\b(?:not|no|never|isn't|isn’t)\s+(?:in\s+)?$/i.test(text.slice(Math.max(0,start-24),start)))continue;
        const label=category==='scarcity'?tr('Stock claim','स्टॉक का दावा','ದಾಸ್ತಾನು ಹೇಳಿಕೆ'):tr('Time pressure','समय का दबाव','ಸಮಯದ ಒತ್ತಡ');
        return {category,start,end,excerpt,matched:m[0],severity:'medium',label,
          plain:tr('This wording may rush you. Stock and deadlines are unverified.','ये शब्द जल्दबाज़ी करा सकते हैं। स्टॉक और समय की पुष्टि नहीं हुई।','ಈ ಪದಗಳು ಆತುರಕ್ಕೆ ಕಾರಣವಾಗಬಹುದು. ಲಭ್ಯತೆ ಮತ್ತು ಸಮಯ ಖಚಿತವಾಗಿಲ್ಲ.'),
          tip:tr('Pause and compare prices.','रुकें और कीमतों की तुलना करें।','ನಿಲ್ಲಿ ಮತ್ತು ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ.')};
      }
    }
  }

  // Draft translations and experimental cues. Pending native review.
  function regionalResult(text,out){
    const copy=Regional.messages(lang);
    const hits=Regional.check(text);
    out.replaceChildren(h('h2',{},tr('Experimental Hindi, Kannada and Hinglish check','प्रयोगात्मक हिन्दी, कन्नड़ और हिंग्लिश जाँच','ಪ್ರಾಯೋಗಿಕ ಹಿಂದಿ, ಕನ್ನಡ ಮತ್ತು ಹಿಂಗ್ಲಿಷ್ ಪರಿಶೀಲನೆ')),
      h('p',{},tr('Full analysis is English only. Only selected recurring payment, processing fee and cancellation phrases were checked. Native review pending. Other text may be missed.',
        'केवल बार-बार भुगतान, प्रोसेसिंग शुल्क और रद्द करने के कुछ वाक्य जाँचे गए। मातृभाषी समीक्षा बाकी है। अन्य बातें छूट सकती हैं।',
        'ಮರುಕಳಿಸುವ ಪಾವತಿ, ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ಮತ್ತು ರದ್ದತಿಯ ಕೆಲವು ಪದಗಳನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಮಾತೃಭಾಷಿಕರ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ. ಇತರ ವಿಷಯಗಳು ತಪ್ಪಿಹೋಗಬಹುದು.')));
    if(!hits.length)out.append(h('p',{class:'next-step'},tr(
      'No supported phrase matched. Check the total, next charge and cancellation terms yourself.',
      'चुने हुए वाक्य नहीं मिले। कुल रकम, अगला भुगतान और रद्द करने की शर्तें खुद जाँचें।',
      'ಪರಿಚಿತ ಪದಗಳು ಸಿಗಲಿಲ್ಲ. ಒಟ್ಟು ಮೊತ್ತ, ಮುಂದಿನ ಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ಷರತ್ತುಗಳನ್ನು ನೀವೇ ಪರಿಶೀಲಿಸಿ.')));
    for(const {lang:script,topic,evidence} of hits){
      const [title,why,action]=copy[topic];
      out.append(h('section',{class:'finding'},h('h3',{},title),
        h('blockquote',{class:'private-source',lang:script},evidence),
        h('p',{},why),h('strong',{class:'next-step'},action)));
    }
    const lines=hits.length?[...new Set(hits.map(x=>x.topic))].map(t=>copy[t].join('. ')):[out.querySelector('.next-step').textContent];
    out.children[1].after(speechTools(lines));
  }
  async function check(previous) {
    const ta = h('textarea', { id:'policy-text', spellcheck:'false', autocomplete:'off', maxlength:50000, placeholder: tr('Paste Terms of Service, a loan agreement or a privacy policy here…', 'यहाँ सेवा की शर्तें, ऋण अनुबंध या गोपनीयता नीति पेस्ट करें…', 'ಸೇವಾ ನಿಯಮಗಳು, ಸಾಲ ಒಪ್ಪಂದ ಅಥವಾ ಗೌಪ್ಯತಾ ನೀತಿಯನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ…') });
    const errorHint=h('div',{id:'check-error',role:'alert'});
    const out = h('div', { class:'results',id:'check-result',tabindex:'-1','aria-live':'polite' });
    const status=h('p',{id:'ocr-status',role:'status'});
    const photo=h('input',{type:'file',id:'photo','aria-describedby':'photo-help',accept:'image/png,image/jpeg,image/webp'});
    const photoHelp=h('p',{id:'photo-help'},tr('PNG, JPEG or WebP · 8 MB maximum. Choose Mixed for multiple scripts. A short crop is usually clearer. Pictures stay on this device. Layout and checkbox states are not analysed.',
          'PNG, JPEG या WebP · अधिकतम 8 MB। कई लिपियों के लिए मिश्रित चुनें। छोटा चित्र अधिक स्पष्ट हो सकता है। चित्र इसी डिवाइस पर रहते हैं। लेआउट या चेकबॉक्स की स्थिति नहीं जाँची जाती।',
          'PNG, JPEG ಅಥವಾ WebP · ಗರಿಷ್ಠ 8 MB. ಹಲವು ಲಿಪಿಗಳಿದ್ದರೆ ಮಿಶ್ರ ಆಯ್ಕೆಮಾಡಿ. ಕೆಲವು ಸಾಲುಗಳಿಗೆ ಕತ್ತರಿಸಿ. ಚಿತ್ರಗಳು ಈ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುತ್ತವೆ. ಲೇಔಟ್ ಮತ್ತು ಚೆಕ್‌ಬಾಕ್ಸ್ ಸ್ಥಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುವುದಿಲ್ಲ.'));
    // The Android bridge may arrive after the first render.
    function nativePhotos(){
      photo.accept='image/png,image/jpeg,image/webp,image/heic,image/heif,image/avif';
      photoHelp.textContent=tr(
        'Photos up to 40 MiB and 120 MP. HEIC, HEIF and AVIF require device support. Crop for clearer text. Images stay on this device. Only text is checked.',
        '40 MiB और 120 MP तक की फ़ोटो। HEIC, HEIF और AVIF के लिए डिवाइस का समर्थन ज़रूरी है। साफ़ पाठ के लिए क्रॉप करें। चित्र इसी डिवाइस पर रहते हैं। केवल पाठ जाँचा जाता है।',
        '40 MiB ಮತ್ತು 120 MP ವರೆಗಿನ ಫೋಟೋಗಳು. HEIC, HEIF ಮತ್ತು AVIF ಗೆ ಸಾಧನದ ಬೆಂಬಲ ಬೇಕು. ಸ್ಪಷ್ಟ ಪಠ್ಯಕ್ಕಾಗಿ ಕತ್ತರಿಸಿ. ಚಿತ್ರಗಳು ಈ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುತ್ತವೆ. ಪಠ್ಯವನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.');
    }
    if(window.TrustLensNative)nativePhotos();
    else photo.addEventListener('native-ready',nativePhotos,{once:true});
    let pending=false, ticket=0, screenshot=false, partialRead=false, sourceLanguage='eng';
    const verify=h('input',{type:'checkbox',id:'verify-ocr','aria-describedby':'ocr-status'});
    const review=h('label',{class:'ocr-review',hidden:true},verify,tr(
      'I compared the text with the image, including amounts, decimal points and dates.',
      'मैंने रकम, दशमलव और तारीखों सहित टेक्स्ट का चित्र से मिलान किया है।',
      'ಮೊತ್ತ, ದಶಮಾಂಶ ಮತ್ತು ದಿನಾಂಕಗಳೂ ಸೇರಿದಂತೆ ಪಠ್ಯವನ್ನು ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿದ್ದೇನೆ.'));
    const uncertain=()=>tr('Text may be incomplete. Check amounts and decimal points.',
      'पाठ अधूरा हो सकता है। रकम और दशमलव जाँचें।',
      'ಪಠ್ಯ ಅಪೂರ್ಣವಾಗಿರಬಹುದು. ಮೊತ್ತ ಮತ್ತು ದಶಮಾಂಶ ಪರಿಶೀಲಿಸಿ.');
    const picker=h('select',{id:'ocr-language','aria-describedby':'photo-help'},
      h('option',{value:'eng',lang:'en'},'English'),h('option',{value:'hin',lang:'hi'},'हिन्दी'),
      h('option',{value:'kan',lang:'kn'},'ಕನ್ನಡ'),
      h('option',{value:'mixed'},tr('Mixed · Experimental','मिश्रित · प्रयोगात्मक','ಮಿಶ್ರ · ಪ್ರಾಯೋಗಿಕ')));
    const reviewOnly=()=>tr('Review the extracted text. No warning check was run. Full analysis is English only. Verify the text for the experimental check.',
      'निकाला गया टेक्स्ट जाँचें। चेतावनियों की जाँच नहीं हुई। प्रयोगात्मक जाँच से पहले टेक्स्ट मिलाएँ।',
      'ತೆಗೆದ ಪಠ್ಯ ಪರಿಶೀಲಿಸಿ. ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ. ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆಗೆ ಮೊದಲು ಪಠ್ಯ ಹೋಲಿಸಿ.');
    const languageControl=h('label',{for:'ocr-language'},tr('Screenshot language','स्क्रीनशॉट की भाषा','ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಭಾಷೆ'),picker);
    languageControl.hidden=document.documentElement.dataset.indicOcr!=='true'&&!(window.TrustLensOCRAssets?.hin&&window.TrustLensOCRAssets?.kan);
    let retryFile;
    picker.onchange=()=>{if(!pending&&retryFile)return readImage(retryFile,record?.undo);};
    const unsupported=()=>tr('Could not check this screenshot. Only English text is supported.','इस स्क्रीनशॉट की जाँच नहीं हो सकी। केवल अंग्रेज़ी टेक्स्ट समर्थित है।','ಈ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಇಂಗ್ಲಿಷ್ ಪಠ್ಯಕ್ಕೆ ಮಾತ್ರ ಬೆಂಬಲವಿದೆ.');
    function resetError(){
      errorHint.textContent='';
      ta.removeAttribute('aria-invalid');
      ta.removeAttribute('aria-describedby');
    }
    function invalid(){
      errorHint.textContent=out.textContent;
      ta.setAttribute('aria-invalid','true');
      ta.setAttribute('aria-describedby','check-error');
      ta.focus();
    }
    verify.addEventListener('change',()=>{errorHint.textContent='';});
    function offerRegional(){
      regional.hidden=!window.TrustLensRegional?.isRegional(ta.value);
    }
    const threshold=h('input',{id:'ocr-threshold',type:'checkbox'});
    const thresholdLabel=h('label',{for:'ocr-threshold'},threshold,' ',tr(
      'Compare a black-and-white pass on the next image · Experimental. Fine punctuation may disappear.',
      'अगले चित्र का श्वेत-श्याम पाठ भी मिलाएँ · प्रयोगात्मक। छोटे बिंदु छूट सकते हैं।',
      'ಮುಂದಿನ ಚಿತ್ರದ ಕಪ್ಪು ಬಿಳಿ ಓದನ್ನೂ ಹೋಲಿಸಿ · ಪ್ರಾಯೋಗಿಕ. ಸಣ್ಣ ಚುಕ್ಕೆಗಳು ಕಾಣದಿರಬಹುದು.'));
    const log=h('div',{id:'ocr-review-log',class:'private-source no-speech'});
    let controller,record,original,restoreOnCancel;
    const cancel=h('button',{id:'ocr-cancel',type:'button',hidden:true,onclick:()=>{
      if(restoreOnCancel){restoreOriginal(restoreOnCancel);return;}
      clear();status.textContent=tr('Reading cancelled.','पढ़ना रद्द हुआ।','ಓದುವುದನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.');photo.focus();
    }},tr('Cancel reading','पढ़ना रोकें','ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ'));
    function forget(){
      controller?.abort();controller=null;
      restoreOnCancel=original=record=null;log.replaceChildren();
    }
    // Keep the source in memory for reselecting an area. Decode only when requested.
    const cropSources=new WeakMap();
    function cropControl(file){
      const source=cropSources.get(file)||record?.undo?.file||file;
      const panel=h('details',{id:'ocr-crop'},h('summary',{},tr('Crop and read again','काटकर फिर पढ़ें','ಕತ್ತರಿಸಿ ಮತ್ತೆ ಓದಿ')));
      const view=h('canvas',{}),thumb=h('canvas',{}),msg=h('p',{role:'status'});
      const fields={},labels=[
        ['top',tr('Top','ऊपर','ಮೇಲೆ')],['bottom',tr('Bottom','नीचे','ಕೆಳಗೆ')],
        ['left',tr('Left','बाएँ','ಎಡ')],['right',tr('Right','दाएँ','ಬಲ')]];
      const action=h('button',{id:'read-area',type:'button',disabled:true},tr('Replace draft with selected area','चुने हिस्से से पाठ बदलें','ಆಯ್ದ ಭಾಗದಿಂದ ಪಠ್ಯ ಬದಲಿಸಿ'));
      panel.append(view);
      for(const [key,name] of labels){
        const slider=h('input',{type:'range',id:'crop-'+key,min:0,max:100,value:['bottom','right'].includes(key)?100:0,oninput:draw});
        fields[key]=slider;
        panel.append(h('label',{},name,' ',h('output',{}),slider));
      }
      panel.append(msg,action);
      function bounds(w,h){
        const [y,b,x,r]=labels.map(([k],i)=>Math.round(+fields[k].value*(i<2?h:w)/100));
        return [x,y,r-x,b-y];
      }
      function draw(){
        const {width:w,height:h}=view,g=view.getContext('2d');
        const [x,y,a,b]=bounds(w,h);
        action.disabled=!ready||a<2||b<2;
        for(const f of Object.values(fields))f.previousElementSibling.textContent=f.value+'%';
        if(!ready)return;
        g.drawImage(thumb,0,0);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,w,h);
        if(action.disabled)return;
        g.drawImage(thumb,x,y,a,b,x,y,a,b);
        g.strokeStyle='#ffae00';g.lineWidth=3;g.strokeRect(x,y,a,b);
      }
      let ready=false;
      function failed(){msg.textContent=tr('Could not crop. Try a smaller image.','छोटा चित्र आज़माएँ।','ಚಿಕ್ಕ ಚಿತ್ರವನ್ನು ಪ್ರಯತ್ನಿಸಿ.');}
      panel.ontoggle=async()=>{
        if(!panel.open||ready)return;
        try{
          const image=await createImageBitmap(source);
          try{
            if(!panel.isConnected)return;
            const scale=Math.min(1,720/image.width,900/image.height);
            view.width=thumb.width=Math.max(1,Math.round(image.width*scale));
            view.height=thumb.height=Math.max(1,Math.round(image.height*scale));
            thumb.getContext('2d').drawImage(image,0,0,view.width,view.height);
            ready=true;draw();
          }finally{image.close();}
        }catch{failed();}
      };
      action.onclick=async()=>{
        if(pending)return;
        const draft=ta.value;
        action.disabled=true;
        try{
          const image=await createImageBitmap(source),canvas=h('canvas',{});
          try{
            if(!panel.isConnected)return;
            const [x,y,w,hgt]=bounds(image.width,image.height);
            if(w<2||hgt<2||w*hgt>4000000)throw Error();
            canvas.width=w;canvas.height=hgt;
            canvas.getContext('2d').drawImage(image,x,y,w,hgt,0,0,w,hgt);
          }finally{image.close();}
          const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
          canvas.width=canvas.height=1;
          if(!blob||blob.size>8*1024*1024)throw Error();
          if(!panel.isConnected||pending||ta.value!==draft)return;
          const cropped=new File([blob],'area.png',{type:'image/png'});
          cropSources.set(cropped,source);
          await readImage(cropped,record?.undo);
          if(ta.isConnected)ta.focus();
        }catch{failed();}finally{if(panel.isConnected)draw();}
      };
      return panel;
    }
    function restoreOriginal(previous){
      clear();
      inspect(previous.file,previous.report);
      ta.value=previous.text;picker.value=sourceLanguage=previous.code;
      ({screenshot,partialRead,retryFile}=previous);
      review.hidden=!screenshot;verify.checked=false;status.textContent=previous.status;
      ta.lang={eng:'en',hin:'hi',kan:'kn',mixed:'und'}[sourceLanguage];
      offerRegional();ta.focus();
    }
    function pageOptions(file,report){
      const previous=report.undo;
      const pages=previous?.report.pages||report.pages;
      if(!pages?.length)return;
      const group=h('div',{class:'page-options'});
      group.append(h('p',{},tr('Paper detected. Straightening replaces the draft. Compare prices with the original.',
        'कागज़ मिला। सीधा करने पर मसौदा बदल जाएगा। रकम मूल चित्र से मिलाएँ।',
        'ಕಾಗದ ಕಂಡುಬಂದಿದೆ. ನೇರಗೊಳಿಸಿದಾಗ ಕರಡು ಬದಲಾಗುತ್ತದೆ. ಮೊತ್ತವನ್ನು ಮೂಲ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ.')));
      const source=previous?.file||file;
      pages.forEach((quad,i)=>{
        const label=pages.length===1?tr('Straighten and read','सीधा करके पढ़ें','ನೇರಗೊಳಿಸಿ ಓದಿ'):
          [tr('Read left sheet','बायाँ पन्ना पढ़ें','ಎಡ ಹಾಳೆ ಓದಿ'),tr('Read right sheet','दायाँ पन्ना पढ़ें','ಬಲ ಹಾಳೆ ಓದಿ')][i];
        group.append(h('button',{type:'button',id:'straighten-'+(i+1),onclick:async()=>{
          if(pending)return;
          const undo=previous||{file,report,text:ta.value,code:picker.value,screenshot,partialRead,retryFile,status:status.textContent};
          const task=++ticket;
          restoreOnCancel=undo;controller=new AbortController();busy(true);
          status.textContent=tr('Straightening…','सीधा कर रहे हैं…','ನೇರಗೊಳಿಸಲಾಗುತ್ತಿದೆ…');
          try{
            const blob=await window.TrustLensOCR.straighten(source,quad,controller.signal);
            if(task!==ticket||!group.isConnected)return;
            if(!blob?.size||blob.size>8*1024*1024)throw Error();
            const corrected=new File([blob],'page.png',{type:'image/png'});
            cropSources.set(corrected,source);
            await readImage(corrected,undo);
          }catch{
            if(task===ticket){
              busy(false);offerRegional();
              status.textContent=tr('Could not straighten. Try a manual crop.','सीधा नहीं हुआ। चित्र खुद काटें।','ನೇರಗೊಳಿಸಲು ಆಗಲಿಲ್ಲ. ಕೈಯಾರೆ ಕತ್ತರಿಸಿ.');
            }
          }
        }},label));
      });
      if(previous?.text)group.append(h('details',{id:'original-draft'},
        h('summary',{},tr('Compare with original draft','मूल मसौदे से मिलाएँ','ಮೂಲ ಕರಡಿನೊಂದಿಗೆ ಹೋಲಿಸಿ')),
        h('pre',{},previous.text)));
      if(previous)group.append(h('button',{type:'button',id:'restore-photo',onclick:()=>{
        if(pending)return;
        restoreOriginal(previous);
      }},tr('Restore original draft','मूल मसौदा वापस लाएँ','ಮೂಲ ಕರಡು ಮರುಸ್ಥಾಪಿಸಿ')));
      log.append(group);
    }
    function inspect(file,report){
      log.parentElement.open=false;
      original=file;record=report;log.replaceChildren();delete log.dataset.fallback;
      const preview=h('canvas',{hidden:true});
      let selection=0;
      async function highlight(box,row){
        const id=++selection;
        const bitmap=await createImageBitmap(file);
        try{
          if(id!==selection||record!==report||!row.isConnected)return;
          row.append(preview);
          const y=Math.max(0,box.y-box.h-12),height=Math.min(bitmap.height-y,box.h*3+24);
          const scale=Math.min(1,900/bitmap.width,500/height);
          preview.width=Math.ceil(bitmap.width*scale);preview.height=Math.ceil(height*scale);
          const g=preview.getContext('2d');
          g.drawImage(bitmap,0,y,bitmap.width,height,0,0,preview.width,preview.height);
          g.strokeStyle='#eb5500';g.lineWidth=2;
          g.strokeRect(box.x*scale-2,(box.y-y)*scale-2,box.w*scale+4,box.h*scale+4);
          preview.hidden=false;preview.scrollIntoView?.({block:'nearest'});
        }finally{bitmap.close()}
      }
      const checks=[...report.uncertain];
      for(const pass of report.passes){
        if(!pass.mode.startsWith('block'))continue;
        for(const row of pass.rows||[]){
          if(!/\p{Sc}|\bINR\b|\p{Nd}+[.,]\p{Nd}+|^\p{Nd}+$/u.test(row.text))continue;
          if(!checks.some(c=>c.text===row.text&&c.y===row.y))checks.push({...row,amount:true});
        }
      }
      if(checks.length){
        log.append(h('strong',{},tr('Compare with the original before typing corrections. Never infer a missing price.',
          'सुधारने से पहले मूल चित्र से मिलाएँ। छूटी रकम का अनुमान न लगाएँ।',
          'ತಿದ್ದುವ ಮೊದಲು ಮೂಲ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ. ಕಾಣದ ಮೊತ್ತವನ್ನು ಊಹಿಸಬೇಡಿ.')));
        const compact=checks.length>3;
        const priority=b=>b.conflict?2:b.amount||/\p{Sc}|\bINR\b|\p{Nd}+[.,]\p{Nd}+/u.test(b.text)?1:0;
        if(compact){
          checks.sort((a,b)=>priority(b)-priority(a));
          if(checks.filter(b=>b.withheld).length>=3)log.firstElementChild.textContent=tr(
            'Several lines were unreadable. Crop to the text you need and retry, or correct the draft below. Never guess an amount.',
            'कई पंक्तियाँ पढ़ी नहीं जा सकीं। ज़रूरी हिस्सा काटकर फिर कोशिश करें या नीचे पाठ सुधारें। रकम का अनुमान न लगाएँ।',
            'ಹಲವು ಸಾಲುಗಳನ್ನು ಓದಲು ಆಗಲಿಲ್ಲ. ಬೇಕಾದ ಭಾಗವನ್ನು ಕತ್ತರಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೆಳಗಿನ ಪಠ್ಯವನ್ನು ಸರಿಪಡಿಸಿ. ಮೊತ್ತವನ್ನು ಊಹಿಸಬೇಡಿ.');
        }
        const shown=compact?Number(priority(checks[0])>0):checks.length;
        const rest=checks.slice(shown);
        const more=h('details',{class:'ocr-lines'},h('summary',{},
          tr('Review remaining lines','बाकी पंक्तियाँ जाँचें','ಉಳಿದ ಸಾಲುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ')+' ('+rest.length+') · '+
          tr('Conflicting numbers','अलग-अलग अंक','ಸಂಖ್ಯೆಗಳು ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ')+' '+rest.filter(b=>b.conflict).length));
        for(const [i,box] of checks.entries()){
          const label=box.amount?tr('Verify amount','रकम जाँचें','ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ'):box.conflict?tr('Conflicting numbers','अलग-अलग अंक','ಸಂಖ್ಯೆಗಳು ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ'):
            box.withheld?tr('Withheld','हटाया गया','ಕೈಬಿಡಲಾಗಿದೆ'):tr('Check wording','शब्द जाँचें','ಪಠ್ಯ ಪರಿಶೀಲಿಸಿ');
          const words=[box.text,...box.alternatives||[]].join(' ↔ ');
          const row=h('p',{},h('strong',{},label+' · '),words,' ',
            h('button',{type:'button',onclick:()=>highlight(box,row).catch(()=>{preview.hidden=true;})},
            tr('Show region','चित्र में देखें','ಚಿತ್ರದಲ್ಲಿ ನೋಡಿ')));
          (i<shown?log:more).append(row);
        }
        if(compact)log.append(more);
      }
      const conflicts=checks.filter(b=>b.conflict).length;
      log.previousElementSibling.textContent=conflicts
        ?tr('Review conflicting readings','अलग रीडिंग जाँचें','ಭಿನ್ನ ಓದುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ')+' ('+conflicts+')'
        :tr('Review image details','चित्र का विवरण','ಚಿತ್ರದ ವಿವರಗಳು');
      pageOptions(file,report);
      log.append(preview,cropControl(file));
      const raw=h('details',{},h('summary',{},tr('Original OCR readings and word confidence','मूल OCR और शब्दों का विश्वास स्तर','ಮೂಲ OCR ಮತ್ತು ಪದದ ವಿಶ್ವಾಸ ಮಟ್ಟ')));
      for(const pass of report.passes)raw.append(h('pre',{},pass.mode+'\n'+pass.raw+'\n'+
        pass.words.map(w=>w.text+' ['+Math.round(w.confidence)+']').join(' ')));
      log.append(raw);
    }
    function busy(value){
      if(!value)restoreOnCancel=null;
      cancel.hidden=!value;threshold.disabled=value;
      captureCard.classList.toggle('is-scanning',value);
      if(ta.isConnected)langSel.disabled=value;
      regional.hidden=true;pending=value;picker.disabled=value;ta.disabled=value;analyse.disabled=value;
      ta.setAttribute('aria-busy',String(value));
    }
    function clear(){
      Reader()?.stop();
      forget();resetError();
      review.hidden=true;verify.checked=false;
      retryFile=null;ticket++;screenshot=false;busy(false);ta.removeAttribute('lang');photo.value='';ta.value='';
      out.replaceChildren();status.textContent='';
    }
    photo.addEventListener("share-reset",clear);
    photo.onchange=()=>readImage(photo.files[0]);
    async function readImage(file,undo){
      if(!file)return;
      forget();restoreOnCancel=undo;controller=new AbortController();retryFile=null;
      resetError();
      const task=++ticket;
      review.hidden=true;verify.checked=false;
      let incomplete=false;
      const code=picker.value;
      sourceLanguage=code;
      ta.lang={eng:'en',hin:'hi',kan:'kn',mixed:'und'}[code];
      screenshot=true;busy(true);ta.value='';out.replaceChildren();
      status.textContent=tr('Reading on this device…','इस डिवाइस पर पढ़ा जा रहा है…','ಈ ಸಾಧನದಲ್ಲಿ ಓದಲಾಗುತ್ತಿದೆ…');
      try{
        const label=status.textContent;
        const text=await window.TrustLensOCR.read(file,p=>{if(ticket===task)status.textContent=label+' '+p+'%';},code,()=>{incomplete=true;},{
          signal:controller.signal,threshold:threshold.checked,review:report=>{if(ticket===task&&photo.isConnected)inspect(file,undo?{...report,undo}:report);}
        });
        if(ticket!==task || !photo.isConnected)return;
        const prices=s=>s.match(/(?<![\p{Nd}.,])[-+]?\p{Sc}?\p{Nd}+(?:[.,]\p{Nd}{3})*[.,]\p{Nd}{2}(?!\p{Nd})/gu)||[];
        const before=prices(undo?.text||''),after=prices(text);
        if(before.length&&!after.length){
          // Do not replace a monetary draft with a correction that lost all decimals.
          throw Object.assign(Error('Lost decimal amounts'),{code:'lostAmounts'});
        }
        // Editing clears retryFile. Only retry untouched partial readings.
        const counts=new Map();
        for(const value of after)counts.set(value,(counts.get(value)||0)+1);
        const missing=before.some(value=>{
          const n=counts.get(value)||0;
          counts.set(value,n-1);
          return !n;
        });
        incomplete=incomplete||missing;
        retryFile=incomplete?file:null;
        partialRead=incomplete;
        ta.value=text;
        review.hidden=false;
        if(missing){
          status.textContent=tr('Some prices may be missing or changed. Compare with the original draft before confirming.',
            'कुछ कीमतें गायब या बदली हो सकती हैं। पुष्टि करने से पहले मूल मसौदे से तुलना करें।',
            'ಕೆಲವು ಬೆಲೆಗಳು ಕಾಣೆಯಾಗಿರಬಹುದು ಅಥವಾ ಬದಲಾಗಿರಬಹುದು. ದೃಢೀಕರಿಸುವ ಮೊದಲು ಮೂಲ ಕರಡಿನೊಂದಿಗೆ ಹೋಲಿಸಿ.');
          status.scrollIntoView?.({block:'center',behavior:'instant'});
          return;
        }
        const notice=incomplete?uncertain()+' ':'';
        if(code!=='eng'){status.textContent=notice+reviewOnly();return;}
        status.textContent=notice||tr('Check the text, then tap Analyse text.','पाठ जाँचें, फिर विश्लेषण करें।','ಪಠ್ಯ ಪರಿಶೀಲಿಸಿ, ನಂತರ ವಿಶ್ಲೇಷಿಸಿ.');
      }catch(error){
        if(ticket!==task)return;
        if(undo?.text){
          // A failed sheet must not leave an empty editor or a stale analysis.
          inspect(undo.file,{...undo.report,undo});
          log.dataset.fallback='original';
          ta.value=undo.text;
          picker.value=sourceLanguage=undo.code;
          ta.lang={eng:'en',hin:'hi',kan:'kn',mixed:'und'}[sourceLanguage];
          screenshot=true;review.hidden=false;partialRead=true;retryFile=null;
          status.textContent=error?.code==='lostAmounts'?tr(
            'The new reading had no decimal amounts. The original draft is shown. Verify the selected sheet manually.',
            'नई रीडिंग में दशमलव वाली रकम नहीं मिली। मूल मसौदा दिखाया गया है। चुना पन्ना खुद जाँचें।',
            'ಹೊಸ ಓದಿನಲ್ಲಿ ದಶಮಾಂಶ ಮೊತ್ತಗಳಿಲ್ಲ. ಮೂಲ ಕರಡನ್ನು ತೋರಿಸಲಾಗಿದೆ. ಆಯ್ದ ಹಾಳೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.'):
            tr('Could not read that sheet. The original draft is shown. Check all amounts before analysing.',
            'यह पन्ना पढ़ा नहीं जा सका। मूल मसौदा दिखाया गया है। विश्लेषण से पहले सभी रकम जाँचें।',
            'ಈ ಹಾಳೆಯನ್ನು ಓದಲು ಆಗಲಿಲ್ಲ. ಮೂಲ ಕರಡನ್ನು ತೋರಿಸಲಾಗಿದೆ. ವಿಶ್ಲೇಷಣೆಗೆ ಮೊದಲು ಎಲ್ಲಾ ಮೊತ್ತಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.');
          status.scrollIntoView?.({block:'center',behavior:'instant'});
          return;
        }
        const reason={
          size:tr('Could not read screenshot. Crop to 8 MiB, 16 megapixels and 12,000 pixels tall or less.',
            'स्क्रीनशॉट पढ़ा नहीं जा सका। चित्र को 8 MiB, 16 मेगापिक्सल और 12,000 पिक्सल ऊँचाई तक छोटा करें।',
            'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಲಾಗಲಿಲ್ಲ. ಚಿತ್ರವನ್ನು 8 MiB, 16 ಮೆಗಾಪಿಕ್ಸೆಲ್ ಮತ್ತು 12,000 ಪಿಕ್ಸೆಲ್ ಎತ್ತರದ ಮಿತಿಗೆ ಕತ್ತರಿಸಿ.'),
          format:tr('Could not read screenshot. Use a PNG, JPEG or WebP image.',
            'स्क्रीनशॉट पढ़ा नहीं जा सका। PNG, JPEG या WebP चित्र चुनें।',
            'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಲಾಗಲಿಲ್ಲ. PNG, JPEG ಅಥವಾ WebP ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ.'),
          decode:tr('Could not read screenshot. Try another image or type the text below.',
            'स्क्रीनशॉट पढ़ा नहीं जा सका। दूसरा चित्र चुनें या नीचे लिखें।',
            'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಲಾಗಲಿಲ್ಲ. ಇನ್ನೊಂದು ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಪಠ್ಯ ಬರೆಯಿರಿ.')
        }[error?.code];
        if(undo&&!record)inspect(file,{passes:[],uncertain:[],undo});
        if(reason){status.textContent=reason;screenshot=false;ta.removeAttribute('lang');return;}
        if(ticket===task){retryFile=file;screenshot=false;ta.removeAttribute('lang');}
        if(ticket===task)status.textContent=window.TrustLensNative?tr(
          'Could not read screenshot. Change Screenshot language to retry in English, Hindi or Kannada, or type the text below.',
          'स्क्रीनशॉट पढ़ा नहीं जा सका। दोबारा कोशिश के लिए स्क्रीनशॉट की भाषा अंग्रेज़ी, हिन्दी या कन्नड़ चुनें या नीचे टेक्स्ट लिखें।',
          'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಭಾಷೆಯನ್ನು ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಪಠ್ಯ ಬರೆಯಿರಿ.'
        ):(code==='eng'?unsupported()+' ':'')+tr('Could not read screenshot. Try a sharper crop or type the wording below.',
          'स्क्रीनशॉट पढ़ा नहीं जा सका। अधिक साफ़ क्रॉप आज़माएँ या नीचे शब्द टाइप करें।',
          'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಲಾಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟವಾದ ಕ್ರಾಪ್ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಪದಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ.');
      }finally{
        if(ticket===task){busy(false);photo.value='';offerRegional();}
      }
    };
    ta.oninput=()=>{
      Reader()?.stop();
      retryFile=null;resetError();out.replaceChildren();verify.checked=false;offerRegional();
      if(!pending&&!ta.value){forget();screenshot=false;review.hidden=true;ta.removeAttribute('lang');status.textContent='';}
      else if(!pending&&!screenshot)status.textContent='';
    };
    function showResult(top){
      if(screenshot)status.textContent=partialRead?uncertain():'';
      const controls=h('div',{class:'row no-speech'},
        h('button',{class:'btn result-listen',onclick:()=>document.getElementById('listen').click()},I18n.t(lang,'listen')),
        h('button',{class:'btn ghost result-stop',hidden:true,onclick:()=>document.getElementById('stop').click()},I18n.t(lang,'stop')),
        h('span',{class:'result-status'}));
      const label=out.querySelector('.finding h3')?.textContent;
      const gist=['urgency','scarcity'].includes(top?.category)?top.label+' — '+top.tip
        :top?.category==='auto_debit'
        ?tr('Recurring charge — check when payments stop.','बार-बार कटौती — जाँचें कि भुगतान कब रुकेगा।','ಮರುಕಳಿಸುವ ಪಾವತಿ — ಯಾವಾಗ ನಿಲ್ಲುತ್ತದೆ ಎಂದು ಪರಿಶೀಲಿಸಿ.')
        :label?label+tr(' — review before agreeing.',' — सहमति से पहले जाँचें।',' — ಒಪ್ಪುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.')
        :null;
      if(gist){
        const toggle=h('button',{class:'btn ghost result-toggle','aria-expanded':'false'},I18n.t(lang,'viewDetails'));
        toggle.onclick=()=>{
          const open=toggle.getAttribute('aria-expanded')!=='true';
          toggle.setAttribute('aria-expanded',String(open));
          toggle.textContent=open?tr('Hide details','विवरण छिपाएँ','ವಿವರ ಮರೆಮಾಡಿ'):I18n.t(lang,'viewDetails');
        };
        out.prepend(h('strong',{class:'result-gist'},gist),controls,toggle);
      }else out.prepend(controls);
      out.focus({preventScroll:true});out.scrollIntoView?.({block:'start'});
    }
    const run=(experimental=false,section)=>{
      Reader()?.stop();
      if(pending)return;
      resetError();
      if(!experimental&&screenshot&&sourceLanguage!=='eng'&&!verify.checked){out.textContent=reviewOnly();errorHint.textContent=out.textContent;verify.focus();return;}
      if(screenshot&&!verify.checked){
        out.textContent=tr('Check the text against the image and tick the box before analysis.',
          'जाँच से पहले टेक्स्ट का चित्र से मिलान करके बॉक्स चुनें।',
          'ವಿಶ್ಲೇಷಣೆಗೆ ಮೊದಲು ಪಠ್ಯವನ್ನು ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ ಗುರುತು ಹಾಕಿ.');
        errorHint.textContent=out.textContent;verify.focus();return;
      }
      const text=ta.value.trim();
      if(text.length<12){out.textContent=tr('Enter a complete sentence before checking.','जाँचने से पहले एक पूरा वाक्य दर्ज करें।','ಪರಿಶೀಲಿಸುವ ಮೊದಲು ಪೂರ್ಣ ವಾಕ್ಯವನ್ನು ನಮೂದಿಸಿ.');return invalid();}
      if(experimental||(screenshot&&sourceLanguage!=='eng')||window.TrustLensRegional?.isRegional(text)){
        regionalResult(text,out);
        // Keep complete English sentences in a mixed message. Never join fragments across scripts.
        const english=text.split(/(?<=[.!?।])\s+|[\r\n]+/u).filter(s=>I18n.readableEnglish(s)).join('\n');
        if(english){
          const result=Policy.analyze(english);
          if(result.findings.length){
            const regionalNotes=h('section',{},...out.childNodes);
            renderResult(result,out,english,false,section);
            out.append(regionalNotes);
          }
        }
        showResult();
        if(out.querySelector('.result-gist'))out.prepend(h('small',{class:'check-scope'},tr('Experimental regional check','प्रयोगात्मक क्षेत्रीय जाँच','ಪ್ರಾಯೋಗಿಕ ಪ್ರಾದೇಶಿಕ ಪರಿಶೀಲನೆ')));
        return;
      }
      // Short labels may trigger an existing rule, but never issue a clean verdict for fragments.
      const short=/^[a-z]+ [a-z]+[.!]?$/i.test(text);
      const cue=shoppingCue(text);
      if(!cue&&!I18n.readableEnglish(text)&&!(short&&Policy.analyze(text).findings.length)){
        out.textContent=tr('Could not verify readable English. Full analysis is English only.','पठनीय अंग्रेज़ी की पुष्टि नहीं हुई। पूरी जाँच केवल अंग्रेज़ी में है।','ಓದಬಹುದಾದ ಇಂಗ್ಲಿಷ್ ಖಚಿತವಾಗಿಲ್ಲ. ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ.');
        return invalid();
      }
      const result=Policy.analyze(text);
      if(cue)result.findings.push(cue);
      renderResult(result,out,text,screenshot && partialRead,section);
      if(screenshot&&partialRead)out.append(h('small',{class:'check-scope'},tr('Only the English parts were checked. Other lines may be missing.','केवल अंग्रेज़ी भागों की जाँच हुई। अन्य पंक्तियाँ छूट सकती हैं।','ಇಂಗ್ಲಿಷ್ ಭಾಗಗಳನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಇತರ ಸಾಲುಗಳು ತಪ್ಪಿರಬಹುದು.')));
      showResult(result.findings[0]);
    };
    const analyse=h('button',{class:'btn',onclick:()=>run()},I18n.t(lang,'analyse'));
    const regional=h('button',{id:'regional',class:'btn',hidden:true,onclick:()=>run(true)},
      tr('Try Hindi / Kannada / Hinglish check · Experimental','हिन्दी / कन्नड़ / हिंग्लिश जाँच · प्रयोगात्मक','ಹಿಂದಿ / ಕನ್ನಡ / ಹಿಂಗ್ಲಿಷ್ ಪರಿಶೀಲನೆ · ಪ್ರಾಯೋಗಿಕ'));
    const sample = 'The app will access and upload your entire contact list, SMS inbox and call logs to our servers, even when the app is running in the background. Our collection agents may contact your family members, friends and employer for recovery purposes without prior notice. The interest rate applicable is 0.15% per day. A processing fee of 12% is deducted upfront. You authorize us to debit your account through auto-debit for any outstanding amount without further notice. All fees are non-refundable under any circumstances.';
    const cookieSample = 'We use cookies to keep you signed in and remember your shopping cart. With your consent, we and our advertising partners also use cookies for audience measurement and personalised advertising. These cookies may link your visits to a device identifier and are kept for up to 13 months. Accept all · Reject all · Manage preferences';
    const captureCard=h('section',{class:'card capture private-source'},
      h('div',{class:'drop-head'},dropArt(),h('label',{for:'photo'},tr('Read a screenshot','स्क्रीनशॉट पढ़ें','ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಓದಿ'))),
      languageControl,
      photo,status,cancel,
      h('details',{id:'image-options'},h('summary',{},tr('Image options','चित्र के विकल्प','ಚಿತ್ರದ ಆಯ್ಕೆಗಳು')),photoHelp,thresholdLabel),
      h('details',{id:'image-review'},h('summary',{},tr('Review image details','चित्र का विवरण','ಚಿತ್ರದ ವಿವರಗಳು')),log));
    const form=h('div', {class:'summary-only',lang}, h('p',{class:'kicker'},tr('On-device text check','डिवाइस पर टेक्स्ट जाँच','ಸಾಧನದಲ್ಲಿಯೇ ಪಠ್ಯ ಪರಿಶೀಲನೆ')),
      h('h1', {}, tr('Read the fine print','बारीक शर्तें पढ़ें','ಸೂಕ್ಷ್ಮ ಷರತ್ತುಗಳನ್ನು ಓದಿ')),
      h('p',{class:'lead'},tr('Use a fictional or public example. Remove private details first. Full analysis is English only. Paste Hindi or Kannada to try three experimental checks. Native review pending.',
        'काल्पनिक या सार्वजनिक उदाहरण का उपयोग करें। पहले निजी विवरण हटाएँ। पूरी जाँच केवल अंग्रेज़ी में है। हिन्दी या कन्नड़ पेस्ट करके तीन प्रयोगात्मक जाँच आज़माएँ। मातृभाषी समीक्षा बाकी है।',
        'ಕಾಲ್ಪನಿಕ ಅಥವಾ ಸಾರ್ವಜನಿಕ ಉದಾಹರಣೆಯನ್ನು ಬಳಸಿ. ಮೊದಲು ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ತೆಗೆದುಹಾಕಿ. ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ. ಮೂರು ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆಗಳಿಗೆ ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡ ಪಠ್ಯ ಅಂಟಿಸಿ. ಮಾತೃಭಾಷಿಕರ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ.')),
      captureCard,h('label',{for:'policy-text',class:'input-label'},tr('Paste or review text','टेक्स्ट पेस्ट करें या जाँचें','ಪಠ್ಯ ಅಂಟಿಸಿ ಅಥವಾ ಪರಿಶೀಲಿಸಿ')), ta, review, errorHint,
      h('div', { class: 'row' }, analyse, h('button', { class: 'btn ghost', onclick: () => { clear(); ta.value = sample; run(); } }, tr('Try a sample (typical predatory loan app)', 'उदाहरण आज़माएँ (सामान्य शोषक लोन ऐप)', 'ಉದಾಹರಣೆ ಪ್ರಯತ್ನಿಸಿ (ಸಾಮಾನ್ಯ ಸಾಲದ ಆ್ಯಪ್)')),
        h('button', { class: 'btn ghost', onclick: () => { clear(); ta.value = cookieSample; run(false, 'cookies'); } }, tr('Try a cookie notice sample', 'कुकी सूचना का उदाहरण आज़माएँ', 'ಕುಕೀ ಸೂಚನೆಯ ಉದಾಹರಣೆ ಪ್ರಯತ್ನಿಸಿ')),
        regional,h('button', { class: 'btn ghost', onclick: clear }, I18n.t(lang, 'clear'))), out);
    // Transfer only the current check across a language switch. Never persist the draft.
    form.dispose=()=>{ticket++;forget();};
    form.snapshot=()=>({original,record,text:ta.value,code:picker.value,screenshot,sourceLanguage,partialRead,
      section:out.dataset.section,verified:verify.checked,checked:!!out.querySelector('.result-listen'),retryFile});
    if(previous){
      if(previous.record)inspect(previous.original,previous.record);
      ta.value=previous.text;
      picker.value=previous.code;
      ({screenshot,sourceLanguage,partialRead,retryFile}=previous);
      offerRegional();
      if(screenshot){
        review.hidden=false;verify.checked=previous.verified;
        ta.lang={eng:'en',hin:'hi',kan:'kn',mixed:'und'}[sourceLanguage];
        status.textContent=(partialRead?uncertain()+' ':'')+reviewOnly();
      }
      if(previous.checked)run(false,previous.section);
    }
    return form;
  }

  async function learn() {
    const pt = await patterns().catch(() => null);
    const wrap = h('div', { lang }, h('h1', {}, tr('Learn & act', 'जानें और कदम उठाएँ', 'ತಿಳಿಯಿರಿ ಮತ್ತು ಕ್ರಮ ಕೈಗೊಳ್ಳಿ')),
      h('p', { class: 'lead' }, tr('Dark patterns are design choices that trick or pressure you into decisions that benefit the company. Here is how to recognise them and what you can do.',
        'डार्क पैटर्न ऐसे डिज़ाइन तरीके हैं जो आपको धोखा देकर या दबाव डालकर ऐसे फैसले लेने को मजबूर करते हैं जिनसे कंपनी को फ़ायदा हो। इन्हें पहचानने और कार्रवाई करने का तरीका यहाँ है।',
        'ಡಾರ್ಕ್ ಪ್ಯಾಟರ್ನ್‌ಗಳು ಕಂಪನಿಗೆ ಲಾಭವಾಗುವ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ನಿಮಗೆ ಮೋಸ ಅಥವಾ ಒತ್ತಡ ಹೇರುವ ವಿನ್ಯಾಸ ತಂತ್ರಗಳಾಗಿವೆ. ಇವನ್ನು ಗುರುತಿಸುವುದು ಹೇಗೆ ಮತ್ತು ನೀವೇನು ಮಾಡಬಹುದು ಎಂಬುದು ಇಲ್ಲಿದೆ.')));
    wrap.append(h('h2', {}, tr('The tricks, explained', 'चालें — सरल शब्दों में', 'ತಂತ್ರಗಳ ವಿವರಣೆ')));
    const g = h('div', { class: 'grid' });
    if (pt) for (const [id, p] of Object.entries(pt.domPatterns)) g.append(h('div', { class: 'card' },
      h('div', { class: 'trick-head' }, trickIcon(id), h('h3', {}, I18n.domTitle(lang, id, p.label))),
      h('p', {}, I18n.domText(lang, id, p.text)),
      h('p', { class: 'muted' }, tr('Closest named pattern: ', 'सबसे नज़दीकी मानक पैटर्न: ', 'ಸಮೀಪದ ಗುರುತಿಸಿದ ಮಾದರಿ: ') + p.guideline)));
    wrap.append(g, h('p', { class: 'muted' }, pt ? tr(pt.disclaimer, 'दिशानिर्देश मिलान केवल अनुमानित और जानकारी के लिए हैं, कानूनी सलाह नहीं।', 'ಮಾರ್ಗಸೂಚಿ ಹೋಲಿಕೆಗಳು ಅಂದಾಜು ಮತ್ತು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ, ಕಾನೂನು ಸಲಹೆಯಲ್ಲ.') : ''));

    wrap.append(h('h2', {}, tr('Red flags in loan apps', 'लोन ऐप्स में खतरे के संकेत', 'ಸಾಲದ ಆ್ಯಪ್‌ಗಳಲ್ಲಿ ಎಚ್ಚರಿಕೆಯ ಸಂಕೇತಗಳು')),
      h('div', { class: 'card' }, h('ul', { class: 'clean' },
        h('li', {}, tr('Asks for your contacts, SMS, call log, photos or files. Pause and check why access is requested.', 'आपके कॉन्टैक्ट्स, SMS, कॉल लॉग, फ़ोटो या फ़ाइलों की अनुमति माँगता है। रुकें और जाँचें कि यह पहुँच क्यों माँगी जा रही है।', 'ನಿಮ್ಮ ಸಂಪರ್ಕಗಳು, SMS, ಕರೆ ವಿವರ, ಫೋಟೋ ಅಥವಾ ಫೈಲ್‌ಗಳಿಗೆ ಅನುಮತಿ ಕೇಳುತ್ತದೆ. ನಿಲ್ಲಿಸಿ ಮತ್ತು ಏಕೆ ಕೇಳಲಾಗುತ್ತಿದೆ ಎಂದು ಪರಿಶೀಲಿಸಿ.')),
        h('li', {}, tr('Interest or fees quoted “per day” or “per month” (0.1% per day is about 36.5% a year), or fees deducted before you receive the money.', 'ब्याज या शुल्क "प्रति दिन" या "प्रति माह" बताया जाता है (0.1% प्रति दिन लगभग 36.5% सालाना होता है), या पैसे मिलने से पहले ही शुल्क काट लिया जाता है।', 'ಬಡ್ಡಿ ಅಥವಾ ಶುಲ್ಕವನ್ನು "ಪ್ರತಿ ದಿನ" ಅಥವಾ "ಪ್ರತಿ ತಿಂಗಳು" ಎಂದು ಹೇಳಲಾಗುತ್ತದೆ (ದಿನಕ್ಕೆ 0.1% ಎಂದರೆ ವರ್ಷಕ್ಕೆ ಸುಮಾರು 36.5%), ಅಥವಾ ಹಣ ಸಿಗುವ ಮೊದಲೇ ಶುಲ್ಕ ಕಡಿತಗೊಳಿಸಲಾಗುತ್ತದೆ.')),
        h('li', {}, tr('Threatens or mentions contacting your family, friends or employer.', 'परिवार, दोस्तों या नियोक्ता से संपर्क करने की धमकी देता है या उसका ज़िक्र करता है।', 'ನಿಮ್ಮ ಕುಟುಂಬ, ಸ್ನೇಹಿತರು ಅಥವಾ ಉದ್ಯೋಗದಾತರನ್ನು ಸಂಪರ್ಕಿಸುವುದಾಗಿ ಬೆದರಿಸುತ್ತದೆ ಅಥವಾ ಉಲ್ಲೇಖಿಸುತ್ತದೆ.')),
        h('li', {}, tr('Not clearly linked to a bank or an RBI-regulated lender. Check the lender’s name on the RBI website before you borrow.', 'किसी बैंक या RBI द्वारा विनियमित ऋणदाता से स्पष्ट रूप से जुड़ा नहीं है। उधार लेने से पहले RBI वेबसाइट पर ऋणदाता का नाम जाँचें।', 'ಬ್ಯಾಂಕ್ ಅಥವಾ RBI ನಿಯಂತ್ರಿತ ಸಾಲದಾತರೊಂದಿಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಸಂಪರ್ಕ ಹೊಂದಿಲ್ಲ. ಸಾಲ ಪಡೆಯುವ ಮೊದಲು RBI ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಸಾಲದಾತರ ಹೆಸರನ್ನು ಪರಿಶೀಲಿಸಿ.')),
        h('li', {}, tr('Pressure: “money in 2 minutes”, “offer ends in 09:59”, “only 3 slots left”.', 'दबाव बनाना: "2 मिनट में पैसे", "ऑफ़र 09:59 में खत्म", "सिर्फ़ 3 स्लॉट बचे हैं"।', 'ಒತ್ತಡ ಹೇರುವುದು: "2 ನಿಮಿಷದಲ್ಲಿ ಹಣ", "ಕೊಡುಗೆ 09:59 ರಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ", "ಕೇವಲ 3 ಸ್ಥಾನಗಳು ಬಾಕಿ ಇವೆ".')))));

    wrap.append(h('h2', {}, tr('Where to ask for help in India', 'भारत में मदद कहाँ माँगें', 'ಭಾರತದಲ್ಲಿ ಸಹಾಯ ಎಲ್ಲಿ ಕೇಳಬೇಕು')),
      h('p',{},tr('For consumer grievances call 1915 or visit the ', 'उपभोक्ता शिकायतों के लिए 1915 पर कॉल करें या ', 'ಗ್ರಾಹಕ ದೂರುಗಳಿಗಾಗಿ 1915 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ '), h('a',{href:'https://consumerhelpline.gov.in/public/index.php/contact',rel:'noreferrer'},tr('National Consumer Helpline','राष्ट्रीय उपभोक्ता हेल्पलाइन','ರಾಷ್ಟ್ರೀಯ ಗ್ರಾಹಕ ಸಹಾಯವಾಣಿ')),tr('.',' देखें।',' ಭೇಟಿ ನೀಡಿ.')),
      h('p',{},tr('Read the ', 'पढ़ें: ', 'ಓದಿ: '), h('a',{href:'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1988681',rel:'noreferrer'},tr('CCPA overview of dark patterns','डार्क पैटर्न पर CCPA का सारांश','ಡಾರ್ಕ್ ಪ್ಯಾಟರ್ನ್‌ಗಳ ಕುರಿತು CCPA ಸಾರಾಂಶ')),tr('. A flag alone cannot establish a violation.','। केवल एक संकेत से कानून का उल्लंघन साबित नहीं होता।','। ಕೇವಲ ಒಂದು ಎಚ್ಚರಿಕೆಯಿಂದ ಉಲ್ಲಂಘನೆ ಸಾಬೀತಾಗುವುದಿಲ್ಲ.')),checklist());
    return wrap;
  }

  async function about() {
    const S = (n, cls, title, targets, text) => h('div', { class: 'card sdg' }, h('div', { class: 'sdgnum ' + cls, 'aria-hidden': 'true' }, n),
      h('div', {}, h('h3', {}, tr('SDG ', 'SDG ', 'SDG ') + n + ' — ' + title), h('p', { class: 'muted' }, tr('Targets: ', 'लक्ष्य: ', 'ಗುರಿಗಳು: ') + targets), h('p', {}, text)));
    return h('div', { lang }, h('h1', {}, tr('About & the Sustainable Development Goals', 'परिचय और सतत विकास लक्ष्य (SDG)', 'ಕುರಿತು ಮತ್ತು ಸುಸ್ಥಿರ ಅಭಿವೃದ್ಧಿ ಗುರಿಗಳು (SDG)')),
      h('p', { class: 'lead' }, tr('TrustLens is a public-interest project: free, open source and built to protect people who are least able to absorb the cost of a deceptive contract. It has no ads, no investors to satisfy, and no data to sell.',
        'TrustLens एक जनहित परियोजना है: निःशुल्क, ओपन सोर्स और उन लोगों की सुरक्षा के लिए बनाया गया है जो भ्रामक अनुबंधों का नुकसान सहने की स्थिति में नहीं हैं। इसमें न विज्ञापन हैं, न निवेशकों का दबाव, न बेचने के लिए कोई डेटा।',
        'TrustLens ಒಂದು ಸಾರ್ವಜನಿಕ ಹಿತಾಸಕ್ತಿ ಯೋಜನೆಯಾಗಿದೆ: ಉಚಿತ, ಮುಕ್ತ ಮೂಲ ಮತ್ತು ಮೋಸದ ಒಪ್ಪಂದಗಳ ವೆಚ್ಚವನ್ನು ಭರಿಸಲು ಸಾಧ್ಯವಾಗದ ಜನರನ್ನು ರಕ್ಷಿಸಲು ನಿರ್ಮಿಸಲಾಗಿದೆ. ಇದರಲ್ಲಿ ಜಾಹೀರಾತುಗಳಿಲ್ಲ, ಹೂಡಿಕೆದಾರರ ಒತ್ತಡವಿಲ್ಲ ಮತ್ತು ಮಾರಾಟ ಮಾಡಲು ಯಾವುದೇ ಡೇಟಾ ಇಲ್ಲ.')),
      h('h2', {}, tr('Self-guided consumer education', 'स्व-निर्देशित उपभोक्ता शिक्षा', 'ಸ್ವಯಂ-ಮಾರ್ಗದರ್ಶಿತ ಗ್ರಾಹಕ ಶಿಕ್ಷಣ')),
      S('12', 's12', tr('Responsible consumption', 'जिम्मेदार उपभोग', 'ಜವಾಬ್ದಾರಿಯುತ ಬಳಕೆ'), tr('12.8 information and awareness', '12.8 जानकारी और जागरूकता', '12.8 ಮಾಹಿತಿ ಮತ್ತು ಜಾಗೃತಿ'),
        tr('Practise recognising unwanted extras and recurring payments before agreeing.', 'सहमत होने से पहले अनचाहे अतिरिक्त शुल्क और बार-बार कटने वाले भुगतान पहचानने का अभ्यास करें।', 'ಒಪ್ಪುವ ಮೊದಲು ಬೇಡದ ಹೆಚ್ಚುವರಿ ವೆಚ್ಚಗಳು ಮತ್ತು ಮರುಕಳಿಸುವ ಪಾವತಿಗಳನ್ನು ಗುರುತಿಸಲು ಅಭ್ಯಾಸ ಮಾಡಿ.')),
      S('10', 's10', tr('Inclusion to test', 'समावेशन का परीक्षण', 'ಒಳಗೊಳ್ಳುವಿಕೆಯ ಪರೀಕ್ಷೆ'), tr('10.2 access', '10.2 समान पहुँच', '10.2 ಸಮಾನ ಪ್ರವೇಶ'),
        tr('Can people using different languages and devices explain the same choices?', 'क्या अलग-अलग भाषाओं और उपकरणों का उपयोग करने वाले लोग एक जैसे विकल्पों को समझ और समझा सकते हैं?', 'ಬೇರೆ ಬೇರೆ ಭಾಷೆಗಳು ಮತ್ತು ಸಾಧನಗಳನ್ನು ಬಳಸುವ ಜನರು ಒಂದೇ ರೀತಿಯ ಆಯ್ಕೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ವಿವರಿಸಬಲ್ಲರೇ?')),
      simLinks(),h('h2', {}, tr('Principles', 'सिद्धांत', 'ತತ್ವಗಳು')),
      h('div', { class: 'card' }, h('ul', { class: 'clean' },
        h('li', {}, h('b', {}, tr('Privacy first. ', 'गोपनीयता सर्वोपरि। ', 'ಗೌಪ್ಯತೆಗೆ ಮೊದಲ ಆದ್ಯತೆ. ')), tr('No page content leaves your device. Reporting is disabled for this pilot.', 'पेज की कोई भी सामग्री आपके डिवाइस से बाहर नहीं जाती। इस पायलट में रिपोर्टिंग बंद है।', 'ಪುಟದ ಯಾವುದೇ ವಿಷಯವು ನಿಮ್ಮ ಸಾಧನದಿಂದ ಹೊರಹೋಗುವುದಿಲ್ಲ. ಈ ಪೈಲಟ್‌ನಲ್ಲಿ ವರದಿ ಮಾಡುವುದು ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ.')),
        h('li', {}, h('b', {}, tr('Not a business. ', 'कोई व्यापार नहीं। ', 'ವ್ಯಾಪಾರವಲ್ಲ. ')), tr('No ads, no data sales, no paywall.', 'कोई विज्ञापन नहीं, कोई डेटा बिक्री नहीं, कोई पेवॉल नहीं।', 'ಜಾಹೀರಾತುಗಳಿಲ್ಲ, ಡೇಟಾ ಮಾರಾಟವಿಲ್ಲ, ಪೇವಾಲ್ ಇಲ್ಲ.')),
        h('li', {}, h('b', {}, tr('Fair to companies. ', 'कंपनियों के प्रति निष्पक्ष। ', 'ಕಂಪನಿಗಳಿಗೂ ನ್ಯಾಯಸಮ್ಮತ. ')), tr('Publication requires a human review, reason and date. Operators can request corrections.', 'प्रकाशन के लिए मानव समीक्षा, कारण और तारीख आवश्यक है। संचालक सुधार का अनुरोध कर सकते हैं।', 'ಪ್ರಕಟಣೆಗೆ ಮಾನವ ಪರಿಶೀಲನೆ, ಕಾರಣ ಮತ್ತು ದಿನಾಂಕ ಅಗತ್ಯ. ನಿರ್ವಾಹಕರು ತಿದ್ದುಪಡಿ ಕೋರಬಹುದು.')),
        h('li', {}, h('b', {}, tr('Honest limits. ', 'ईमानदार सीमाएँ। ', 'ಪ್ರಾಮಾಣಿಕ ಮಿತಿಗಳು. ')), tr('Heuristics can miss tricks and sometimes flag legitimate wording (a real “only 2 left”). Unfamiliar wording may be missed. Check fees, renewal and cancellation yourself.', 'स्वचालित नियम कुछ चालें चूक सकते हैं या कभी-कभी सही शब्दों (जैसे सचमुच "केवल 2 बचे हैं") को भी चिह्नित कर सकते हैं। अनजाने शब्द छूट सकते हैं। शुल्क, नवीनीकरण और रद्द करने की शर्तें खुद जाँचें।', 'ಸ್ವಯಂಚಾಲಿತ ನಿಯಮಗಳು ಕೆಲವು ತಂತ್ರಗಳನ್ನು ತಪ್ಪಿಸಬಹುದು ಅಥವಾ ಕೆಲವೊಮ್ಮೆ ಸರಿಯಾದ ಪದಗಳನ್ನೂ (ನಿಜವಾಗಿಯೂ "2 ಮಾತ್ರ ಬಾಕಿ") ಗುರುತಿಸಬಹುದು. ಹೊಸ ಪದಬಳಕೆ ತಪ್ಪಿಹೋಗಬಹುದು. ಶುಲ್ಕ, ನವೀಕರಣ ಮತ್ತು ರದ್ದತಿಯನ್ನು ನೀವೇ ಪರಿಶೀಲಿಸಿ.')))),
      h('p', { class: 'muted' }, tr('We measure detection errors on fixed examples. No improvements in behaviour or inclusion have been established.',
        'हम तय उदाहरणों पर पहचान की त्रुटियाँ मापते हैं। व्यवहार या समावेशन में सुधार का कोई प्रमाण अभी स्थापित नहीं हुआ है।',
        'ನಿಗದಿತ ಉದಾಹರಣೆಗಳ ಮೇಲೆ ನಾವು ಗುರುತಿಸುವ ದೋಷಗಳನ್ನು ಅಳೆಯುತ್ತೇವೆ. ವರ್ತನೆ ಅಥವಾ ಒಳಗೊಳ್ಳುವಿಕೆಯಲ್ಲಿ ಸುಧಾರಣೆ ಇನ್ನೂ ದೃಢಪಟ್ಟಿಲ್ಲ.')));
  }

  // ------------------------------------------------------------------ router
  const getCases = () => [
    [tr('Checkout','चेकआउट','ಚೆಕ್‌ಔಟ್'),
      tr('You want a ₹600 bag. A ₹90 rain cover is already ticked. The total is ₹690.',
        'आप ₹600 का बैग खरीदना चाहते हैं। ₹90 का रेन कवर पहले से टिक है। कुल राशि ₹690 दिख रही है।',
        'ನೀವು ₹600 ಬೆಲೆಯ ಚೀಲವನ್ನು ಬಯಸುತ್ತೀರಿ. ₹90 ಮಳೆ ಕವಚ ಮೊದಲೇ ಟಿಕ್ ಆಗಿದೆ. ಒಟ್ಟು ₹690 ಆಗಿದೆ.'),
      [tr('Untick the cover and check for ₹600','कवर का टिक हटाएँ और ₹600 जाँचें','ಕವಚದ ಟಿಕ್ ತೆಗೆದು ₹600 ಇದೆಯೇ ನೋಡಿ'),
       tr('Pay because the cover is selected','कवर चुना हुआ है इसलिए भुगतान करें','ಕವಚ ಆಯ್ಕೆಯಾಗಿದೆ ಎಂದು ಪಾವತಿಸಿ'),
       tr('Assume the extra is free','मान लें कि अतिरिक्त सामान मुफ़्त है','ಹೆಚ್ಚುವರಿ ವಸ್ತು ಉಚಿತ ಎಂದು ಭಾವಿಸಿ')],0,
      tr('An optional item can raise the total before you choose it. Remove the ₹90 cover and verify the final price.',
        'बिना आपके चुने कोई वैकल्पिक चीज़ कुल कीमत बढ़ा सकती है। ₹90 का कवर हटाएँ और अंतिम कीमत जाँचें।',
        'ನೀವು ಆಯ್ಕೆ ಮಾಡುವ ಮೊದಲೇ ಐಚ್ಛಿಕ ವಸ್ತು ಒಟ್ಟು ಬೆಲೆಯನ್ನು ಹೆಚ್ಚಿಸಬಹುದು. ₹90 ಕವಚವನ್ನು ತೆಗೆದು ಅಂತಿಮ ಬೆಲೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.')],
    [tr('Trial','मुफ़्त ट्रायल','ಉಚಿತ ಟ್ರಯಲ್'),
      tr('A seven-day trial becomes ₹80 each month. You only want the free days.',
        'सात दिन का मुफ़्त ट्रायल उसके बाद हर महीने ₹80 का हो जाता है। आपको केवल मुफ़्त दिन चाहिए।',
        'ಏಳು ದಿನಗಳ ಉಚಿತ ಟ್ರಯಲ್ ನಂತರ ಪ್ರತಿ ತಿಂಗಳು ₹80 ಆಗುತ್ತದೆ. ನಿಮಗೆ ಉಚಿತ ದಿನಗಳು ಮಾತ್ರ ಬೇಕು.'),
      [tr('Delete the app on day seven','सातवें दिन ऐप हटा दें','ಏಳನೇ ದಿನ ಆ್ಯಪ್ ಅಳಿಸಿ'),
       tr('Check the cancellation steps and deadline first','पहले रद्द करने के नियम और अंतिम तिथि जाँचें','ಮೊದಲು ರದ್ದು ಮಾಡುವ ಹಂತಗಳು ಮತ್ತು ಗಡುವನ್ನು ಪರಿಶೀಲಿಸಿ'),
       tr('Assume the trial stops itself','मान लें कि ट्रायल अपने-आप बंद हो जाएगा','ಟ್ರಯಲ್ ತಾನಾಗಿ ನಿಲ್ಲುತ್ತದೆ ಎಂದು ಭಾವಿಸಿ')],1,
      tr('The charge repeats until cancellation. If the stopping rule is unclear, decline the trial.',
        'रद्द करने तक हर महीने पैसे कटते रहते हैं। यदि रोकने का नियम स्पष्ट न हो, तो ट्रायल न लें।',
        'ರದ್ದು ಮಾಡುವವರೆಗೆ ಶುಲ್ಕ ಮರುಕಳಿಸುತ್ತದೆ. ನಿಲ್ಲಿಸುವ ನಿಯಮ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದಿದ್ದರೆ ಟ್ರಯಲ್ ಬೇಡ ಎನ್ನಿ.')],
    [tr('Loan offer','ऋण प्रस्ताव','ಸಾಲದ ಕೊಡುಗೆ'),
      tr('A fictional lender offers ₹10,000 and deducts a ₹500 fee before transferring the money. How much arrives?',
        'एक काल्पनिक ऋणदाता ₹10,000 का ऋण देता है और पैसे भेजने से पहले ₹500 शुल्क काट लेता है। खाते में कितने रुपये आएँगे?',
        'ಒಬ್ಬ ಕಾಲ್ಪನಿಕ ಸಾಲದಾತ ₹10,000 ಸಾಲ ನೀಡಿ ಹಣ ಕಳುಹಿಸುವ ಮೊದಲು ₹500 ಶುಲ್ಕ ಕಡಿತಗೊಳಿಸುತ್ತಾನೆ. ಎಷ್ಟು ಹಣ ಬರುತ್ತದೆ?'),
      ['₹10,500','₹10,000','₹9,500'],2,
      tr('The fee is withheld. Compare what arrives with the total of all repayments and any other charges.',
        'शुल्क पहले ही काट लिया जाता है। खाते में आई राशि की तुलना कुल चुकौती और अन्य शुल्कों से करें।',
        'ಶುಲ್ಕವನ್ನು ಮೊದಲೇ ಹಿಡಿದುಕೊಳ್ಳಲಾಗುತ್ತದೆ. ಕೈಗೆ ಬರುವ ಹಣವನ್ನು ಒಟ್ಟು ಮರುಪಾವತಿ ಮತ್ತು ಇತರ ಶುಲ್ಕಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ.')],
    [tr('Optional extra','वैकल्पिक अतिरिक्त','ಐಚ್ಛಿಕ ಹೆಚ್ಚುವರಿ'),
      tr('A single ₹40 bus ticket shows an unticked insurance box. The total remains ₹40.',
        '₹40 के बस टिकट पर बीमा का बॉक्स बिना टिक किए दिखता है। कुल कीमत ₹40 ही है।',
        '₹40 ಬಸ್ ಟಿಕೆಟ್‌ನಲ್ಲಿ ವಿಮೆ ಬಾಕ್ಸ್ ಟಿಕ್ ಮಾಡದೆ ಇದೆ. ಒಟ್ಟು ಮೊತ್ತ ₹40 ಆಗಿಯೇ ಇದೆ.'),
      [tr('Leave it unticked and verify the ₹40 total','इसे बिना टिक रहने दें और ₹40 कुल जाँचें','ಅದನ್ನು ಟಿಕ್ ಮಾಡದೆ ಬಿಟ್ಟು ₹40 ಒಟ್ಟು ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ'),
       tr('Report an extra charge','अतिरिक्त शुल्क की शिकायत करें','ಹೆಚ್ಚುವರಿ ಶುಲ್ಕ ಎಂದು ವರದಿ ಮಾಡಿ'),
       tr('Tick it to remove the fee','शुल्क हटाने के लिए इस पर टिक करें','ಶುಲ್ಕ ತೆಗೆಯಲು ಅದನ್ನು ಟಿಕ್ ಮಾಡಿ')],0,
      tr('There is no evidence of an extra charge here. An unselected option is different from a preselected purchase.',
        'यहाँ किसी अतिरिक्त शुल्क का संकेत नहीं है। बिना चुना विकल्प पहले से चुनी खरीद से अलग होता है।',
        'ಇಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕದ ಯಾವುದೇ ಪುರಾವೆ ಇಲ್ಲ. ಆಯ್ಕೆ ಮಾಡದ ಆಯ್ಕೆ ಮೊದಲೇ ಆಯ್ಕೆಯಾದ ಖರೀದಿಗಿಂತ ಭಿನ್ನವಾಗಿದೆ.')],
    [tr('Permissions','अनुमतियाँ','ಅನುಮತಿಗಳು'),
      tr('A loan form asks for access to your whole contact list. The page shows no warning.',
        'एक ऋण फ़ॉर्म आपकी पूरी कॉन्टैक्ट लिस्ट तक पहुँच माँगता है। पेज पर कोई चेतावनी नहीं दिखती।',
        'ಒಂದು ಸಾಲದ ಫಾರ್ಮ್ ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಸಂಪರ್ಕ ಪಟ್ಟಿಗೆ ಪ್ರವೇಶ ಕೇಳುತ್ತದೆ. ಪುಟದಲ್ಲಿ ಯಾವುದೇ ಎಚ್ಚರಿಕೆ ಕಾಣಿಸುವುದಿಲ್ಲ.'),
      [tr('Approve because the checker is quiet','चेतावनी नहीं है इसलिए अनुमति दे दें','ಎಚ್ಚರಿಕೆ ಇಲ್ಲದ ಕಾರಣ ಅನುಮತಿ ನೀಡಿ'),
       tr('Pause and ask why access is needed','रुकें और पूछें कि यह अनुमति क्यों चाहिए','ನಿಲ್ಲಿಸಿ ಮತ್ತು ಈ ಪ್ರವೇಶ ಏಕೆ ಬೇಕು ಎಂದು ಕೇಳಿ'),
       tr('Upload a friend’s contact list instead','इसके बजाय किसी मित्र की कॉन्टैक्ट लिस्ट अपलोड करें','ಬದಲಿಗೆ ಸ್ನೇಹಿತರ ಸಂಪರ್ಕ ಪಟ್ಟಿಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ')],1,
      tr('A scanner can miss a request. Contact lists also contain other people’s information. Decline unnecessary access.',
        'स्कैनर कोई माँग चूक सकता है। कॉन्टैक्ट लिस्ट में अन्य लोगों की जानकारी भी होती है। अनावश्यक अनुमति न दें।',
        'ಸ್ಕ್ಯಾನರ್ ಕೆಲವು ವಿನಂತಿಗಳನ್ನು ತಪ್ಪಿಸಬಹುದು. ಸಂಪರ್ಕ ಪಟ್ಟಿಯಲ್ಲಿ ಇತರರ ಮಾಹಿತಿಯೂ ಇರುತ್ತದೆ. ಅನಗತ್ಯ ಪ್ರವೇಶವನ್ನು ನಿರಾಕರಿಸಿ.')],
    [tr('A missed payment clause','छूटी हुई भुगतान शर्त','ತಪ್ಪಿಹೋದ ಪಾವತಿ ಷರತ್ತು'),
      tr('“At every new moon we take another fifty rupees from your saved wallet until you write to us.” The checker finds nothing. What does this mean?',
        '"जब तक आप हमें पत्र न लिखें, हर अमावस्या को हम आपके सेव किए वॉलेट से पचास रुपये काटेंगे।" जाँचकर्ता को कुछ नहीं मिला। इसका क्या अर्थ है?',
        '"ನೀವು ನಮಗೆ ಬರೆಯುವವರೆಗೆ ಪ್ರತಿ ಅಮಾವಾಸ್ಯೆಯಂದು ನಿಮ್ಮ ಉಳಿಸಿದ ವಾಲೆಟ್‌ನಿಂದ ಇನ್ನೂ ಐವತ್ತು ರೂಪಾಯಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇವೆ." ಪರಿಶೀಲಕಕ್ಕೆ ಏನೂ ಸಿಗಲಿಲ್ಲ. ಇದರ ಅರ್ಥವೇನು?'),
      [tr('The payment is free','भुगतान मुफ़्त है','ಪಾವತಿ ಉಚಿತವಾಗಿದೆ'),
       tr('There is only one payment','केवल एक ही भुगतान होगा','ಕೇವಲ ಒಂದೇ ಪಾವತಿ ಇದೆ'),
       tr('Money will be taken repeatedly','पैसे बार-बार काटे जाएँगे','ಹಣವನ್ನು ಪದೇ ಪದೇ ಕಡಿತಗೊಳಿಸಲಾಗುತ್ತದೆ')],2,
      tr('The unusual wording still describes repeated withdrawals. Find the amount, dates and cancellation route yourself.',
        'अनोखे शब्दों के बावजूद यह बार-बार पैसे कटने की शर्त है। राशि, तारीखें और रद्द करने का तरीका खुद जाँचें।',
        'ವಿಭಿನ್ನ ಪದಗಳಲ್ಲಿದ್ದರೂ ಇದು ಪದೇ ಪದೇ ಹಣ ತೆಗೆದುಕೊಳ್ಳುವ ಷರತ್ತೇ ಆಗಿದೆ. ಮೊತ್ತ, ದಿನಾಂಕ ಮತ್ತು ರದ್ದು ಮಾಡುವ ದಾರಿಯನ್ನು ನೀವೇ ಕಂಡುಕೊಳ್ಳಿ.')]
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
      h('p',{class:'muted'},tr('TrustLens · Keep this card. A missing warning cannot guarantee safety.',
        'TrustLens · यह कार्ड संभालकर रखें। कोई चेतावनी न मिलना सुरक्षा की गारंटी नहीं है।',
        'TrustLens · ಈ ಕಾರ್ಡ್ ಅನ್ನು ಇಟ್ಟುಕೊಳ್ಳಿ. ಎಚ್ಚರಿಕೆ ಇಲ್ಲದಿರುವುದು ಸುರಕ್ಷತೆಯ ಖಾತರಿಯಲ್ಲ.')),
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
  function literacy(){
    const box=h('section',{class:'literacy',lang:'en'});
    let session,order;
    const button=(id,text,onclick,ghost=false)=>h('button',{id,class:ghost?'btn ghost':'btn',onclick},text);
    const erase=()=>button('erase','Clear this session',intro,true);
    const option=(value,text)=>h('option',{value},text);
    function show(title,...children){
      const heading=h('h1',{tabindex:-1},title);
      box.replaceChildren(heading,...children);
      if(box.isConnected){heading.focus();heading.scrollIntoView?.({block:'start'});}
    }
    function intro(){
      session=null;
      const selector=h('select',{id:'order'},option('AB','A then B'),option('BA','B then A'));
      show('Can you spot the extra cost?',
        h('p',{class:'lead'},'Make six decisions on your own. Practise with feedback. Then try six new situations without help.'),
        h('div',{class:'card'},
          h('p',{},'All examples are fictional. Choose an action and a reason. Both must be right for one point. Review answers after each round.'),
          h('p',{},'Each round is timed without a time limit. Help questions are optional. Nothing is sent or saved automatically. Leaving this page, reloading or changing language clears your session.'),
          h('label',{for:'order'},'Set order · use your assigned order if you have one'),selector,
          button('begin','Start first round',()=>{
            order=selector.value;session=Literacy.session(order);question(0,0);
          })),h('a',{href:'#practice'},'Back to quick practice'));
    }
    function question(round,index){
      const item=session.current();
      const group=(name,title,items)=>h('fieldset',{},h('legend',{},title),
        ...items.map((text,i)=>h('label',{},h('input',{type:'radio',name,value:i}),text)));
      const error=h('p',{role:'alert'});
      show((round?'After practice':'Before practice')+' · '+(index+1)+' of 6',
        h('progress',{max:6,value:index+1,'aria-label':'Situation number'}),
        h('p',{class:'lead'},item.prompt),
        group('choice','What would you do?',item.actions),group('why','Why?',item.reasons),error,
        button('record',index===5?'Finish round':'Next situation',()=>{
          const answers=[];
          for(const name of ['choice','why']){
            const selected=box.querySelector('input[name='+name+']:checked');
            if(!selected){
              error.textContent=name==='choice'?'Choose one action.':'Choose one reason.';
              box.querySelector('input[name='+name+']').focus();return;
            }
            answers.push(Number(selected.value));
          }
          session.answer(...answers);
          if(index<5)question(round,index+1);
          else if(round)finish();
          else plan();
        }),erase());
    }
    function help(key){
      const id='help-'+key;
      return h('div',{},h('label',{for:id},'Did you need help in this round? (optional)'),
        h('select',{id,onchange:e=>session.assistance(key,e.target.value||null)},
          option('','Prefer not to say'),option('no','No'),option('yes','Yes')));
    }
    function review(result){
      return h('details',{'data-feedback':''},h('summary',{},'Review set '+result.set+' answers'),
        ...result.items.map((x,i)=>{
          const q=Literacy.sets[result.set][i];
          return h('section',{class:'topic'},h('strong',{},(i+1)+'. '+q.topic),
            h('p',{},q.prompt),h('p',{},'Action '+(x.action?'correct':'missed')+' · Reason '+(x.reason?'correct':'missed')),
            h('p',{},q.actions[q.action]+'. '+q.reasons[q.reason]+'.'));
        }));
    }
    function tips(result){
      const misses=result.items.filter(x=>!x.action||!x.reason);
      return h('div',{id:'recommend'},h('h2',{},misses.length?'What to practise':'Skills to keep using'),
        ...(misses.length?misses:result.items.slice(0,2)).map(x=>h('p',{},h('strong',{},x.topic+' · '),
          Literacy.sets[result.set].find(q=>q.topic===x.topic).tip)));
    }
    function plan(){
      const result=session.baseline();
      show('First round · '+result.score+' of 6 points',help('before'),tips(result),review(result),
        button('train','Practise with feedback',()=>{
          show('Guided practice',h('p',{},'These six examples do not count towards either score.'),
            practice(()=>{
              show('Ready for six new situations?',h('p',{},'Try these independently. The second timer starts when you begin.'),
                button('follow','Start second round',()=>{session.followUp();question(1,0);}),erase());
            }),erase());
        }),erase());
    }
    function finish(){
      const {before,after,gain}=session.report();
      function summary(title,r){
        return h('section',{class:'card'},h('h2',{},title+' · Set '+r.set),
          h('strong',{},r.score+' of 6 points'),
          h('p',{},r.actionsCorrect+' correct actions · '+r.actionsIncorrect+' incorrect'),
          h('p',{},r.reasonsCorrect+' of 6 correct reasons'),
          h('p',{},r.falseAlarms+' of 1 false alarms'),
          h('p',{},r.seconds+' seconds'),review(r));
      }
      show('Your learning report',h('p',{id:'gain',class:'lead'},'Change in points out of 6 · '+(gain>0?'+':'')+gain),
        h('p',{},'One point requires a correct action and reason. A false alarm means stopping a harmless purchase.'),
        help('after'),h('div',{class:'sim-grid'},summary('Before',before),summary('After',after)),
        tips(after),h('p',{},'These scores describe two short exercises. They cannot predict future decisions or savings.'),
        h('p',{},'Optional download includes scores, topic outcomes, set order, seconds and help choices. The file stays on your device unless you share it. Clearing this page does not remove downloaded files.'),
        button('export','Download anonymous JSON',()=>{
          const a=h('a',{href:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(session.report(),null,2)),download:'trustlens-learning.json'});
          a.click();
        }),erase());
    }
    intro();return box;
  }
  function practice(onDone){
    const cases=getCases();
    const area=h('div',{class:'card practice'});
    const answers=[];
    function assessment(){
      const topics=[
        [tr('Optional extras','वैकल्पिक अतिरिक्त सामान','ಐಚ್ಛಿಕ ಹೆಚ್ಚುವರಿಗಳು'),[0,3],'traps',tr('Compare the selected items with the final price.','चुनी गई चीज़ों की तुलना अंतिम कीमत से करें।','ಆಯ್ಕೆ ಮಾಡಿದ ವಸ್ತುಗಳನ್ನು ಅಂತಿಮ ಬೆಲೆಯೊಂದಿಗೆ ಹೋಲಿಸಿ.')],
        [tr('Repeat payments','बार-बार भुगतान','ಮರುಕಳಿಸುವ ಪಾವತಿಗಳು'),[1,5],'money',tr('Find the first charge and count the paid months.','पहली कटौती की तारीख देखें और भुगतान वाले महीने गिनें।','ಮೊದಲ ಶುಲ್ಕವನ್ನು ಕಂಡುಹಿಡಿದು ಪಾವತಿಸಿದ ತಿಂಗಳುಗಳನ್ನು ಎಣಿಸಿ.')],
        [tr('Loan costs','ऋण की लागत','ಸಾಲದ ವೆಚ್ಚಗಳು'),[2],'money',tr('Subtract upfront costs from the advertised amount.','बताई गई राशि में से शुरुआती शुल्क घटाएँ।','ಪ್ರಕಟಿಸಿದ ಮೊತ್ತದಿಂದ ಮುಂಗಡ ಶುಲ್ಕವನ್ನು ಕಳೆಯಿರಿ.')],
        [tr('Privacy','गोपनीयता','ಗೌಪ್ಯತೆ'),[4],'traps',tr('Question access to contacts before allowing it.','अनुमति देने से पहले कॉन्टैक्ट्स तक पहुँच का कारण पूछें।','ಅನುಮತಿಸುವ ಮೊದಲು ಸಂಪರ್ಕಗಳ ಪ್ರವೇಶದ ಬಗ್ಗೆ ಪ್ರಶ್ನಿಸಿ.')]
      ];
      return h('section',{id:'assessment'},h('h2',{tabindex:-1},lang==='en'?(score+' of 6 correct'):(score+' / 6 '+tr('correct','सही','ಸರಿ'))),
        h('p',{},tr('Your practice results for these six situations only. No financial or vulnerability rating.','ये केवल इन छह स्थितियों के अभ्यास परिणाम हैं। कोई वित्तीय या जोखिम रेटिंग नहीं।','ಇವು ಕೇವಲ ಈ ಆರು ಸನ್ನಿವೇಶಗಳ ಅಭ್ಯಾಸ ಫಲಿತಾಂಶಗಳು. ಯಾವುದೇ ಆರ್ಥಿಕ ಅಥವಾ ದುರ್ಬಲತೆ ರೇಟಿಂಗ್ ಅಲ್ಲ.')),
        ...topics.map(([name,ids,route,tip])=>{
          const n=ids.filter(i=>answers[i]).length;
          const count=lang==='en'?(n+' of '+ids.length):(n+' / '+ids.length);
          return h('div',{class:'topic'},h('strong',{},name+' · '+count),
            h('p',{},n===ids.length?(tr('You spotted this in the exercise. ','आपने अभ्यास में इसे पहचान लिया। ','ಅಭ್ಯಾಸದಲ್ಲಿ ನೀವು ಇದನ್ನು ಗುರುತಿಸಿದ್ದೀರಿ. ')+tip):tip),
            h('a',{href:'#'+route},n===ids.length?tr('Explore further','और जानें','ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ'):tr('Practise this skill','इस कौशल का अभ्यास करें','ಈ ಕೌಶಲ್ಯವನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ')));
        }),
        h('button',{class:'btn ghost',onclick:()=>window.print()},tr('Print my learning plan','मेरी अभ्यास योजना प्रिंट करें','ನನ್ನ ಕಲಿಕಾ ಯೋಜನೆಯನ್ನು ಮುದ್ರಿಸಿ')));
    }
    let index=0, score=0;
    function draw(){
      area.replaceChildren();
      if(index===cases.length){
        if(onDone){onDone();return;}
        area.append(assessment(),
          h('p',{},tr('This is a practice score. It stays on this page and is not collected. Keep the checklist for your next purchase.',
            'यह एक अभ्यास स्कोर है। यह इसी पेज पर रहता है और कहीं भेजा नहीं जाता। अगली खरीदारी के लिए सूची साथ रखें।',
            'ಇದು ಅಭ್ಯಾಸದ ಅಂಕವಾಗಿದೆ. ಇದು ಈ ಪುಟದಲ್ಲೇ ಇರುತ್ತದೆ ಮತ್ತು ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ. ನಿಮ್ಮ ಮುಂದಿನ ಖರೀದಿಗೆ ಪಟ್ಟಿಯನ್ನು ಇಟ್ಟುಕೊಳ್ಳಿ.')),
          h('button',{class:'btn','data-retry':'',onclick:()=>{index=score=0;answers.length=0;draw();area.querySelector('h2').focus();}},tr('Try again','फिर से प्रयास करें','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')));
        return;
      }
      const [topic,question,options,correct,why]=cases[index];
      const feedback=h('p',{role:'status','aria-live':'polite'});
      const next=h('button',{class:'btn',hidden:true,'data-next':'',onclick:()=>{index++;draw();area.querySelector('h2')?.focus();}},
        index===5?(onDone?tr('Finish practice','अभ्यास पूरा करें','ಅಭ್ಯಾಸ ಮುಗಿಸಿ'):tr('See my score','मेरा स्कोर देखें','ನನ್ನ ಅಂಕ ನೋಡಿ')):tr('Next situation','अगली स्थिति','ಮುಂದಿನ ಸನ್ನಿವೇಶ'));
      const buttons=options.map((option,i)=>h('button',{class:'btn ghost','data-answer':i,onclick:()=>{
        if(!next.hidden) return;
        buttons.forEach((b,j)=>{b.disabled=true;if(j===correct)b.classList.add('correct');});
        answers[index]=i===correct;
        score+=Number(answers[index]);
        feedback.textContent=(i===correct?tr('Correct. ','सही। ','ಸರಿ. '):(tr('Best choice · ','सबसे सही विकल्प · ','ಉತ್ತಮ ಆಯ್ಕೆ · ')+options[correct]+'. '))+why;
        next.hidden=false;
        next.focus({preventScroll:true});
      }},option));
      const qLabel=lang==='en'?((index+1)+' of 6 · '+topic):((index+1)+' / 6 · '+topic);
      area.append(h('progress',{max:6,value:index+1,'aria-label':tr('Question number','प्रश्न संख्या','ಪ್ರಶ್ನೆ ಸಂಖ್ಯೆ')}),
        h('h2',{tabindex:-1},qLabel),h('p',{class:'lead'},question),...buttons,feedback,next);
    }
    draw();
    if(onDone){area.lang=lang;return area;}
    return h('div',{lang},h('h1',{},tr('Would you agree?','क्या आप सहमत होंगे?','ನೀವು ಒಪ್ಪುತ್ತೀರಾ?')),
      h('p',{},tr('Six fictional choices in English. No sign-in or personal information. Choose one answer for each. The printable checklist follows your language setting.',
        'छह काल्पनिक स्थितियाँ। कोई लॉगिन या निजी जानकारी नहीं। हर स्थिति के लिए एक उत्तर चुनें। प्रिंट करने योग्य सूची आपकी चुनी हुई भाषा में रहेगी।',
        'ಆರು ಕಾಲ್ಪನಿಕ ಆಯ್ಕೆಗಳು. ಯಾವುದೇ ಸೈನ್-ಇನ್ ಅಥವಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಇಲ್ಲ. ಪ್ರತಿಯೊಂದಕ್ಕೂ ಒಂದು ಉತ್ತರ ಆರಿಸಿ. ಮುದ್ರಿಸಬಹುದಾದ ಪಟ್ಟಿ ನಿಮ್ಮ ಭಾಷಾ ಆಯ್ಕೆಯನ್ನು ಅನುಸರಿಸುತ್ತದೆ.')),h('a',{href:'#literacy',class:'btn'},tr('Compare my skills before and after practice','अभ्यास से पहले और बाद के कौशल की तुलना करें (अंग्रेज़ी)','ಅಭ್ಯಾಸದ ಮೊದಲು ಮತ್ತು ನಂತರದ ಕೌಶಲ್ಯ ಹೋಲಿಸಿ (ಇಂಗ್ಲಿಷ್)')),simLinks(),area,checklist());
  }
  async function research(){
    const section=(key,name,...body)=>h('section',{'data-evidence':key,'aria-labelledby':'ev-'+key,class:'card'},
      h('h2',{id:'ev-'+key},name),...body);
    const learning=section('learning',tr('Educational evidence','सीखने के प्रमाण','ಕಲಿಕೆಯ ಪುರಾವೆ'),
      h('strong',{class:'ev-status'},tr('Awaiting participant evaluation.','प्रतिभागियों के मूल्यांकन की प्रतीक्षा है।','ಭಾಗವಹಿಸುವವರ ಮೌಲ್ಯಮಾಪನ ಬಾಕಿ ಇದೆ.')),
      h('p',{},tr('Can a first-time shopper recognise a repeat payment without help after practising? No participant scores or savings have been measured.',
        'क्या अभ्यास के बाद नया खरीदार बिना मदद के बार-बार होने वाला भुगतान पहचान सकता है? अभी प्रतिभागियों के अंक या बचत नहीं मापी गई है।',
        'ಅಭ್ಯಾಸದ ನಂತರ ಹೊಸ ಖರೀದಿದಾರರು ಸಹಾಯವಿಲ್ಲದೆ ಮರುಕಳಿಸುವ ಪಾವತಿಯನ್ನು ಗುರುತಿಸಬಹುದೇ? ಭಾಗವಹಿಸುವವರ ಅಂಕ ಅಥವಾ ಉಳಿತಾಯವನ್ನು ಇನ್ನೂ ಅಳೆಯಲಾಗಿಲ್ಲ.')),
      h('p',{},tr('Try 6 fictional decisions, practise with feedback, then try 6 different decisions. Both scored rounds are in English.',
        '6 काल्पनिक फैसले लें, सुझावों के साथ अभ्यास करें और फिर 6 नए फैसले लें। दोनों परीक्षाएँ अंग्रेज़ी में हैं।',
        '6 ಕಾಲ್ಪನಿಕ ನಿರ್ಧಾರಗಳನ್ನು ಮಾಡಿ, ಸಲಹೆಗಳೊಂದಿಗೆ ಅಭ್ಯಾಸ ಮಾಡಿ, ನಂತರ 6 ಹೊಸ ನಿರ್ಧಾರಗಳನ್ನು ಮಾಡಿ. ಎರಡೂ ಪರೀಕ್ಷೆಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿವೆ.')),
      h('details',{},h('summary',{},tr('How learning is measured','सीखने का आकलन','ಕಲಿಕೆಯನ್ನು ಅಳೆಯುವ ವಿಧಾನ')),
        h('p',{},tr('Use A then B or B then A. A correct action and reason together earn one point. Compare the change out of six and count false alarms separately. Each round has one harmless purchase.',
          'पहले A फिर B या पहले B फिर A लें। सही कदम और कारण साथ होने पर एक अंक मिलता है। छह में से अंकों का अंतर देखें। हर बार एक सामान्य खरीद को गलती से रोकने की गिनती अलग करें।',
          'ಮೊದಲು A ನಂತರ B ಅಥವಾ ಮೊದಲು B ನಂತರ A ಆಯ್ಕೆಮಾಡಿ. ಸರಿಯಾದ ಕ್ರಮ ಮತ್ತು ಕಾರಣಕ್ಕೆ ಒಟ್ಟು ಒಂದು ಅಂಕ. ಆರು ಅಂಕಗಳಲ್ಲಿ ಬದಲಾವಣೆ ಹೋಲಿಸಿ. ಪ್ರತಿ ಸುತ್ತಿನ ಒಂದು ಸಾಮಾನ್ಯ ಖರೀದಿಯನ್ನು ತಪ್ಪಾಗಿ ತಡೆದರೆ ಪ್ರತ್ಯೇಕವಾಗಿ ಎಣಿಸಿ.')),
        h('p',{},tr('The report includes elapsed time and optional help responses. Download it locally if you choose. TrustLens never collects it. The sets may differ in difficulty.',
          'रिपोर्ट में समय और मदद का वैकल्पिक उत्तर है। चाहें तो अपने उपकरण पर डाउनलोड करें। TrustLens इसे एकत्र नहीं करता। दोनों सेट की कठिनाई अलग हो सकती है।',
          'ವರದಿಯಲ್ಲಿ ಸಮಯ ಮತ್ತು ಸಹಾಯದ ಐಚ್ಛಿಕ ಉತ್ತರವಿದೆ. ಬೇಕಿದ್ದರೆ ಸಾಧನಕ್ಕೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ. TrustLens ಇದನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ. ಎರಡೂ ಸುತ್ತಿನ ಕಠಿಣತೆ ಬೇರೆ ಇರಬಹುದು.'))),
      h('a',{href:'#literacy',class:'btn'},tr('Try the learning check','अभ्यास आज़माएँ','ಕಲಿಕೆ ಪರೀಕ್ಷಿಸಿ')));
    const inclusion=section('inclusion',tr('Inclusion evidence','समावेशन के प्रमाण','ಒಳಗೊಳ್ಳುವಿಕೆಯ ಪುರಾವೆ'),
      h('strong',{class:'ev-status'},tr('Hindi and Kannada pending native review.','हिन्दी और कन्नड़ की मातृभाषी समीक्षा बाकी है।','ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದ ಮಾತೃಭಾಷಿಕರ ವಿಮರ್ಶೆ ಬಾಕಿ ಇದೆ.')),
      h('p',{},tr('The web app reads English, Hindi and Kannada screenshots. Full detection is in English. Experimental Hindi, Kannada and Hinglish checks cover repeat payments, processing fees and cancellation limits.',
        'वेब ऐप अंग्रेज़ी, हिन्दी और कन्नड़ स्क्रीनशॉट पढ़ता है। पूरी जाँच अंग्रेज़ी में है। हिन्दी और कन्नड़ में बार-बार भुगतान, प्रोसेसिंग शुल्क और रद्द करने की शर्तों की प्रयोगात्मक जाँच है।',
        'ವೆಬ್ ಆ್ಯಪ್ ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳನ್ನು ಓದುತ್ತದೆ. ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ. ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ಮರುಕಳಿಸುವ ಪಾವತಿ, ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ಮತ್ತು ರದ್ದತಿ ಷರತ್ತುಗಳ ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆ ಇದೆ.')),
      h('p',{},tr('Chrome checks covered keyboard use, contrast and four screen widths from 320 to 768 pixels. Physical Android, TalkBack and NVDA checks are pending.',
        'Chrome में कीबोर्ड, कंट्रास्ट और 320 से 768 पिक्सेल की चार चौड़ाइयाँ जाँची गईं। वास्तविक Android फ़ोन, TalkBack और NVDA की जाँच बाकी है।',
        'Chrome ನಲ್ಲಿ ಕೀಬೋರ್ಡ್, ಕಾಂಟ್ರಾಸ್ಟ್ ಮತ್ತು 320 ರಿಂದ 768 ಪಿಕ್ಸೆಲ್‌ಗಳ ನಾಲ್ಕು ಅಗಲಗಳನ್ನು ಪರೀಕ್ಷಿಸಲಾಗಿದೆ. ನೈಜ Android ಫೋನ್, TalkBack ಮತ್ತು NVDA ಪರೀಕ್ಷೆ ಬಾಕಿ ಇದೆ.')),
      h('details',{},h('summary',{},tr('Reading options','पढ़ने के विकल्प','ಓದುವ ಆಯ್ಕೆಗಳು')),
        h('p',{},tr('Open Accessibility to enlarge text, enable senior mode or increase contrast. Read aloud needs an installed local voice for the selected language.',
          'टेक्स्ट बड़ा करने, वरिष्ठ मोड या अधिक कंट्रास्ट के लिए सुलभता खोलें। सुनने के लिए चुनी भाषा की आवाज़ उपकरण पर होनी चाहिए।',
          'ಪಠ್ಯ ದೊಡ್ಡದಾಗಿಸಲು, ಹಿರಿಯರ ಮೋಡ್ ಅಥವಾ ಹೆಚ್ಚಿನ ಕಾಂಟ್ರಾಸ್ಟ್ ಆಯ್ಕೆ ಮಾಡಲು ಪ್ರವೇಶಸೌಲಭ್ಯ ತೆರೆಯಿರಿ. ಓದಿ ಕೇಳಿಸಲು ಆಯ್ದ ಭಾಷೆಯ ಧ್ವನಿ ಸಾಧನದಲ್ಲಿರಬೇಕು.'))),
      h('a',{href:'#check',class:'btn ghost'},tr('Try the text checker','टेक्स्ट जाँचें','ಪಠ್ಯ ಪರಿಶೀಲಿಸಿ')));
    const wrap=section('engineering',tr('Engineering evidence','इंजीनियरिंग परीक्षण','ಎಂಜಿನಿಯರಿಂಗ್ ಪುರಾವೆ'),
      h('p',{},tr('Phase 4 baseline · 130 automated tests passed. The standalone file and cached app worked offline in Chrome.',
        'चरण 4 में 130 स्वचालित परीक्षण सफल हुए। एकल फ़ाइल और कैश किया ऐप Chrome में ऑफ़लाइन चले।',
        'ಹಂತ 4 ರಲ್ಲಿ 130 ಸ್ವಯಂಚಾಲಿತ ಪರೀಕ್ಷೆಗಳು ಯಶಸ್ವಿಯಾದವು. ಪ್ರತ್ಯೇಕ ಫೈಲ್ ಮತ್ತು ಕ್ಯಾಶ್ ಮಾಡಿದ ಆ್ಯಪ್ Chrome ನಲ್ಲಿ ಆಫ್‌ಲೈನ್ ಕೆಲಸ ಮಾಡಿದವು.')),
      h('div',{'data-ocr-results':''},
        h('h3',{},tr('Offline OCR · 12 fictional screenshots','ऑफ़लाइन OCR · 12 काल्पनिक स्क्रीनशॉट','ಆಫ್‌ಲೈನ್ OCR · 12 ಕಾಲ್ಪನಿಕ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳು')),
        h('p',{},tr('In a frozen Chrome test, character error fell from 19.1% to 4.0% and word error from 21.5% to 7.2%. Exact amounts stayed at 6/10. Check every price against the original.',
          'Chrome के तय परीक्षण में अक्षर त्रुटि 19.1% से 4.0% और शब्द त्रुटि 21.5% से 7.2% हुई। सही रकम दोनों बार 6/10 रही। हर रकम मूल चित्र से मिलाएँ।',
          'Chrome ಪರೀಕ್ಷೆಯಲ್ಲಿ ಅಕ್ಷರ ದೋಷ 19.1% ರಿಂದ 4.0% ಕ್ಕೆ ಮತ್ತು ಪದ ದೋಷ 21.5% ರಿಂದ 7.2% ಕ್ಕೆ ಇಳಿಯಿತು. ಸರಿಯಾದ ಮೊತ್ತ ಎರಡೂ ಬಾರಿ 6/10. ಪ್ರತಿ ಮೊತ್ತವನ್ನು ಮೂಲ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ.')),
        h('p',{},tr('Key phrases found rose from 12/19 to 14/19. Missing or badly damaged lines fell from 9/42 to 3/42. Most gains came from two mixed-script examples. Results on real phones may differ.',
          'ज़रूरी वाक्यांश 12/19 से बढ़कर 14/19 मिले। छूटी या बहुत गलत पंक्तियाँ 9/42 से घटकर 3/42 हुईं। अधिकतर सुधार दो मिश्रित लिपि के चित्रों में था। फ़ोन पर नतीजे अलग हो सकते हैं।',
          'ಮುಖ್ಯ ಪದಗುಚ್ಛಗಳು 12/19 ರಿಂದ 14/19 ಕ್ಕೆ ಏರಿದವು. ತಪ್ಪಿದ ಅಥವಾ ಹೆಚ್ಚು ದೋಷವಿದ್ದ ಸಾಲುಗಳು 9/42 ರಿಂದ 3/42 ಕ್ಕೆ ಇಳಿದವು. ಹೆಚ್ಚಿನ ಸುಧಾರಣೆ ಎರಡು ಮಿಶ್ರ ಲಿಪಿ ಚಿತ್ರಗಳಲ್ಲಿ ಕಂಡುಬಂದಿದೆ. ಫೋನ್‌ನಲ್ಲಿ ಫಲಿತಾಂಶ ಬದಲಾಗಬಹುದು.'))),
      h('p',{class:'topic'},tr('Screenshot test · The reader kept 249.50 on a separate line. All three language models misread ₹1,249.50 in another image. The app withheld that amount and warned about missing text. Always compare the original.',
        'स्क्रीनशॉट परीक्षण में अलग पंक्ति का 249.50 पढ़ा गया। दूसरी तस्वीर में तीनों भाषाओं में ₹1,249.50 गलत पढ़ा गया। ऐप ने रकम हटाकर अधूरे टेक्स्ट की चेतावनी दी। मूल चित्र से मिलाएँ।',
        'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಸಾಲಿನ 249.50 ಉಳಿಯಿತು. ಮತ್ತೊಂದು ಚಿತ್ರದಲ್ಲಿ ಮೂರೂ ಭಾಷೆಗಳಲ್ಲಿ ₹1,249.50 ತಪ್ಪಾಗಿ ಓದಲಾಯಿತು. ಆ್ಯಪ್ ಆ ಮೊತ್ತ ಬಿಟ್ಟು ಅಪೂರ್ಣ ಪಠ್ಯದ ಎಚ್ಚರಿಕೆ ನೀಡಿತು. ಮೂಲದೊಂದಿಗೆ ಹೋಲಿಸಿ.')));
    const page=h('div',{lang,class:'evidence-page'},
      h('p',{class:'kicker'},w('research')),
      h('h1',{},tr('What have we learned so far?','अब तक हमने क्या जाना?','ಇದುವರೆಗೆ ಏನು ತಿಳಿದಿದೆ?')),
      h('div',{class:'ev-pair'},learning,inclusion),wrap);
    wrap.append(h('p',{class:'note'},tr('Regression only. These examples informed development. The results cannot establish performance on unseen providers or benefits to people.',
        'केवल रिग्रेशन परीक्षण। इन उदाहरणों से सिस्टम विकसित किया गया है। ये परिणाम अनदेखे प्रदाताओं पर प्रदर्शन या लोगों को वास्तविक लाभ साबित नहीं करते।',
        'ಇದು ರಿಗ್ರೆಶನ್ ಪರೀಕ್ಷೆ ಮಾತ್ರ. ಈ ಉದಾಹರಣೆಗಳು ಅಭಿವೃದ್ಧಿಗೆ ನೆರವಾಗಿವೆ. ಈ ಫಲಿತಾಂಶಗಳು ಹೊಸ ಸೇವೆಗಳ ಮೇಲಿನ ಕಾರ್ಯಕ್ಷಮತೆ ಅಥವಾ ಜನರಿಗೆ ಆಗುವ ಲಾಭವನ್ನು ದೃಢೀಕರಿಸುವುದಿಲ್ಲ.')));
    const r=await api('/results.json').catch(()=>null);
    const counts=m=>['tp','fp','fn'].every(k=>Number.isInteger(m?.[k])&&m[k]>=0);
    const complete=(data,n)=>Array.isArray(data?.methods)&&data.methods.length===n&&
      data.methods.every(m=>m?.name&&counts(m)&&Number.isFinite(m.f1))&&
      new Set(data.methods.map(m=>m.name)).size===n;
    const engine=complete(r,3)&&r.methods.find(m=>m.name==='TrustLens');
    if(!engine||!Policy.CATEGORIES.every(({id})=>counts(engine.per?.[id]))||
      !r.methods.every(m=>Number.isFinite(m.precision)&&Number.isFinite(m.recall))){
      wrap.append(h('p',{role:'status'},tr('Benchmark unavailable. Try reopening the app.','परीक्षण के आँकड़े उपलब्ध नहीं हैं। ऐप दोबारा खोलें।','ಪರೀಕ್ಷೆಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಆ್ಯಪ್ ಮತ್ತೆ ತೆರೆಯಿರಿ.')));
      return page;
    }
    const models=await api('/ml-results.json').catch(()=>null);
    const comparison=complete(models,4)&&models.samples===r.samples&&
      models.methods.every(m=>m.tp+m.fp+m.fn+m.tn===r.samples)?models:null;
    const missed=Object.entries(engine.per).filter(([,m])=>m.fn>0);
    if(missed.length)wrap.append(h('details',{class:'miss-list'},
      h('summary',{},tr('What can I check when the tool misses something?','जाँच में कुछ छूट जाए तो मैं क्या देखूँ?','ಪರಿಶೀಲನೆಯಲ್ಲಿ ಏನಾದರೂ ತಪ್ಪಿದರೆ ನಾನು ಏನು ನೋಡಬೇಕು?')),
      h('p',{},tr('The English rules missed at least one example in each topic below. A quiet checker cannot guarantee safety.',
        'नीचे हर विषय का कम से कम एक उदाहरण अंग्रेज़ी नियमों से छूट गया। चेतावनी न मिलना सुरक्षा की गारंटी नहीं है।',
        'ಕೆಳಗಿನ ಪ್ರತಿ ವಿಷಯದಲ್ಲಿ ಇಂಗ್ಲಿಷ್ ನಿಯಮಗಳು ಕನಿಷ್ಠ ಒಂದು ಉದಾಹರಣೆಯನ್ನು ತಪ್ಪಿಸಿವೆ. ಎಚ್ಚರಿಕೆ ಇಲ್ಲದಿರುವುದು ಸುರಕ್ಷತೆಯ ಭರವಸೆಯಲ್ಲ.')),
      h('ul',{},missed.map(([id])=>{
        const topic=Policy.CATEGORIES.find(c=>c.id===id);
        return h('li',{'data-miss':id},h('strong',{},I18n.category(lang,id,topic).label),
          h('p',{},I18n.action(lang,id,topic.tip)));
      }))));
    if(comparison?.methods?.length)wrap.append(h('h3',{},tr('Should a passage get a second look?','क्या किसी अनुच्छेद को दोबारा देखना चाहिए?','ಒಂದು ಪ್ಯಾರಾಗೆ ಎರಡನೇ ನೋಟ ಬೇಕೇ?')),
      h('p',{},tr('Binary comparison on 30 familiar passages. The models trained on 129 other examples. Eighteen passages have one or more labels. This task does not identify which category applies.',
        '30 परिचित अनुच्छेदों पर तुलना। मॉडल को 129 अन्य उदाहरणों पर प्रशिक्षित किया गया। अठारह अनुच्छेदों में एक या अधिक लेबल हैं। यह कार्य श्रेणी की पहचान नहीं करता।',
        '30 ಪರಿಚಿತ ಪ್ಯಾರಾಗಳ ಮೇಲೆ ಹೋಲಿಕೆ. ಮಾದರಿಗಳನ್ನು 129 ಇತರ ಉದಾಹರಣೆಗಳ ಮೇಲೆ ತರಬೇತಿ ನೀಡಲಾಗಿದೆ. ಹದಿನೆಂಟು ಪ್ಯಾರಾಗಳಲ್ಲಿ ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಲೇಬಲ್‌ಗಳಿವೆ. ಈ ಕಾರ್ಯವು ವರ್ಗವನ್ನು ಗುರುತಿಸುವುದಿಲ್ಲ.')),
      h('div',{class:'tablewrap',tabindex:0,role:'region','aria-label':tr('Passage comparison','अनुच्छेद तुलना','ಪ್ಯಾರಾಗಳ ಹೋಲಿಕೆ')},h('table',{},h('thead',{},h('tr',{},[
        tr('Method','तरीका','ವಿಧಾನ'),tr('Found','मिले','ಪತ್ತೆಯಾದವು'),tr('False alarms','गलत चेतावनी','ತಪ್ಪು ಎಚ್ಚರಿಕೆಗಳು'),tr('Missed','छूटे','ತಪ್ಪಿಹೋದವು'),'F1'
      ].map(s=>h('th',{scope:'col'},s)))),
        h('tbody',{},comparison.methods.map(m=>h('tr',{},h('th',{scope:'row'},m.name),[m.tp,m.fp,m.fn,m.f1].map(n=>h('td',{},n))))))),
      h('p',{},tr('The hybrid flags a passage if a rule matches or both text models flag it. A model suggestion may be wrong. No independent accuracy estimate is available.',
        'हाइब्रिड तरीका तब संकेत देता है जब कोई नियम मेल खाए या दोनों टेक्स्ट मॉडल उसे चिह्नित करें। मॉडल का सुझाव गलत भी हो सकता है। कोई स्वतंत्र सटीकता अनुमान उपलब्ध नहीं है।',
        'ಒಂದು ನಿಯಮ ಹೊಂದಿಕೆಯಾದರೆ ಅಥವಾ ಎರಡೂ ಪಠ್ಯ ಮಾದರಿಗಳು ಗುರುತಿಸಿದರೆ ಹೈಬ್ರಿಡ್ ಸೂಚಿಸುತ್ತದೆ. ಮಾದರಿಯ ಸಲಹೆ ತಪ್ಪಾಗಿರಬಹುದು. ಯಾವುದೇ ಸ್ವತಂತ್ರ ನಿಖರತೆ ಅಂದಾಜು ಲಭ್ಯವಿಲ್ಲ.')));
    else wrap.append(h('p',{role:'status'},tr('Passage comparison unavailable.','अनुच्छेद तुलना उपलब्ध नहीं है।','ಪ್ಯಾರಾಗಳ ಹೋಲಿಕೆ ಲಭ್ಯವಿಲ್ಲ.')));
    wrap.append(h('h3',{},tr('Which categories were identified?','कौन-सी श्रेणियाँ पहचानी गईं?','ಯಾವ ವರ್ಗಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ?')));
    wrap.append(h('p',{class:'lead'},tr(
      'On '+r.samples+' English examples, TrustLens found '+engine.tp+' of '+(engine.tp+engine.fn)+' expected labels. '+engine.fn+' were missed.',
      r.samples+' अंग्रेज़ी उदाहरणों में TrustLens ने '+(engine.tp+engine.fn)+' में से '+engine.tp+' अपेक्षित लेबल पाए। '+engine.fn+' छूट गए।',
      r.samples+' ಇಂಗ್ಲಿಷ್ ಉದಾಹರಣೆಗಳಲ್ಲಿ TrustLens '+(engine.tp+engine.fn)+' ನಿರೀಕ್ಷಿತ ಲೇಬಲ್‌ಗಳಲ್ಲಿ '+engine.tp+' ಅನ್ನು ಕಂಡುಹಿಡಿದಿದೆ. '+engine.fn+' ತಪ್ಪಿಹೋಗಿವೆ.')),
      h('div',{class:'grid'},r.methods.map(m=>h('section',{class:'card'},h('h4',{},m.name),
        ['precision','recall','f1'].map(k=>{
          const label=k==='f1'?'F1':k==='precision'?tr('Precision','सटीकता','ನಿಖರತೆ'):tr('Recall','कवरेज','ವ್ಯಾಪ್ತಿ');
          return h('div',{class:'metric'},h('span',{},label),
            m[k]==null?null:h('meter',{min:0,max:1,value:m[k],'aria-label':m.name+' · '+label}),
            h('b',{},m[k]?.toFixed(3)??'—'));
        }),
        h('p',{},m.tp+tr(' correct · ',' सही · ',' ಸರಿ · ')+m.fp+tr(' false · ',' गलत · ',' ತಪ್ಪು · ')+m.fn+tr(' missed',' छूटे',' ತಪ್ಪಿಹೋದವು')),
        h('p',{},m.benignAlerts+tr(' of ',' / ',' / ')+r.benign+tr(' benign examples flagged',' सामान्य उदाहरण चिह्नित',' ಸಾಮಾನ್ಯ ಉದಾಹರಣೆಗಳು ಗುರುತಿಸಲ್ಪಟ್ಟವು')),
        h('small',{},m.msPerClause+tr(' ms per clause',' ms प्रति खंड',' ms ಪ್ರತಿ ಷರತ್ತಿಗೆ'))))),
      h('p',{},tr('Precision asks how many flags were correct. Recall asks how many expected labels were found. F1 balances both. A single example can have multiple labels. Timing is the median of 31 local batches after five warm-ups.',
        'सटीकता बताती है कि कितने संकेत सही थे। कवरेज बताता है कि कितने अपेक्षित लेबल मिले। F1 दोनों का संतुलन है। एक उदाहरण में कई लेबल हो सकते हैं।',
        'ನಿಖರತೆ ಎಷ್ಟು ಸೂಚನೆಗಳು ಸರಿಯಾಗಿದ್ದವು ಎಂಬುದನ್ನು ಹೇಳುತ್ತದೆ. ವ್ಯಾಪ್ತಿ ಎಷ್ಟು ನಿರೀಕ್ಷಿತ ಲೇಬಲ್‌ಗಳು ಸಿಕ್ಕವು ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ. F1 ಎರಡನ್ನೂ ಸಮತೋಲನಗೊಳಿಸುತ್ತದೆ.')),
      h('h3',{},tr('TrustLens by category','श्रेणी के अनुसार TrustLens','ವರ್ಗದ ಪ್ರಕಾರ TrustLens')),
      h('div',{class:'tablewrap',tabindex:0,role:'region','aria-label':tr('Results by category','श्रेणी के परिणाम','ವರ್ಗವಾರು ಫಲಿತಾಂಶಗಳು')},h('table',{},h('thead',{},h('tr',{},[
        tr('Category','श्रेणी','ವರ್ಗ'),tr('Correct','सही','ಸರಿ'),tr('False alarms','गलत चेतावनी','ತಪ್ಪು ಎಚ್ಚರಿಕೆಗಳು'),tr('Missed','छूटे','ತಪ್ಪಿಹೋದವು')
      ].map(k=>h('th',{scope:'col'},k)))),
        h('tbody',{},Object.entries(engine.per).map(([id,m])=>h('tr',{},h('th',{scope:'row'},I18n.category(lang,id,{label:id.replaceAll('_',' ')}).label),[m.tp,m.fp,m.fn].map(n=>h('td',{},n))))))),
      h('p',{class:'muted'},r.node+' · '+r.cpu+' · '+tr('Text rules only. Interface tests are separate.','केवल टेक्स्ट नियम। इंटरफ़ेस परीक्षण अलग हैं।','ಪಠ್ಯ ನಿಯಮಗಳು ಮಾತ್ರ. ಇಂಟರ್‌ಫೇಸ್ ಪರೀಕ್ಷೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿವೆ.')),
      h('div',{class:'row'},h('a',{class:'btn',href:'/results.csv',download:'regression.csv'},tr('Download comparison CSV','तुलना CSV डाउनलोड करें','ಹೋಲಿಕೆ CSV ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ')),
        h('a',{class:'btn ghost',href:'/results.json',download:'regression.json'},tr('Full results and hashes','पूर्ण परिणाम और हैश','ಪೂರ್ಣ ಫಲಿತಾಂಶಗಳು ಮತ್ತು ಹ್ಯಾಶ್‌ಗಳು')),
        h('button',{class:'btn ghost',onclick:()=>window.print()},tr('Print report','रिपोर्ट प्रिंट करें','ವರದಿ ಮುದ್ರಿಸಿ'))));
    return page;
  }

  const money=()=>window.TrustLensSimulators(h,lang,checklist,'money');
  const traps=()=>window.TrustLensSimulators(h,lang,checklist,'traps');
  const routes = { home, money, traps, literacy, practice, research, registry, check, learn, about };
  let currentRoute;
  async function render(previous) {
    Reader()?.stop();
    langSel.disabled=false;
    const id = (location.hash || '#home').slice(1);
    const route = routes[id] ? id : 'home';
    document.documentElement.lang = lang;
    window.TrustLensAccess?.applyLang?.(lang);
    document.querySelectorAll('nav a').forEach((a) => { a.textContent = w(a.dataset.route); a.classList.toggle('on', a.dataset.route === route); a.toggleAttribute('aria-current', a.dataset.route === route); });
    Reader()?.stop();
    main.querySelector('.summary-only')?.dispose?.();
    main.textContent = '';
    const page = await routes[route](previous);
    if (id !== (location.hash || '#home').slice(1)) return;
    main.classList.remove('slide-next','slide-back');
    main.replaceChildren(page);
    if(currentRoute && currentRoute!==route && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && !document.body.matches('.senior, .contrast')){
      const pages=Object.keys(routes);
      void main.offsetWidth;
      main.classList.add(pages.indexOf(route)>pages.indexOf(currentRoute)?'slide-next':'slide-back');
    }
    currentRoute=route;
    document.title='TrustLens · '+(route==='literacy'?'Learning check':w(route));
    document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.route===route)a.setAttribute('aria-current','page');});
    if (!window.__first) { window.__first = true; } else main.focus({ preventScroll: true });
  }
  langSel.addEventListener('change', () => { lang = langSel.value; try { localStorage.setItem('tl-lang', lang); } catch (e) { /* ignore */ } render(main.querySelector('.summary-only')?.snapshot?.()); });
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  render();
})();
