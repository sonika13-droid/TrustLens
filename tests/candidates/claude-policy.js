/*
 * TrustLens policy engine — runs 100% locally, no network, no remote model.
 *
 * It is a small, transparent weighted-feature classifier (logistic scoring):
 *   1. Split the document into clauses (keeping character offsets).
 *   2. For every risk category, find "anchor" phrases (the clause is about X),
 *      then adjust the log-odds with boosters (e.g. "without notice"),
 *      mitigators (e.g. "with your consent") and negation ("we do NOT sell...").
 *   3. p = sigmoid(z) is the probability the clause is a genuine risk of that kind.
 *   4. Category probabilities are combined into a 0-100 risk score.
 *
 * Works in the browser (global `TrustLensPolicy`) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TrustLensPolicy = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BIAS = -1.2;
  const THRESHOLD = 0.55; // minimum probability to report a clause
  const MAX_CHARS = 400000;
  const NEGATION = /\b(do(?:es)? not|don'?t|doesn'?t|never|won'?t|will not|may not|must not|shall not|cannot|can'?t|no)\b[^.;,]{0,30}$/i;

  // ---- annualised interest helper ------------------------------------------------
  const RATE_RE = /(\d+(?:\.\d+)?)\s*%\s*(p\.?\s?a\.?|per\s+annum|annually|per\s+year|yearly|p\.?\s?m\.?|per\s+month|monthly|per\s+week|weekly|per\s+day|daily|p\.?\s?d\.?)(?![a-z])/gi;
  function annualised(rate, unit) {
    const u = unit.toLowerCase().replace(/[\s.]/g, '');
    if (/^(pa|perannum|annually|peryear|yearly)$/.test(u)) return rate;
    if (/^(pm|permonth|monthly)$/.test(u)) return rate * 12;
    if (/^(perweek|weekly)$/.test(u)) return rate * 52;
    return rate * 365; // per day
  }
  function interestAnchor(s) {
    RATE_RE.lastIndex = 0;
    let m, best = null;
    while ((m = RATE_RE.exec(s))) {
      const apr = annualised(parseFloat(m[1]), m[2]);
      const w = apr >= 36 ? 3.2 : apr >= 24 ? 1.8 : 0;
      if (w && (!best || w > best.w)) best = { w, index: m.index, length: m[0].length, apr };
    }
    return best;
  }
  function feePctAnchor(s) {
    const m = /\b(processing|service|platform|convenience|administrative|documentation)\s+(fees?|charges?)\b[^.;]{0,50}?(\d+(?:\.\d+)?)\s*%/i.exec(s);
    if (!m) return null;
    const pct = parseFloat(m[3]);
    const w = pct >= 10 ? 2.6 : pct >= 5 ? 1.9 : 0;
    return w ? { w, index: m.index, length: m[0].length } : null;
  }

  // Concept-proximity anchor: an ACTION word and an OBJECT word within `win` characters of each other,
  // in either order (tolerates rephrasing far better than one fixed phrase). `ctx` must also appear.
  function near(A, B, win, w, ctx) {
    const ga = new RegExp(A.source, 'gi'), gb = new RegExp(B.source, 'gi');
    return (s) => {
      if (ctx && !ctx.test(s)) return null;
      const as = [], bs = [];
      let m;
      ga.lastIndex = 0; while ((m = ga.exec(s))) { as.push(m); if (m.index === ga.lastIndex) ga.lastIndex++; }
      if (!as.length) return null;
      gb.lastIndex = 0; while ((m = gb.exec(s))) { bs.push(m); if (m.index === gb.lastIndex) gb.lastIndex++; }
      for (const a of as) for (const b of bs) {
        if (a.index === b.index) continue;
        const gap = a.index < b.index ? b.index - (a.index + a[0].length) : a.index - (b.index + b[0].length);
        if (gap <= win && !/[.;]/.test(s.slice(Math.min(a.index, b.index), Math.max(a.index, b.index)))) {
          const start = Math.min(a.index, b.index);
          return { w, index: start, length: Math.max(a.index + a[0].length, b.index + b[0].length) - start };
        }
      }
      return null;
    };
  }

  // ---- risk categories ---------------------------------------------------------------
  // anchors: [RegExp, weight] or a function(sentence) -> {w,index,length}|null
  const CATEGORIES = [
    {
      id: 'contact_access', label: 'Reads your contacts, SMS or files', weight: 1.0, negatable: true,
      plain: 'The app asks for access to your contact list, messages, call history or files. Loan apps have used this to pressure borrowers by messaging their friends and family.',
      tip: 'Deny the permission. A legitimate service does not need your whole phone book.',
      anchors: [
        [/\b(access|read|collect|upload|sync|obtain|store|fetch|copy|import|scan|harvest)\w*\b[^.;]{0,50}\b(contacts\b|contact (?:list|entries|book|directory|numbers)\b|phone ?book|address book|call (?:logs?|history|records?))/i, 2.8],
        [/\b(access|read|collect|upload|sync|obtain|store|fetch|monitor|scan)\w*\b[^.;]{0,50}\b(sms|text messages?|messages inbox|inbox)\b/i, 2.5],
        [/\b(access|collect|read|upload(?!\w*\s+(?:a|one)\s+photo\b))\w*\b[^.;]{0,40}\b(gallery|photos?|media files|installed apps|list of (?:installed )?apps|device storage|clipboard|microphone|camera)\b/i, 1.9],
        [/\b(all|entire)\s+(?:of\s+)?(?:your\s+)?(contacts|contact list)/i, 2.8],
        [/\b(precise|real[- ]time|continuous|background)\s+(?:gps\s+)?location\b/i, 2.0],
        near(/\b(access\w*|read\w*|collect\w*|upload\w*|fetch\w*|obtain\w*|permissions?|requests?|requires?|retriev\w*|import\w*|sync\w*|monitor\w*)\b/,
             /\bcontacts\b|\bcontact (?:list|directory|book|numbers)\b|\bphone ?book\b|\baddress book\b|\bsms\b|\btext messages?\b|\bcall (?:logs?|records?|history|details)\b/, 70, 2.3),
      ],
      boosters: [
        [/\b(even when|in the background|continuously|periodically|regularly)\b/i, 0.6],
        [/\b(whether or not|irrespective)\b/i, 0.4],
        [/(share|transfer|upload)\w*[^.;]{0,40}(servers?|third part|partners|affiliates)/i, 0.6],
      ],
      mitigators: [
        [/\b(only|solely)\s+with your\s+(explicit\s+)?(permission|consent)\b/i, 0.4],
        [/\byou can (revoke|disable|turn off|deny)\b/i, 0.4],
        [/\b(one[- ]time|only once|for kyc|as required by (?:law|rbi|regulation)|as per (?:rbi|law))\b/i, 1.0],
      ],
    },
    {
      id: 'harassment_recovery', label: 'Debt recovery through your contacts', weight: 1.0, negatable: true,
      plain: 'The company says it may contact your family, friends, references or employer to recover money, or publicly name defaulters. This is a common harassment tactic.',
      tip: 'Do not accept. In India, RBI rules forbid harassment and contacting third parties for recovery.',
      anchors: [
        [/\b(contact|call|message|inform|notify|reach|approach|intimate)\w*\b[^.;]{0,60}\b(your|the borrower'?s?)\s+(contacts?|references?|family|friends|relatives|employer|colleagues|emergency contacts?|neighbou?rs)/i, 3.0],
        [/\bcollection\s+(agents?|agency|agencies|team)\b[^.;]{0,60}\b(contact|visit|call|reach)/i, 2.4],
        [/\b(recover|recovery|collect)\w*\b[^.;]{0,60}\b(contacts?|references?|family|employer)\b/i, 2.4],
        [/\b(publish|disclose|display|share|circulate)\w*\b[^.;]{0,40}\b(defaulter|default status|name of (?:the )?borrower|photograph)/i, 3.0],
        [/\b(defaulters?|default status)\b[^.;]{0,50}\b(?:will|may|shall) be\s+(?:shared|published|displayed|disclosed|circulated|posted)/i, 3.0],
        [/\b(call|contact|message|inform|notify|reach)\w*\b[^.;]{0,50}\b(people|persons|numbers|individuals)\b[^.;]{0,40}\b(saved|stored|listed|present)?\s*(?:in|on)\s+your\s+(?:phone|contacts?|contact list|device)/i, 3.0],
        [/\b(recovery|collection)\b[^.;]{0,60}\b(visit|approach|speak|talk)\w*[^.;]{0,60}\b(residence|home|workplace|office|colleagues|neighbou?rs)\b/i, 2.8],
        [/\b(contact|call|message)\w*\s+(?:them|these)\b[^.;]{0,50}\b(recover|dues|repay|collect)/i, 2.4],
        near(/\b(contact\w*|call\w*|phon\w*|ring\w*|speak\w*|talk\w*|ask\w*|messag\w*|inform\w*|notify\w*|reach\w*|approach\w*|get in touch|intimat\w*|visit\w*|harass\w*|disclos\w*|publish\w*|shar\w*)\b/,
             /\b(relatives?|friends|family|employers?|colleagues|neighbou?rs|references|emergency contacts?|referees)\b/, 80, 2.6,
             /\b(non[- ]?payment|default\w*|recover\w*|overdue|dues?|collection|repay\w*|delay\w*|missed|unpaid|late)\b/i),
        near(/\b(photographs?|photos?|pictures?|names?|named|details|shamed?|expos\w*)\b/, /\b(social media|publicly|public domain|handles|whatsapp groups?|groups?)\b/, 80, 2.8,
             /\b(defaulters?|default\w*|overdue|non[- ]?payment)\b/i),
      ],
      boosters: [[/\bwithout (?:prior )?(?:notice|consent|your consent)\b/i, 0.6]],
      mitigators: [],
    },
    {
      id: 'data_sale', label: 'Sells your personal data', weight: 0.95, negatable: true,
      plain: 'The company reserves the right to sell, rent or monetise your personal information.',
      tip: 'Look for a way to opt out, or consider not using the service.',
      anchors: [
        [/\b(?:pass on|give|provide|supply|transfer|share)\s+(?:your|customer|personal)\s+(?:email|phone|contact details|data|information)\b[^.;]{0,60}\b(?:to|with)\s+[^.;]{1,40}\bin (?:return|exchange) for (?:payment|money|compensation)\b/i, 2.2],
        [/\b(sell|sale of|monetiz\w+|monetis\w+|trade|rent|license)\b[^.;]{0,40}\b(your|user|customer|personal)\s+(?:\w+\s+)?(data|information|details)/i, 3.0],
        [/\bdata brokers?\b/i, 2.4],
        [/\b(sell|sold|monetis\w*|monetiz\w*)\b[^.;]{0,40}\b(data|information|details)\b[^.;]{0,25}\b(users?|customers?|members?|subscribers?)\b/i, 2.8],
        near(/\b(sell(?:s|ing)?|sold|monetis\w*|monetiz\w*)\b/, /\b(data|information|details|profiles?|histor(?:y|ies)|records)\b/, 60, 2.5, /\b(third|partners?|buyers?|brokers?|analytics|advertis\w+|compan(?:y|ies)|agenc(?:y|ies)|others)\b/i),
        [/\b(information|data|details)\b(?:(?: about| of) (?:you|users|customers))? (?:may |can |will |shall )?be\s+(?:sold|rented|licen[sc]ed|traded)\b/i, 2.8],
      ],
      boosters: [[/for (monetary|valuable) consideration|for a fee/i, 0.6]],
      mitigators: [[/\b(anonymi[sz]ed|aggregated|de-?identified)\b/i, 0.9], [/\b(?:never|not)\s+(?:be\s+)?(?:sold|rented)\b/i, 2.6]],
    },
    {
      id: 'auto_debit', label: 'Auto-debit / recurring charges', weight: 0.8, negatable: false,
      plain: 'Your account, card or wallet can be charged automatically — often again and again — without you approving each payment.',
      tip: 'Check how to cancel, and prefer paying manually. Set a bank alert for debits.',
      anchors: [
        [/\byou(?:['’]ll| will) automatically be (?:charged|billed) (?:the )?(?:(?:membership|subscription|plan) )?(?:price|fee) at the start of (?:each|every) (?:new )?billing cycle\b/i, 2.5],
        [/\b(?:lender|we|bank)\s+(?:(?:will|may|can)\s+)?(?:withdraw|deduct|debit)\w*\s+(?:each|every|your|the)\s+(?:monthly\s+)?(?:instalments?|installments?|payments?|emis?)\b[^.;]{0,45}\b(?:account|wallet|card)\b/i, 2.6],
        [/\b(?:paid )?(?:subscriptions?|memberships?|plans?)\b[^.;]{0,80}\b(?:will )?automatically continue (?:each|every) (?:month|week|year) until you cancel\b/i, 2.5],
        [/\bpaid (?:subscriptions?|memberships?|plans?) continue indefinitely until cancel(?:led|ed)\b/i, 2.5],
        [/\b(?:you (?:are|will be)|your (?:card|account|payment method) (?:is|will be)) (?:charged|billed|debited) once (?:a|per) (?:week|month|quarter|year)\b/i, 2.5],
        [/\b(?:subscription|membership|plan) continues to be (?:charged|billed)\b[^.;]{0,100}\b(?:unless|until) (?:you cancel|cancelled|canceled)\b/i, 2.5],
        [/\brolls? over (?:each|every) (?:month|year|week)\b[^.;]{0,70}\b(?:taken|charged|debited|billed)\b/i, 2.4],
        [/(?<!\b(?:not|never|won['’]t|isn['’]t|aren['’]t)\s+(?:be\s+)?)\b(?:billed|charged|debited|invoiced)\s+(?:monthly|weekly|quarterly|annually|yearly|every\s+(?:(?:[1-9]\d{0,2}|one|two|three|four|six|twelve)\s+)?(?:days?|weeks?|months?|quarters?|years?))\b/i, 2.5],
        [/\b(?:plan|subscription|membership) (?:will )?continue[s]? at (?:the )?(?:advertised )?recurring price\b/i, 2.5],
        [/\bauto[- ]?debit/i, 2.4],
        [/\b(e[- ]?mandate|standing (?:instruction|mandate)|nach)\b/i, 2.2],
        [/\brecurring\s+(?:monthly\s+|weekly\s+)?(?:instal\w+|payments?|charges?|debits?)\b/i, 2.0],
        [/\bauto[- ]?(renew|pay)/i, 2.0],
        [/\b(recurring|automatic(?:ally)?)\s+(payment|charge|billing|debit)s?/i, 2.0],
        [/authori[sz]e\s+(?:us|the company|[\w.]+)\s+to\s+(debit|charge|deduct)/i, 2.6],
        [/\b(?:renew\w*|bill\w*|charg\w*|debit\w*)\s+automatically\b|(?<!\b(?:not|never|don['’]t|doesn['’]t|won['’]t)\s)\bautomatically\s+(?:renew\w*|charg\w*|bill\w*|debit\w*|deduct\w*)/i, 2.0],
        near(/\b(authori[sz]\w*|mandate\w*|instruct\w*|permit\w*|allow\w*|empower\w*|entitle\w*)\b/, /\b(debit\w*(?!\w|\s+cards?\b)|deduct\w*|recover\w*|collect\w*(?=\s+(?:the |your )?(?:dues|money|payments?|amounts?|instalments?|emis?))|clear\w*|charg\w*|ecs|nach|emi)\b/, 60, 2.0, /\b(account|bank|card|wallet)\b/i),
        [/\b(billed|charged|debited|deducted)\b[^;]{0,50}\b(every|each|per)\s+(month|week|year|quarter)\b[^.;]{0,30}\b(until|unless)\s+you\s+cancel/i, 2.4],
        [/\bcharge\w*\s+your\s+(?:card|payment method|account|wallet)[^.;]{0,50}\b(?:every|each|monthly|weekly|annually|until you cancel)/i, 2.4],
        [/\b(debit|charge|deduct)\w*\s+(?:your|the)\s+(?:bank\s+)?(?:account|card|wallet)[^.;]{0,60}\b(without|automatic)/i, 2.4],
      ],
      boosters: [
        [/\bwithout (?:further|prior|any)?\s?(?:notice|consent|intimation|approval)\b/i, 0.8],
        [/\bany (?:outstanding|due) amount\b/i, 0.5],
      ],
      mitigators: [[/\b(?:will not|never|do not|won't) automatically (?:charge|debit|renew)\b|\bonly after you confirm (?:each|every) payment\b/i, 4], [/\bunless you cancel\b/i, 0.8], [/\byou (?:can|may) cancel (?:at )?any ?time\b/i, 0.4], [/\bwith your (?:explicit )?(?:consent|approval)\b/i, 0.4]],
    },
    {
      id: 'high_cost', label: 'Very high interest or fees', weight: 0.85, negatable: false,
      plain: 'The interest rate, penalty or fees are unusually high or open-ended. Short loans quoted "per day" or "per month" can equal 36%+ yearly.',
      tip: 'Convert the rate to a yearly figure (APR) and compare with a bank loan.',
      anchors: [
        interestAnchor,
        feePctAnchor,
        [/(?<![\d.])(?:[5-9]|[1-9]\d+)(?:\.\d+)?\s*%\s+(?:documentation|processing|service|platform|administrative) (?:fee|charge)s?\b/i, 2.2],
        [/\b(late|penal|overdue|default)\s+(fees?|charges?|interest|penalty|penalties)\b/i, 1.3],
        [/\b(hidden|additional|other)\s+(charges|fees|costs)\b/i, 1.6],
      ],
      boosters: [[/\b(compound\w*|at our discretion|may vary)\b/i, 0.4], [/\bdeducted (?:upfront|in advance|from the (?:loan )?amount)\b/i, 0.6], [/\b(?:taken|deducted|withheld)\s+from\s+the\s+amount\b/i, 0.6]],
      mitigators: [[/\bno\s+(?:hidden|additional|other)\s+(?:charges|fees|costs)\b/i, 2.0]],
    },
    {
      id: 'non_refundable', label: 'Non-refundable / no-refund terms', weight: 0.65, negatable: false,
      plain: 'Money you pay may not be returned, even if the service fails or you cancel.',
      tip: 'Check the cooling-off or cancellation window before paying.',
      anchors: [
        [/\b(?:amounts? paid|money paid|payments?|fees?|deposits?)(?: to us)?\s+(?:(?:will|shall) (?:not|never)|cannot|won’t|won't) be (?:given|paid) back\b/i, 2.2],
        [/\bnon[- ]?refundable\b/i, 2.2],
        [/\b(?:no|not be|cannot be|will not be)\s+(?:be\s+)?refund(?:s|ed|able)?\b/i, 2.2],
        [/\ball\s+(?:sales|payments|purchases|fees)\s+(?:are|is)\s+final\b/i, 2.4],
        [/\bforfeit/i, 2.0],
        [/\b(?:not|never)\s+(?:be\s+)?(?:returnable|returned|reimbursed)\b/i, 2.2],
        [/\b(?:cannot|can ?not|can'?t|will not|shall not|won'?t)\s+be\s+(?:recovered|reclaimed|claimed back|returned|refunded|reversed)\b/i, 2.2],
        [/\b(?:no|nil)\s+(?:portion|part|amount|fees?|money|payment)s?\b[^.;]{0,30}\b(?:refund|return)\w*/i, 2.2],
        [/\b(?:not|never)\s+(?:be\s+)?(?:eligible for|entitled to)\s+(?:a\s+)?refund/i, 2.2],
        [/\bcancel(?:l)?ation\s+(?:fee|charge|penalty)s?\b/i, 1.6],
        [/\bno (?:money|amount)[- ]back\b/i, 2.2],
      ],
      boosters: [[/\b(under any circumstances?|in no event|for any reason|whatsoever)\b/i, 0.6]],
      mitigators: [[/\b(except|unless)\b/i, 0.7]],
    },
    {
      id: 'data_sharing', label: 'Shares your data with third parties', weight: 0.6, negatable: true,
      plain: 'Your information can be passed to partners, affiliates or advertisers, who then have their own use of it.',
      tip: 'Look for an opt-out for marketing/sharing, and decline optional consents.',
      anchors: [
        [/\b(?:send|provide|share|transfer|disclose)\s+(?:your|customer|user)\s+(?:purchase|browsing|transaction|order|search)\s+(?:records|history|data)\s+(?:to|with) (?:external |third-party )?(?:advertising|ad|marketing) networks?\b/i, 2.2],
        [/\b(share[ds]?|sharing|disclos(?:e[ds]?|ing)|transfer(?:s|red|ring)?|provid(?:e[ds]?|ing)|transmit(?:s|ted|ting)?|make available|pass(?:ed|es|ing)?|forward(?:s|ed|ing)?|suppl(?:y|ies|ied)|give[ns]?)\b(?!\s+by\b)[^.;]{0,60}\b(third[- ]part(?:y|ies)|partners?|affiliates?|advertisers?|vendors?|agencies|brokers?|analytics (?:companies|providers)|marketing (?:partners|companies)|group (?:companies|entities)|sister (?:concerns|companies)|associates?|subsidiaries|lenders)/i, 1.9],
        [/\b(?:made )?available\s+to\b[^.;]{0,40}\b(?:partners?|advertis\w+|affiliates|vendors|third)/i, 1.9],
        [/\b(third[- ]part(?:y|ies)|partners|affiliates|advertisers)\b[^.;]{0,50}\b(may|can|will)\b[^.;]{0,30}\b(access|receive|use)/i, 1.6],
      ],
      boosters: [
        [/\b(for (?:their|its) own|for marketing|promotional|advertis\w+|cross[- ]selling|profiling)\b/i, 0.7],
        [/\bwithout (?:prior )?(?:notice|consent|your consent)\b/i, 0.8],
        [/\b(any|all) third part/i, 0.4],
      ],
      mitigators: [
        [/\b(only|solely)\b[^.;]{0,30}\b(with your (?:explicit )?consent|as required by law|to provide the service)\b/i, 0.9],
        [/\b(legal(?:ly)? (?:obligation|required)|court order|law enforcement)\b/i, 0.5],
        [/\bto (?:deliver|complete|fulfil\w*|process|perform)\b/i, 1.0],
      ],
    },
    {
      id: 'sensitive_data', label: 'Sensitive data handling', weight: 0.75, negatable: true,
      plain: 'Highly personal data (biometrics, Aadhaar/PAN, health or bank details) is collected and may be shared or kept.',
      tip: 'Share only what is legally required and avoid uploading ID documents to unfamiliar apps.',
      anchors: [
        [/\b(?:medical|health|diagnostic|lab) (?:reports?|results?|records?)(?: you (?:upload|submit))?\s+(?:(?:may|can|will|might) be|are) (?:passed(?: on)?|sent|shared|forwarded|disclosed) (?:to|with)\b/i, 2.2],
        [/\b(biometric|fingerprints?|face (?:scan|data|id)|facial|iris|aadhaar|aadhar|pan (?:card|number)|health (?:data|information|records?)|medical (?:records?|history)|genetic|religio\w+|caste|financial (?:information|data|records?)|bank (?:statements?|account (?:details|information)))\b[^.;]{0,80}\b(share|disclos|transfer|sell|third|partners?|affiliates?|retain|store)/i, 2.0],
        [/\b(share|disclos|transfer|sell|collect|store)\w*\b[^.;]{0,60}\b(biometric|fingerprints?|face (?:scan|data)|aadhaar|aadhar|health (?:data|information)|medical|genetic|bank statements?)/i, 2.0],
      ],
      boosters: [],
      mitigators: [[/\bencrypt/i, 0.3], [/\b(?:not|never)\s+(?:be\s+)?(?:stored|retained|shared|kept)\b/i, 1.5], [/\brequired by (?:law|rbi|regulation)\b/i, 0.8]],
    },
    {
      id: 'perpetual_license', label: 'Takes a permanent licence to your content', weight: 0.7, negatable: false,
      plain: 'You give the company a permanent, irrevocable licence to use what you upload or post.',
      tip: 'Avoid uploading original or private material.',
      anchors: [
        [/\bright to (?:use|publish|display)\b[^.;]{0,80}\bforever\b/i, 2.5],
        [/(perpetual|irrevocable)[^.;]{0,80}(royalty[- ]free|worldwide|sublicens)/i, 2.8],
        [/\b(perpetual|irrevocable)\b[^.;]{0,60}\b(licen[sc]e|right)/i, 2.4],
        [/\bgrant\w*\b[^.;]{0,40}\b(licen[sc]e|right)\b[^.;]{0,80}\b(your|user)\s+(content|data|photos|information|materials)/i, 2.0],
      ],
      boosters: [[/\bsublicens/i, 0.6], [/\b(commercial|any purpose|derivative works)\b/i, 0.5]],
      mitigators: [],
    },
    {
      id: 'unilateral_changes', label: 'Can change terms without telling you', weight: 0.6, negatable: false,
      plain: 'The company can change the rules, fees or your access whenever it likes, sometimes without warning.',
      tip: 'Note the date you agreed and re-check terms before big payments.',
      anchors: [
        [/\b(?:we (?:may|can|are free to)|(?:provider|company|platform) (?:may|can|is free to)) (?:alter|change|revise|update) (?:the )?(?:rules|prices|fees|charges|terms)\b[^.;]{0,65}\b(?:need not (?:inform|notify)|without (?:informing|notifying)|without having to (?:inform|notify))\b/i, 2.2],
        [/(?<!\byou (?:can|may) (?:easily )?)\b(modify|change|amend|update|alter|revise|discontinue|terminate|suspend)\w*\b[^.;]{0,60}\b(at any time|at (?:our|its) (?:sole )?discretion|without (?:prior )?(?:notice|intimation|consent|liability))/i, 2.1],
        [/\bsole (?:and absolute )?discretion\b/i, 1.6],
        [/\bwithout (?:any )?(?:prior )?(?:notice|intimation)\b/i, 1.5],
      ],
      boosters: [[/\bwithout liability\b/i, 0.5]],
      mitigators: [
        [/\b(\d+|thirty|fifteen|seven)\s*\(?\d*\)?\s*days?'? (?:prior )?(?:written )?notice\b/i, 0.9],
        [/\bwill (?:notify|inform) you\b/i, 0.7],
      ],
    },
    {
      id: 'cancellation_obstruction', label: 'Hard to cancel or leave', weight: 0.55, negatable: false,
      plain: 'Cancelling requires paper, phone calls, long notice or a lock-in period.',
      tip: 'Screenshot the cancellation steps now and set a reminder before any trial ends.',
      anchors: [
        [/\b(?:cancel|terminat|unsubscrib)\w*\b[^.;]{0,60}\b(?:must|have to|required to)\s+(?:courier|mail|post|send)\s+(?:a\s+)?(?:hard[- ]copy|paper|signed|written)\b/i, 2.5],
        [/\b(cancel|terminat|unsubscrib|opt[- ]out|delete|close)\w*\b[^.;]{0,60}\b(only|must|required to)\b[^.;]{0,60}\b(written|in writing|by (?:post|mail|registered|courier)|(?:call|phone|contact) (?:our|customer))/i, 2.4],
        [/\b(\d+|thirty|sixty|ninety)[- ]days?'? (?:prior )?(?:written )?notice\b[^.;]{0,50}\b(cancel|terminat)/i, 1.8],
        near(/\bregistered (?:post|letter|mail)\b|\bwritten (?:request|notice|application)\b|\bsigned letter\b|\bby post\b/, /\b(cancel\w*|terminat\w*|ends?|clos(?:e|ure)|discontinu\w*|unsubscrib\w*|membership|subscription|account)\b/, 60, 2.2, /\b(only|must|required|need|should|have to|wait)\b/i),
        [/\b(?:users?|customers?|you|subscribers?|members?)\b[^.;]{0,60}\b(?:discontinue|cancel\w*|terminat\w*|leave|exit|opt[- ]out)\b[^.;]{0,80}\b(?:\d+|thirty|sixty|ninety)[- ]days?\b[^.;]{0,15}\bnotice/i, 2.0],
        [/\b(cancel\w*|terminat\w*)\b[^.;]{0,40}\b(not (?:permitted|allowed)|lock[- ]in|minimum (?:term|period|commitment))/i, 2.0],
      ],
      boosters: [],
      mitigators: [],
    },
    {
      id: 'arbitration_waiver', label: 'Gives up your right to sue / class action', weight: 0.6, negatable: false,
      plain: 'Disputes go to private arbitration or a court of the company\'s choosing, and you may waive group lawsuits.',
      tip: 'Check whether you can opt out within 30 days.',
      anchors: [
        [/\bwaive\w*\b[^.;]{0,60}\b(class[- ]action|jury|right to sue|right to (?:go to|approach) court|representative action)/i, 2.8],
        [/\bclass[- ]action waiver\b/i, 2.6],
        [/\b(?:agree|promise|undertake)\s+(?:not|never)\s+to\s+(?:participate|join|bring|file|take part)\w*[^.;]{0,50}\bclass[- ]action/i, 2.8],
        [/\bbinding arbitrat(?:ion|or)\b/i, 1.9],
        [/\barbitrat(?:ion|or)\b/i, 1.7],
        [/\bexclusive jurisdiction\b/i, 1.6],
        [/\bnot as a (?:plaintiff|member)\b[^.;]{0,40}\bclass\b/i, 2.6],
        [/\bindividual(?:ly)?\b[^.;]{0,50}\b(?:not|no)\b[^.;]{0,30}\b(?:class|representative|collective)\b/i, 2.6],
      ],
      boosters: [[/\b(final and binding|sole remedy)\b/i, 0.5]],
      mitigators: [[/\bopt[- ]out of arbitration\b/i, 0.8]],
    },
    {
      id: 'tracking_retention', label: 'Tracking and long data retention', weight: 0.5, negatable: true,
      plain: 'Your activity is tracked across sites or apps, or your data is kept even after you leave.',
      tip: 'Use the privacy settings/opt-outs and clear data when you delete your account.',
      anchors: [
        [/\b(retain|keep|store|preserve)\w*\b[^.;]{0,60}\b(indefinite\w*|permanent\w*|forever|even after|after (?:you )?(?:delete|close|terminate|cancel)\w*)/i, 2.3],
        [/\b(track|monitor|profil)\w*\b[^.;]{0,60}\b(across|other (?:websites|sites|apps)|browsing|activity|behaviou?r)/i, 1.8],
        [/\b(device fingerprint\w*|cross[- ]site|cross[- ]device|web beacons?|tracking pixels?|advertising id)\b/i, 1.6],
        [/\bbehaviou?ral (?:advertis|target)\w*\b/i, 1.9],
        [/\b(?:audience|ad|ads|interest[- ]based)\s+targeting\b/i, 1.8],
        [/\b(remain\w*|kept|stored|retained|held|persist\w*)\b[^.;]{0,50}\b(unlimited|indefinite\w*|permanent\w*|forever|no (?:time )?limit|without (?:any )?(?:limit|expiry))/i, 2.3],
        [/\b(retain|keep|store|preserve)\w*\b[^.;]{0,70}\beven (?:if|when|after) you\b[^.;]{0,30}\b(delete|uninstall|close|leave|cancel|stop)/i, 2.4],
        [/\bas long as we (?:wish|want|like|see fit|deem)\b/i, 2.0],
        [/\b(archiv\w*|retain\w*|keep\w*|stor\w*|preserv\w*)\b[^.;]{0,50}\b(permanent\w*|forever|indefinite\w*|perpetu\w*)/i, 2.3],
        [/\bnot\s+(?:be\s+)?(?:erased|deleted|removed)\b[^.;]{0,40}\b(?:even|after|despite)\b/i, 2.4],
      ],
      boosters: [],
      mitigators: [[/\b(opt[- ]out|do not track|disable cookies|you can (?:delete|request deletion))/i, 0.6], [/\bpermanently\s+(?:delet|eras|remov|destroy)\w*/i, 2.6], [/\bthen\s+(?:permanently\s+)?(?:delet|eras|remov|destroy)\w*/i, 1.5]],
    },
    {
      id: 'liability_waiver', label: 'Company disclaims liability', weight: 0.45, negatable: false,
      plain: 'The company says it is not responsible if things go wrong, and may require you to cover its costs.',
      tip: 'Common in contracts, but matters more for payments and personal data.',
      anchors: [
        [/\b(?:we|the (?:firm|company|provider|platform)) (?:cannot|can not|can't|can’t|shall not|will not) be blamed for (?:any |the )?(?:harm|loss(?:es)?|damages?|injury)\b/i, 2.2],
        [/\bin no event\b[^.;]{0,80}\bliab/i, 2.0],
        [/\b(?:not|never)\s+be\s+(?:held\s+)?(?:liable|responsible)\b/i, 1.9],
        [/\bdisclaims?\b[^.;]{0,30}\bwarrant/i, 1.8],
        [/\b(as[- ]is|as available)\b[^.;]{0,40}\b(basis|warrant)/i, 1.8],
        [/\b(exclud\w*|disclaim\w*|waiv\w*|limit\w*)\b[^.;]{0,25}\b(?:all|any)\s+(?:liabilit\w+|responsibilit\w+)/i, 2.2],
        [/\bindemnif\w+|hold harmless\b/i, 2.0],
        [/\bunder no circumstances?\b[^.;]{0,80}\b(?:liab|answerable|responsib|accountab)/i, 2.2],
        [/\b(?:take|accept|assume|bear)s?\s+no\s+(?:responsibility|liability)\b/i, 1.9],
        [/\b(?:not|never)\s+(?:be\s+)?(?:answerable|accountable)\b/i, 1.9],
      ],
      boosters: [[/\b(any|all)\s+(?:direct|indirect|damages|losses|claims)\b/i, 0.4], [/\b(fraud|negligence|gross negligence|wilful)\b/i, 0.7]],
      mitigators: [],
    },
    {
      id: 'consent_override', label: '"Using this = you agree"', weight: 0.4, negatable: false,
      plain: 'Simply using the service is treated as agreeing to the terms, including future changes.',
      tip: 'Read the key sections before you continue.',
      anchors: [
        [/\b(?:continuing to use|continued use|using)\b(?: (?:of )?(?:the|our|this) (?:platform|service|site|app))?(?: after (?:an? |the )?(?:update|change|revision)s?)? (?:shows|demonstrates|confirms) (?:that )?you (?:agree to|accept) (?:the |our )?(?:new |revised |updated )?(?:terms|conditions|rules)\b/i, 2.2],
        [/\bby (?:using|accessing|visiting|continuing|browsing|registering|downloading|clicking)\b[^.;]{0,100}\b(?:you|user)\b[^.;]{0,40}\b(?:agree|accept|consent|bound)\w*/i, 1.8],
        [/\bdeemed (?:to have )?(?:accepted|agreed|consented)\b/i, 2.0],
        [/\b(?:accessing|using|use|continued use|browsing)\b[^.;]{0,50}\b(?:signifies|signifying|means|constitutes?|indicates?|implies|amounts? to)\b[^.;]{0,30}\b(?:your\s+)?(?:agreement|acceptance|consent|accept|agree)/i, 1.9],
        [/\bcontinued use\b[^.;]{0,60}\b(?:constitut|signif|mean|indicat)\w*\b[^.;]{0,30}(?:acceptance|agreement|consent)/i, 1.9],
      ],
      boosters: [[/\b(all|any) (?:future|updated|revised)\b/i, 0.5]],
      mitigators: [],
    },
  ];

  const SEVERITY_ORDER = { high: 3, medium: 2, low: 1 };

  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

  function matchAnchor(a, s) {
    if (typeof a === 'function') return a(s);
    const m = a[0].exec(s);
    return m ? { w: a[1], index: m.index, length: m[0].length } : null;
  }

  // Mask only the excluded phrase so offsets and later affirmative clauses survive.
  function contextualText(category, text) {
    const blank = phrase => ' '.repeat(phrase.length);
    if (category === 'data_sale' || category === 'data_sharing') {
      text = text.replace(/\b(?:not|never|no longer|stop(?:ped|s)?|cease[ds]?)\s+(?:sell(?:ing)?|rent(?:ing)?|shar(?:e|ing)|disclos(?:e|ing)|transfer(?:ring)?)(?:(?:,\s*|\s+(?:or|and)\s+)(?:sell|rent|trade|share|disclose|transfer))*\b/gi,
        (phrase, index) => /\b(?:not|never|cannot|won't)\s+$/i.test(text.slice(0,index)) ? phrase : blank(phrase));
    }
    if (category === 'data_sharing') {
      return text.replace(/\bprovid(?:e|es|ed|ing)(?:\s+links?\b|,\s*or third parties may provide)/gi,blank)
        .replace(/\bterms of use\b/gi,blank);
    }
    if (category === 'contact_access') {
      return text.replace(/\b(?:(?:via|through|by|send|receive|sent|sending|receiving)\s+(?:you\s+)?(?:an?\s+)?(?:sms|text messages?)|sms notifications?)\b/gi,blank)
        .replace(/\b(?:sms|text messages?)\s*,?\s*or (?:any )?other electronic means\b/gi,blank);
    }
    return text;
  }

  function scoreSentence(cat, s) {
    if (cat.id === 'harassment_recovery' &&
        !/\b(?:debts?|dues|loans?|lenders?|borrowers?|repay\w*|recover\w*|default\w*|overdue|unpaid|arrears|non[- ]?payment|missed|collection (?:agents?|team|agenc\w*)|instalments?|installments?|outstanding balance)\b/i.test(s)) return null;
    s = contextualText(cat.id, s);
    let best = null, extra = 0;
    for (const a of cat.anchors) {
      const m = matchAnchor(a, s);
      if (!m) continue;
      if (!best || m.w > best.w) { if (best) extra += best.w; best = m; } else extra += m.w;
    }
    if (!best) return null;
    let z = BIAS + best.w + Math.min(1, 0.25 * extra);
    for (const [re, w] of cat.boosters) if (re.test(s)) z += w;
    for (const [re, w] of cat.mitigators) if (re.test(s)) z -= w;
    if (cat.negatable) {
      const pre = s.slice(Math.max(0, best.index - 60), best.index);
      if (NEGATION.test(pre)) z -= 2.6;
    }
    if (s.length > 450) z -= 0.3;
    return { p: sigmoid(z), index: best.index, length: best.length };
  }

  // ---- segmentation (keeps offsets into the original text) ------------------------
  const ABBREV = /(?:\brs|\be\.g|\bi\.e|\bno|\binc|\bltd|\bpvt|\bvs|\betc|\bmr|\bmrs|\bdr|\bsec|\bart|\bcl)\.$/i;
  function segment(text) {
    const out = [];
    const re = /[.;!?]+["'”’)\]]*(?=\s)|\n+|[•▪●◦■]/g;
    let last = 0, m;
    const push = (a, b) => {
      while (a < b && /\s/.test(text[a])) a++;
      while (b > a && /\s/.test(text[b - 1])) b--;
      if (b - a < 15) return;
      // hard-split very long run-ons at a space
      while (b - a > 900) {
        let cut = text.lastIndexOf(' ', a + 800);
        if (cut <= a) cut = a + 800;
        out.push({ start: a, end: cut, text: text.slice(a, cut) });
        a = cut + 1;
      }
      out.push({ start: a, end: b, text: text.slice(a, b) });
    };
    while ((m = re.exec(text))) {
      const end = m.index + m[0].length;
      if (m[0][0] === '.' && ABBREV.test(text.slice(Math.max(0, m.index - 8), m.index + 1))) continue;
      push(last, end);
      last = end;
    }
    push(last, text.length);
    return out;
  }

  function excerpt(s, index, length) {
    if (s.length <= 280) return s;
    let a = Math.max(0, index - 110), b = Math.min(s.length, index + length + 150);
    if (a > 0) { const sp = s.indexOf(' ', a); if (sp > -1 && sp < index) a = sp + 1; }
    if (b < s.length) { const sp = s.lastIndexOf(' ', b); if (sp > index + length) b = sp; }
    return (a > 0 ? '…' : '') + s.slice(a, b) + (b < s.length ? '…' : '');
  }

  function severityOf(cat, p) {
    const v = cat.weight * p;
    return v >= 0.6 ? 'high' : v >= 0.38 ? 'medium' : 'low';
  }

  // ---- aggregate score --------------------------------------------------------------
  const K = 0.46; // global calibration constant
  function scoreFindings(findings) {
    const byCat = new Map();
    for (const f of findings) {
      if (!byCat.has(f.category)) byCat.set(f.category, []);
      byCat.get(f.category).push(f.probability);
    }
    let survive = 1;
    for (const [cid, ps] of byCat) {
      const cat = CATEGORIES.find((c) => c.id === cid);
      ps.sort((a, b) => b - a);
      let eff = 1 - (1 - ps[0]);
      let rest = 1;
      for (const p of ps.slice(1, 6)) rest *= 1 - 0.25 * p;
      eff = 1 - (1 - eff) * rest;
      survive *= 1 - Math.min(0.95, K * cat.weight * eff);
    }
    return Math.round(100 * (1 - survive));
  }

  function gradeOf(score) {
    if (score >= 75) return { key: 'severe', label: 'Severe risk' };
    if (score >= 50) return { key: 'high', label: 'High risk' };
    if (score >= 25) return { key: 'moderate', label: 'Moderate risk' };
    return { key: 'low', label: 'Low risk' };
  }

  function analyze(input) {
    const text = String(input || '').slice(0, MAX_CHARS);
    const sentences = segment(text);
    const findings = [];
    for (const s of sentences) {
      const hits = [];
      for (const cat of CATEGORIES) {
        const r = scoreSentence(cat, s.text);
        if (r && r.p >= THRESHOLD) hits.push({ cat, r });
      }
      hits.sort((a, b) => b.r.p * b.cat.weight - a.r.p * a.cat.weight);
      for (const { cat, r } of hits.slice(0, 2)) {
        findings.push({
          category: cat.id,
          label: cat.label,
          severity: severityOf(cat, r.p),
          probability: Math.round(r.p * 100) / 100,
          plain: cat.plain,
          tip: cat.tip,
          matched: s.text.slice(r.index, r.index + r.length),
          excerpt: excerpt(s.text, r.index, r.length),
          start: s.start,
          end: s.end,
        });
      }
    }
    findings.sort((a, b) =>
      SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity] || b.probability - a.probability);
    const score = scoreFindings(findings);
    const words = (text.match(/\S+/g) || []).length;
    const top = [];
    for (const f of findings) if (!top.includes(f.label) && top.length < 3) top.push(f.label);
    return {
      score,
      grade: gradeOf(score),
      findings,
      topReasons: top,
      stats: { clauses: sentences.length, words, readingMinutes: Math.max(1, Math.round(words / 220)) },
    };
  }

  return { analyze, scoreFindings, gradeOf, segment, CATEGORIES };
});
