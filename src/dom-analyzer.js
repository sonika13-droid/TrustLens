/*
 * TrustLens DOM analyzer — finds deceptive UI patterns ("dark patterns") in a live page.
 * Pure local heuristics over the DOM + computed styles. Nothing leaves the browser.
 *
 * Browser global: TrustLensDom.create(opts).scan() -> { findings, score }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TrustLensDom = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SEV_WEIGHT = { 1: 5, 2: 12, 3: 22 };
  const MAX_PER_TYPE = 8;
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG', 'OPTION', 'TITLE', 'TEMPLATE']);

  // ---- text rules (applied to visible text nodes) -------------------------------------
  const TEXT_RULES = [
    {
      type: 'urgency', sev: 2, title: 'Pressure / urgency message',
      detail: 'Wording designed to rush you ("hurry", "ends soon"). Real deadlines exist, but urgency is also used to stop you comparing or reading.',
      re: /\b(hurry|act (?:now|fast)|don'?t miss (?:out|this)|last chance|limited[- ]time|(?:offer|deal|sale|discount)\s+(?:ends?|expires?)|ends? (?:soon|today|tonight|midnight)|expires? (?:soon|today|tonight|in \d)|only today|today only|flash sale|while (?:stocks?|supplies) last|before it'?s (?:gone|too late)|time is running out|grab (?:it|yours) now)\b/i,
    },
    {
      type: 'scarcity', sev: 2, title: 'Scarcity claim',
      detail: 'A "few left" claim. It can be true, but it is often a fixed message shown to everyone. Check by reloading or comparing other sellers.',
      re: /\b(?:only|just)\s+\d+\s+(?:\w+\s+)?(?:left|remaining|available)\b|\b(?:only|just)\s+\d+\s+(?:rooms?|seats?|items?|units?|pieces?|spots?|slots?)\b|\b(?:selling fast|almost (?:gone|sold out)|in high demand|high demand|few (?:left|remaining)|low stock|limited stock|limited availability)\b/i,
    },
    {
      type: 'social_pressure', sev: 2, title: 'Social-pressure claim',
      detail: 'Claims about what other people are doing right now ("12 viewing", "30 bought in the last hour"). These numbers are frequently auto-generated.',
      re: /\b\d+\s+(?:people|others|users|customers|shoppers|travell?ers)\s+(?:are\s+)?(?:viewing|looking|watching|booked|bought|have (?:this|it) in (?:their|the) cart)|\b\d+\s+(?:sold|booked|bought|purchased)\s+(?:in|within)\s+(?:the\s+)?(?:last|past)\s+\d*\s*(?:hours?|minutes?|days?|24)/i,
    },
    {
      type: 'auto_debit', sev: 2, title: 'Recurring charge / auto-debit',
      detail: 'This text sets up repeating or automatic charges. Make sure you know the amount, frequency and how to cancel before agreeing.',
      re: /\b(?:auto[- ]?debit|auto[- ]?pay|e[- ]?mandate|standing instruction|nach mandate|recurring (?:payment|charge|debit|billing)|auto[- ]?renew(?:s|al|ing|ed)?|automatically (?:renew|charged?|debited?|billed)|will be charged automatically)\b/i,
    },
    {
      type: 'trial_trap', sev: 2, title: 'Free trial that converts to paid',
      detail: 'A "free" trial that silently turns into a paid plan. Set a reminder and check cancellation steps first.',
      re: /\bfree (?:trial|for \d+ (?:days?|weeks?|months?))[^.]{0,140}\b(?:auto\w*|will be (?:charged|billed)|convert\w*|then\s+(?:₹|rs\.?|\$|€|£)\s?\d)/i,
    },
    {
      type: 'permission_request', sev: 3, title: 'Asks for contacts / SMS / call log access',
      detail: 'Contact lists, SMS and call logs are not needed to provide most services. Loan apps have used them to pressure borrowers through their friends and family.',
      re: /\b(?:access|read|collect|upload|sync|fetch|import)\w*\b[^.]{0,50}\b(?:contacts?|contact list|phone ?book|call (?:logs?|history)|sms|text messages?)\b/i,
    },
    {
      type: 'permission_request', sev: 2, title: 'Asks for broad device access',
      detail: 'Requests access to photos, location or installed apps. Only grant what is clearly needed for the feature you want.',
      re: /\b(?:access|collect|read|upload)\w*\b[^.]{0,40}\b(?:gallery|photos?|installed apps|precise location|real[- ]time location|microphone)\b/i,
    },
  ];

  // ---- misc patterns ----------------------------------------------------------------------
  const CONFIRMSHAME = /\b(?:no,?\s*(?:thanks?|thank you),?\s*i\b|i (?:don'?t|do not) (?:want|like|need) (?:to )?(?:save|saving|discounts?|deals?|offers?|free|protect|be (?:healthy|smart))|i('d| would) rather (?:pay|miss|lose|stay|not|be)|i (?:prefer|like|enjoy) (?:paying|missing|losing|full price)|no,? i (?:hate|don'?t care|am not interested in) (?:saving|money|deals|health|my)|i (?:don'?t|do not) care (?:about|if))/i;
  const OPTOUT = /^(?:no,? ?thanks?|no thank you|no,? i(?:'ll| will)? pass|skip(?: this| for now)?|maybe later|not now|not interested|decline|reject(?: all| optional)?|continue without(?: \w+)?|i don'?t want|remind me later|unsubscribe|opt[- ]?out|cancel (?:my )?(?:subscription|membership)|stay (?:on|with) (?:free|basic))\b/i;
  const ACCEPTISH = /^(?:accept|agree|yes|continue|get|subscribe|allow|add|buy|claim|start|ok|got it|sign up|join|try|upgrade|activate|apply|proceed|book)\b/i;
  const ADDON_LABEL = /\b(?:insurance|protection|warranty|donat\w*|tip|gift|add[- ]?ons?|premium|priority|express|newsletter|subscribe|promotions?|offers|marketing|partners?|third[- ]part\w*|share my|sell|auto[- ]?renew\w*|trial|membership|prime|plus|assurance|cover(?:age)?|upgrade|sms|whatsapp|call me)\b/i;
  const RUPEE_PRICE = /\bfor\s+(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|and)[ -]+){1,6}rupees?\b/i;
  const ADDON_STRONG = /\b(?:auto[- ]?renew\w*|share my|sell|partners?|third[- ]part\w*|contacts?|insurance|donat\w*|membership|marketing)\b/i;
  const CONSENT_LABEL = /\b(?:i agree|i accept|i consent|i authori[sz]e|i allow|consent|authori[sz]e|allow us)\b/i;
  const BENIGN_CHECK = /\b(?:remember me|keep me (?:signed|logged)|stay (?:signed|logged)|show password)\b/i;
  const TERMS_WORD = /\b(?:terms|privacy|policy|conditions|agreement)\b/i;
  const MARKETING_WORD = /\b(?:marketing|promotional|promotions?|partners?|third[- ]part\w*|newsletter|offers|contact you|calls?|sms|whatsapp|share)\b/i;
  const FINE_COST = /(?:(?:₹|rs\.?|inr|\$|€|£|usd)\s?\d)|per (?:month|year|week)|auto[- ]?renew|non[- ]?refundable|will be charged|cancel|fees?\b|charges?\b/i;
  const TIMERISH_ATTR = /(count(?:down|er)?|timer|clock|time-?left|expire|deadline)/i;
  const TIME_RE = /(?:^|[^\d:])(\d{1,2})\s?:\s?(\d{2})(?:\s?:\s?(\d{2}))?(?![\d:])/;
  const URGENCY_NEAR = /\b(?:ends? in|ending in|time left|left to|remaining|expires?|hurry|offer|deal|sale|valid for|reserved for|hold(?:ing)? (?:this|your))\b/i;

  // ---- helpers -----------------------------------------------------------------------------
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function textOf(el) { return norm(el.innerText !== undefined ? el.innerText : el.textContent); }

  function parseColor(str) {
    const m = /rgba?\(([^)]+)\)/.exec(str || '');
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (p.length < 3 || p.slice(0, 3).some(Number.isNaN)) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum({ r, g, b }) {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function contrast(a, b) {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function create(userOpts) {
    const opts = Object.assign({
      doc: typeof document !== 'undefined' ? document : null,
      win: typeof window !== 'undefined' ? window : null,
      isVisible: null,
      storage: null,
    }, userOpts || {});
    const doc = opts.doc, win = opts.win;
    const touched = new WeakSet();
    const timerState = new WeakMap();
    const ids = new WeakMap();
    let idCounter = 0, timerCounter = 0;

    const storage = opts.storage || (() => {
      let ss = null;
      try { ss = win.sessionStorage; } catch (e) { /* blocked */ }
      return {
        get(k) { try { return JSON.parse(ss.getItem('__tl_' + k)); } catch (e) { return null; } },
        set(k, v) { try { ss.setItem('__tl_' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
      };
    })();

    const cs = (el) => win.getComputedStyle(el);
    const isVisible = opts.isVisible || function (el) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      const s = cs(el);
      return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05;
    };
    const eid = (el) => { if (!ids.has(el)) ids.set(el, ++idCounter); return ids.get(el); };

    function effectiveBg(el) {
      let acc = null;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const s = cs(n);
        if (s.backgroundImage && s.backgroundImage !== 'none') return null; // can't judge
        const c = parseColor(s.backgroundColor);
        if (c && c.a > 0) {
          if (c.a >= 0.99) return acc ? mix(acc, c) : c;
          acc = acc ? mix(acc, c) : c;
        }
      }
      return acc ? mix(acc, { r: 255, g: 255, b: 255, a: 1 }) : { r: 255, g: 255, b: 255, a: 1 };
    }
    function mix(top, bottom) { // composite `top` (alpha) over `bottom`
      const a = top.a;
      return { r: top.r * a + bottom.r * (1 - a), g: top.g * a + bottom.g * (1 - a), b: top.b * a + bottom.b * (1 - a), a: 1 };
    }
    function textContrast(el) {
      const fg = parseColor(cs(el).color), bg = effectiveBg(el);
      if (!fg || !bg) return null;
      return contrast(fg.a < 1 ? mix(fg, bg) : fg, bg);
    }
    function ownOpacity(el) {
      let o = 1;
      for (let n = el, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) o *= parseFloat(cs(n).opacity) || 0;
      return o;
    }

    function labelText(input) {
      let t = '';
      if (input.labels && input.labels.length) t = Array.from(input.labels).map(textOf).join(' ');
      if (!t) { const l = input.closest && input.closest('label'); if (l) t = textOf(l); }
      if (!t) t = input.getAttribute('aria-label') || '';
      if (!t && input.id) {
        const l = doc.querySelector('label[for="' + String(input.id).replace(/"/g, '\\"') + '"]');
        if (l) t = textOf(l);
      }
      if (!t && input.parentElement) t = textOf(input.parentElement);
      if (!t && input.nextElementSibling) t = textOf(input.nextElementSibling);
      return t.slice(0, 400);
    }

    function parseSeconds(nums, unitsText) {
      const n = nums.map(Number);
      if (/day/i.test(unitsText) && n.length === 4) return ((n[0] * 24 + n[1]) * 60 + n[2]) * 60 + n[3];
      if (n.length === 4) return ((n[0] * 24 + n[1]) * 60 + n[2]) * 60 + n[3];
      if (n.length === 3) return (n[0] * 60 + n[1]) * 60 + n[2];
      if (n.length === 2) return n[0] * 60 + n[1];
      return null;
    }

    // ---- main scan -----------------------------------------------------------------------------
    function scan() {
      const findings = [];
      const seen = new Set();
      const counts = {};
      function add(type, el, sev, title, detail, extra) {
        if (!el || opts.exclude && (el.closest(opts.exclude)||el.querySelector(opts.exclude))) return;
        const key = type + '|' + eid(el);
        if (seen.has(key)) return;
        counts[type] = (counts[type] || 0) + 1;
        if (counts[type] > MAX_PER_TYPE) return;
        seen.add(key);
        findings.push(Object.assign({ id: type + '-' + eid(el), type, severity: sev, title, detail, el }, extra || {}));
      }
      if (!doc || !doc.body) return { findings, score: 0 };

      // 1) Text-node rules ---------------------------------------------------------------------
      const timerCands = [];
      const regional=win.TrustLensRegional;
      const checkedBlocks=new WeakSet();
      const walker = doc.createTreeWalker(doc.body, 4, {
        acceptNode(n) {
          const p = n.parentElement;
          if (!p || opts.exclude && p.closest(opts.exclude) || SKIP_TAGS.has(p.tagName.toUpperCase())) return 2;
          const len = n.data.length;
          if (len < 4 || len > 600) return 2;
          return /\S/.test(n.data) ? 1 : 2;
        },
      });
      let node, visited = 0;
      while ((node = walker.nextNode()) && visited++ < 12000) {
        const t = norm(node.data);
        if (t.length < 4) continue;
        const p = node.parentElement;
        if(regional?.likely.test(t)){
          const block=p.closest('p,li,label,tr,section[role=note]')||p;
          if(!checkedBlocks.has(block)&&!block.closest('[hidden],[aria-hidden=true],[contenteditable],[role=textbox],textarea')&&
             !block.querySelector('[contenteditable],[role=textbox],textarea')&&isVisible(block)&&isVisible(p)){
            checkedBlocks.add(block);
            const words=block.innerText??block.textContent;
            for(const hit of regional.findings(words.length<=360?words:t)){
              add(hit.type,block,hit.severity,hit.title,hit.detail,{topic:hit.topic,lang:hit.lang,snippet:hit.snippet});
            }
          }
        }
        for (const rule of TEXT_RULES) {
          if (!rule.re.test(t)) continue;
          if (!isVisible(p)) break;
          // permission text is only worrying when it is a request, not a negation
          if (rule.type === 'permission_request' && /\b(?:do not|don'?t|never|won'?t|will not)\b[^.]{0,30}(?:access|read|collect)/i.test(t)) continue;
          add(rule.type, p, rule.sev, rule.title, rule.detail, { snippet: t.slice(0, 140) });
        }
        // clock-like text that sits next to urgency wording
        const tm = TIME_RE.exec(t);
        if (tm && (tm[3] !== undefined || URGENCY_NEAR.test(t) || URGENCY_NEAR.test(norm(p.parentElement ? p.parentElement.textContent : '').slice(0, 160)))) {
          if (isVisible(p) && !/\b(?:am|pm)\b/i.test(t) && !/\b(?:posted|updated|published|opens?|closes?|hours?|timing)\b/i.test(t)) {
            timerCands.push({ el: p, sig: tm[0].trim(), secs: parseSeconds(tm.slice(1).filter(Boolean), '') });
          }
        }
        // fine print
        if (t.length >= 40 && FINE_COST.test(t)) {
          const fs = parseFloat(cs(p).fontSize);
          if (fs && fs <= 10.5 && isVisible(p)) {
            add('fine_print', p, 2, 'Costs or conditions in tiny print',
              'Charges, renewal or cancellation terms are shown in very small text, which makes them easy to miss.', { snippet: t.slice(0, 140) });
          } else if (isVisible(p)) {
            const c = textContrast(p);
            if (c !== null && c < 2.2 && fs && fs <= 12.5) {
              add('fine_print', p, 2, 'Costs or conditions in faint text',
                'Charges or conditions are shown in pale, low-contrast text that is hard to read.', { snippet: t.slice(0, 140) });
            }
          }
        }
      }

      // 2) Timer elements (split digits) ------------------------------------------------------
      const accepted = [];
      doc.querySelectorAll('[class*="countdown" i],[class*="timer" i],[id*="countdown" i],[id*="timer" i],[class*="clock" i],[class*="time-left" i],[data-countdown],[data-timer]')
        .forEach((el, i) => {
          if (i > 60 || !isVisible(el) || accepted.some((a) => a.contains(el))) return;
          const txt = textOf(el);
          if (txt.length > 90) return;
          const nums = txt.match(/\d+/g) || [];
          if (nums.length < 2 || nums.length > 4 || nums.some((x) => Number(x) > 99)) return;
          accepted.push(el);
          timerCands.push({ el, sig: nums.join(':'), secs: parseSeconds(nums, txt) });
        });

      const now = Date.now();
      const doneTimerEls = new Set();
      for (const c of timerCands) {
        const context = (c.el.parentElement?.textContent || '').trim().slice(0, 120);
        if (/^(?:exercise|workout|practice|lesson) time remaining/i.test(context) && !/offer|sale|deal/i.test(context)) continue;
        if (doneTimerEls.has(c.el) || accepted.some((a) => a !== c.el && a.contains(c.el))) continue;
        doneTimerEls.add(c.el);
        let st = timerState.get(c.el);
        if (!st) {
          st = { sig: c.sig, first: now, changed: false, reset: false, idx: ++timerCounter };
          timerState.set(c.el, st);
          const key = 'timer:' + (win.location ? win.location.pathname : '') + ':' + st.idx;
          const prev = storage.get(key);
          if (prev && c.secs !== null) {
            const elapsed = (now - prev.t) / 1000;
            if (elapsed > 5 && elapsed < 3600 && c.secs > prev.s - elapsed + 4) st.reset = true;
          }
          if (c.secs !== null) storage.set(key, { s: c.secs, t: now });
        } else if (st.sig !== c.sig) {
          st.changed = true; st.sig = c.sig;
        }
        if (st.reset) {
          add('fake_timer', c.el, 3, 'Timer restarts when you reload',
            'This countdown showed MORE time left after a reload, so the deadline is likely fake and resets for you.');
        } else if (!st.changed && now - st.first > 2400) {
          add('fake_timer', c.el, 3, 'Countdown that never counts down',
            'This "timer" stayed frozen while you watched. It is probably decorative pressure, not a real deadline.');
        } else {
          add('countdown', c.el, 2, st.changed ? 'Live countdown timer' : 'Countdown timer',
            'A ticking clock adds pressure to decide fast. To test it, reload the page — if the time resets, it is fake.');
        }
      }

      // 3) Clickables: confirmshaming, hidden opt-outs, lopsided choices -------------------------
      const clickables = doc.querySelectorAll('a[href], button, [role="button"], input[type="submit"], input[type="button"]');
      let n = 0;
      for (const el of clickables) {
        if (n++ > 2500) break;
        const text = norm(el.tagName === 'INPUT' ? el.value : textOf(el));
        if (!text || text.length > 110) continue;

        if (CONFIRMSHAME.test(text)) {
          if (isVisible(el)) add('confirmshaming', el, 2, 'Guilt-trip wording on the "no" option',
            'The decline button is phrased to make you feel foolish or guilty for saying no ("No thanks, I hate saving money").', { snippet: text });
          continue;
        }
        if (!OPTOUT.test(text) || !isVisible(el)) continue;
        // Keyboard navigation shortcuts are not consent choices.
        if (/^skip (?:to (?:the )?(?:main )?(?:content|navigation|menu|footer)|navigation)\b/i.test(text)) continue;

        const s = cs(el);
        const fs = parseFloat(s.fontSize) || 14;
        const op = ownOpacity(el);
        const c = textContrast(el);
        const reasons = [];
        if (fs <= 11.5) reasons.push('tiny text');
        if (c !== null && c < 2.2) reasons.push('very low contrast');
        if (op <= 0.55) reasons.push('faded out');
        if (reasons.length) {
          add('hidden_optout', el, 3, 'Hard-to-see way to say "no"',
            'The opt-out is hard to see due to ' + reasons.join(' and ') + '. The accept path is made far easier to find.', { snippet: text });
          continue;
        }
        // lopsided: plain link vs a much bigger primary button nearby
        const r = el.getBoundingClientRect();
        const area = r.width * r.height;
        const plain = parseColor(s.backgroundColor) ? parseColor(s.backgroundColor).a === 0 : true;
        if (area > 0 && plain && (parseFloat(s.borderTopWidth) || 0) === 0) {
          let anc = el.parentElement;
          for (let d = 0; anc && d < 4; d++, anc = anc.parentElement) {
            const prim = Array.from(anc.querySelectorAll('button, input[type="submit"], a[class*="btn" i], a[class*="button" i], [role="button"]'))
              .find((b) => b !== el && !b.contains(el) && ACCEPTISH.test(norm(b.tagName === 'INPUT' ? b.value : textOf(b))));
            if (prim) {
              const pr = prim.getBoundingClientRect();
              if (pr.width * pr.height >= area * 4) {
                add('lopsided_choice', el, 1, 'Lopsided choice',
                  'The "yes" option is a big button while "no" is a small plain link. Compare both options before you click.', { snippet: text });
              }
              break;
            }
          }
        }
      }

      // 4) Checkboxes: pre-ticked add-ons / consent, bundled consent -------------------------------
      doc.querySelectorAll('input[type="checkbox"]').forEach((input, i) => {
        if (i > 200) return;
        const label = labelText(input);
        if (!label) return;
        const box = (input.closest && input.closest('label')) || input.parentElement || input;
        if (!(isVisible(input) || isVisible(box))) return;

        if (input.checked && !touched.has(input) && !BENIGN_CHECK.test(label)) {
          if (regional?.addon.test(label) || ADDON_LABEL.test(label) || RUPEE_PRICE.test(label) || CONSENT_LABEL.test(label)) {
            const strong = ADDON_STRONG.test(label);
            add('prechecked', box, strong ? 3 : 2, strong ? 'Pre-ticked box you did not choose' : 'Pre-ticked option',
              'This box was already ticked for you. Pre-selected add-ons, consent and sharing options are a classic way to slip in extras. Untick it if you do not want it.', { snippet: label.slice(0, 140) });
          }
        }
        if (TERMS_WORD.test(label) && MARKETING_WORD.test(label) && /\b(?:and|&|,)\b/i.test(label)) {
          add('bundled_consent', box, 2, 'One tick agrees to several things',
            'A single checkbox covers terms AND marketing/data-sharing. You should be able to consent to each separately.', { snippet: label.slice(0, 140) });
        }
      });

      // 5) Cookie / consent banners without an equal "reject" -------------------------------------
      const bannerSel = '[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[id*="gdpr" i],[role="dialog"],[aria-modal="true"]';
      const flaggedBanners = [];
      doc.querySelectorAll(bannerSel).forEach((el, i) => {
        if (i > 60 || flaggedBanners.some((b) => b.contains(el) || el.contains(b))) return;
        const txt = textOf(el);
        if (txt.length < 20 || txt.length > 1800 || !/cookie|consent|privacy/i.test(txt) || !isVisible(el)) return;
        const btns = Array.from(el.querySelectorAll('button, a[role="button"], [role="button"], input[type="button"], input[type="submit"], a[class*="btn" i], a[class*="button" i]'))
          .map((b) => norm(b.tagName === 'INPUT' ? b.value : textOf(b)));
        if (!btns.length) return;
        const hasAccept = btns.some((b) => /\b(accept|agree|allow|ok|got it|i understand|continue)\b/i.test(b));
        const hasReject = btns.some((b) => /\b(reject|decline|deny|refuse|necessary only|only (?:essential|necessary)|disagree|no,? thanks|essential only)\b/i.test(b));
        if (hasAccept && !hasReject) {
          flaggedBanners.push(el);
          const hasManage = btns.some((b) => /\b(manage|settings|preferences|customi[sz]e|options)\b/i.test(b));
          add('cookie_no_reject', el, 2, 'Cookie banner with no "Reject" button',
            'You can accept in one click, but declining is not offered up-front' + (hasManage ? ' (only a "manage settings" route)' : '') + '. Consent should be as easy to refuse as to give.');
        }
      });

      // ---- score ---------------------------------------------------------------------------------
      let sum = 0;
      for (const f of findings) sum += SEV_WEIGHT[f.severity];
      const score = Math.round(100 * (1 - Math.exp(-sum / 45)));
      findings.sort((a, b) => b.severity - a.severity);
      return { findings, score };
    }

    return { scan, markTouched: (el) => touched.add(el) };
  }

  return { create };
});
