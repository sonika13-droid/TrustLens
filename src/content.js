/*
 * TrustLens content script — orchestrates the DOM analyzer, the local policy engine,
 * on-page highlights, the risk chip/panel, and messages to the popup/background.
 * No page data is ever sent anywhere: the only network access is fetching the
 * site's OWN linked Terms/Privacy pages (via the background worker, no cookies).
 */
(() => {
  'use strict';
  if (window.top !== window || window.__trustlensLoaded) return;
  window.__trustlensLoaded = true;

  const Policy = window.TrustLensPolicy;
  const Dom = window.TrustLensDom;
  if (!Policy || !Dom) return;

  const I18n = window.TrustLensI18n;
  const DEFAULTS = { enabled: true, highlights: true, chip: true, autoPolicy: true, disabledHosts: [], lang: '', guard: true };
  const L = () => (I18n ? (settings.lang || I18n.detectLang()) : 'en');
  const tr = (k) => (I18n ? I18n.t(L(), k) : k);
  const domT = (f) => (I18n ? I18n.domTitle(L(), f.type, f.title) : f.title);
  const catOf = (f) => (I18n ? I18n.category(L(), f.category, { label: f.label, plain: f.plain }) : { label: f.label, plain: f.plain });
  const HOST = location.hostname;
  const SEV_NAME = { 1: 'low', 2: 'medium', 3: 'high' };
  const SEV_COLOR = { high: '#dc2626', medium: '#d97706', low: '#2563eb' };
  const GRADE_COLOR = { low: '#16a34a', moderate: '#d97706', high: '#dc2626', severe: '#7f1d1d' };

  let settings = Object.assign({}, DEFAULTS);
  let active = false;
  let analyzer = null;
  let overlay = null;
  let observer = null;
  let scanTimer = null;
  let scanCount = 0;
  let lastScan = 0;

  const state = {
    domFindings: [],
    domScore: 0,
    policy: { status: 'unchecked', sources: [], findings: [], score: null, grade: null },
  };

  // ------------------------------------------------------------------ tiny DOM helper (no innerHTML)
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'class') el.className = attrs[k];
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }

  // ------------------------------------------------------------------ settings
  function hostDisabled() { return (settings.disabledHosts || []).includes(HOST); }

  function loadSettings() {
    return new Promise((resolve) => {
      try { chrome.storage.local.get(DEFAULTS, (v) => resolve(Object.assign({}, DEFAULTS, v || {}))); }
      catch (e) { resolve(Object.assign({}, DEFAULTS)); }
    });
  }

  // ------------------------------------------------------------------ scoring
  function pageScore() {
    const d = state.domScore / 100, p = state.policy.score / 100;
    return Math.round(100 * (1 - (1 - d) * (1 - p)));
  }
  function currentGrade() { return Policy.gradeOf(pageScore()); }

  function serializable() {
    return {
      active, host: HOST, url: location.href, settings,
      domFindings: state.domFindings.map(({ el, ...rest }) => rest),
      domScore: state.domScore,
      policy: state.policy,
      pageScore: pageScore(),
      grade: currentGrade(),
    };
  }

  function updateBadge() {
    if (!active) return;
    const count = state.domFindings.length + state.policy.findings.length;
    try { chrome.runtime.sendMessage({ type: 'tl:badge', count, level: currentGrade().key }); } catch (e) { /* ext reloaded */ }
  }

  // ------------------------------------------------------------------ overlay (shadow DOM)
  function createOverlay() {
    const host = document.createElement('trustlens-root');
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
      .box{position:fixed;border:2px dashed var(--c);background:color-mix(in srgb,var(--c) 8%,transparent);border-radius:4px;pointer-events:none;display:none}
      .box.pulse{animation:pulse .7s ease-in-out 3}
      @keyframes pulse{50%{background:color-mix(in srgb,var(--c) 35%,transparent)}}
      .chip{position:absolute;left:-2px;top:0;transform:translateY(-100%);max-width:260px;background:var(--c);color:#fff;font-size:11px;line-height:1;
        padding:4px 7px;border-radius:5px 5px 0 0;white-space:nowrap;overflow:visible;pointer-events:auto;cursor:help}
      .chip.in{transform:none;border-radius:0 0 5px 0;left:-2px;top:-2px}
      .tip{display:none;position:absolute;left:0;top:100%;width:280px;white-space:normal;background:#111827;color:#f9fafb;font-size:12px;line-height:1.4;
        padding:9px 11px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:3}
      .chip.flip .tip{left:auto;right:0}
      .chip:hover .tip{display:block}
      .tip b{display:block;margin-bottom:3px;font-size:12.5px}
      .tip i{display:block;margin-top:6px;color:#9ca3af;font-style:normal;font-size:11px}
      .fab{position:fixed;right:16px;bottom:16px;pointer-events:auto;border:0;border-radius:999px;padding:9px 14px 9px 11px;color:#fff;font-size:13px;font-weight:600;
        cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3);display:flex;gap:7px;align-items:center}
      .fab small{font-weight:500;opacity:.9}
      .panel{position:fixed;right:16px;bottom:64px;width:min(360px,calc(100vw - 32px));max-height:min(520px,70vh);overflow:auto;pointer-events:auto;background:#fff;color:#111827;
        border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.35);font-size:13px;line-height:1.45}
      .panel header{padding:14px 16px;color:#fff;border-radius:14px 14px 0 0;display:flex;justify-content:space-between;align-items:center;gap:8px}
      .panel header strong{font-size:15px}
      .panel h4{margin:0;padding:12px 16px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6b7280}
      .item{padding:8px 16px;border-top:1px solid #f3f4f6;display:flex;gap:9px}
      .dot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px}
      .item p{margin:2px 0;color:#4b5563}
      .item q{display:block;margin:4px 0 2px;color:#6b7280;font-size:12px;border-left:3px solid #e5e7eb;padding-left:8px;quotes:none}
      .item button,.foot button{font:inherit;font-size:12px;border:1px solid #d1d5db;background:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;color:#111827}
      .foot{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #f3f4f6;flex-wrap:wrap}
      .muted{padding:10px 16px;color:#6b7280}
      .veil{position:fixed;inset:0;background:rgba(15,23,42,.62);pointer-events:auto;display:grid;place-items:center;padding:16px}
      .dlg{background:#fff;color:#111827;border-radius:16px;max-width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px);width:100%;box-shadow:0 20px 60px rgba(0,0,0,.45);overflow:auto;font-size:14px;line-height:1.5}
      .dlg h2{margin:0;padding:16px 20px;background:#b91c1c;color:#fff;font-size:18px}
      .dlg .body{padding:14px 20px}.dlg ul{margin:8px 0;padding-left:20px}.dlg li{margin:5px 0}
      .dlg .acts{display:flex;gap:10px;justify-content:flex-end;padding:0 20px 18px;flex-wrap:wrap}
      .dlg button{font:inherit;font-weight:600;border-radius:9px;padding:9px 14px;cursor:pointer;border:1px solid #d1d5db;background:#fff;color:#111827}
      .dlg button.go{background:#111827;color:#fff;border-color:#111827}.dlg button:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
      @media (prefers-color-scheme:dark){.panel{background:#1f2937;color:#f3f4f6}.item{border-color:#374151}.item p{color:#d1d5db}.item q{color:#9ca3af;border-color:#4b5563}
        .item button,.foot button{background:#374151;color:#f3f4f6;border-color:#4b5563}.foot{border-color:#374151}.panel h4{color:#9ca3af}}
    `;
    const layer = h('div');
    const fabHolder = h('div');
    shadow.append(style, layer, fabHolder);
    document.documentElement.appendChild(host);

    const boxes = new Map(); // id -> {box, chip, el, finding}
    let raf = 0;
    let panelOpen = false;
    let panelEl = null;

    function position() {
      raf = 0;
      const vw = innerWidth, vh = innerHeight;
      for (const b of boxes.values()) {
        const r = b.el.isConnected ? b.el.getBoundingClientRect() : null;
        if (!r || (r.width < 2 && r.height < 2) || r.bottom < -40 || r.top > vh + 40 || r.right < -40 || r.left > vw + 40) { b.box.style.display = 'none'; continue; }
        b.box.style.display = 'block';
        b.box.style.left = r.left - 2 + 'px';
        b.box.style.top = r.top - 2 + 'px';
        b.box.style.width = r.width + 4 + 'px';
        b.box.style.height = r.height + 4 + 'px';
        b.chip.classList.toggle('in', r.top < 22);
        b.chip.classList.toggle('flip', r.left > vw - 300);
      }
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(position); }
    addEventListener('scroll', schedule, { capture: true, passive: true });
    addEventListener('resize', schedule, { passive: true });

    function renderBoxes() {
      const want = new Set();
      if (settings.highlights) {
        for (const f of state.domFindings) {
          want.add(f.id);
          let b = boxes.get(f.id);
          const sev = SEV_NAME[f.severity];
          if (!b) {
            const chip = h('div', { class: 'chip' }, '⚠ ' + (domT(f).length > 34 ? domT(f).slice(0, 33) + '…' : domT(f)),
              h('div', { class: 'tip' }, h('b', {}, domT(f)), f.detail, f.snippet ? h('i', {}, '“' + f.snippet + '”') : null));
            const box = h('div', { class: 'box' }, chip);
            layer.appendChild(box);
            b = { box, chip, el: f.el, finding: f };
            boxes.set(f.id, b);
          }
          b.el = f.el;
          b.box.style.setProperty('--c', SEV_COLOR[sev]);
          b.chip.style.setProperty('--c', SEV_COLOR[sev]);
          b.chip.style.background = SEV_COLOR[sev];
        }
      }
      for (const [id, b] of boxes) if (!want.has(id)) { b.box.remove(); boxes.delete(id); }
      schedule();
    }

    function focusFinding(id) {
      const f = state.domFindings.find((x) => x.id === id);
      if (!f || !f.el || !f.el.isConnected) return false;
      f.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const b = boxes.get(id);
      if (b) { b.box.classList.remove('pulse'); void b.box.offsetWidth; b.box.classList.add('pulse'); }
      setTimeout(schedule, 400); setTimeout(schedule, 900);
      return true;
    }

    function renderFab() {
      fabHolder.textContent = '';
      panelEl = null;
      if (!settings.chip) return;
      const g = currentGrade();
      const count = state.domFindings.length + state.policy.findings.length;
      const fab = h('button', { class: 'fab', title: 'TrustLens page audit', onclick: () => { panelOpen = !panelOpen; renderFab(); } },
        '🛡️ ', h('span', {}, tr('risk') + ' ' + pageScore()), h('small', {}, count ? count + ' ' + tr('flags') : tr('clean')));
      fab.style.background = GRADE_COLOR[g.key];
      fabHolder.appendChild(fab);
      if (panelOpen) { panelEl = buildPanel(g); fabHolder.appendChild(panelEl); }
    }

    function buildPanel(g) {
      const head = h('header', {}, h('strong', {}, g.label + ' • ' + pageScore() + '/100'),
        h('button', { onclick: () => { panelOpen = false; renderFab(); }, style: 'background:transparent;color:#fff;border:0;font-size:18px;cursor:pointer' }, '×'));
      head.style.background = GRADE_COLOR[g.key];
      const panel = h('div', { class: 'panel' }, head);

      panel.appendChild(h('h4', {}, tr('domHeading') + ' (' + state.domFindings.length + ')'));
      if (!state.domFindings.length) panel.appendChild(h('div', { class: 'muted' }, tr('noDom')));
      for (const f of state.domFindings) {
        panel.appendChild(h('div', { class: 'item' },
          h('span', { class: 'dot', style: 'background:' + SEV_COLOR[SEV_NAME[f.severity]] }),
          h('div', {}, h('strong', {}, domT(f)), h('p', {}, f.detail),
            h('button', { onclick: () => focusFinding(f.id) }, tr('showOnPage')))));
      }

      const ps = state.policy;
      panel.appendChild(h('h4', {}, tr('polHeading') + ' (' + ps.findings.length + ')'));
      if (ps.status === 'loading') panel.appendChild(h('div', { class: 'muted' }, 'Reading policy text locally…'));
      else if (ps.status === 'failed' || ps.status === 'partial') panel.appendChild(h('div', {}, ps.status === 'failed' ? 'Policy unavailable' : 'Policy unavailable in part'));
      else if (!ps.sources.length) panel.appendChild(h('div', { class: 'muted' }, 'No policy text analysed yet.'));
      if (ps.sources.some((x) => !x.error)) panel.appendChild(h('div', { class: 'muted' }, tr('caveat')));
      if (ps.status === 'completed' && !ps.findings.length) panel.appendChild(h('p', {}, tr('noPol')));
      for (const s of ps.sources) if (s.error) panel.appendChild(h('div', { class: 'muted' }, s.label + ': ' + s.error));
      for (const f of ps.findings.slice(0, 12)) {
        const btn = f.sourceId === 'page' && hlRanges.has(f.key)
          ? h('button', { onclick: () => scrollToClause(f.key) }, tr('showInText')) : null;
        panel.appendChild(h('div', { class: 'item' },
          h('span', { class: 'dot', style: 'background:' + SEV_COLOR[f.severity] }),
          h('div', {}, h('strong', {}, catOf(f).label), h('p', {}, catOf(f).plain), h('q', {}, f.matched), h('p', {}, f.excerpt),
            h('p', {}, h('em', {}, '→ ' + f.tip)), btn)));
      }
      if (ps.findings.length > 12) panel.appendChild(h('div', { class: 'muted' }, '+' + (ps.findings.length - 12) + ' more in the extension popup'));

      panel.appendChild(h('div', { class: 'foot' },
        h('button', { onclick: () => runScan(true) }, tr('rescan')),
        h('button', { onclick: () => runPolicy(true) }, tr('readPolicy'))));
      return panel;
    }

    function showGuard(reasons, onGo, trigger) {
      const veil = h('div', { class: 'veil' });
      const close = () => { veil.remove(); removeEventListener('keydown', onKey, true); if (trigger.isConnected) trigger.focus(); };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.stopPropagation(); close(); }
        if (e.key === 'Tab') {
          e.preventDefault();
          (shadow.activeElement === back ? go : back).focus();
        }
      };
      const back = h('button', { onclick: close }, tr('guardBack'));
      const go = h('button', { class: 'go', onclick: () => { close(); onGo(); } }, tr('guardGo'));
      veil.append(h('div', { class: 'dlg', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': tr('guardTitle'), 'aria-describedby': 'guard-details' },
        h('h2', {}, '\u26A0 ' + tr('guardTitle')),
        h('div', { class: 'body', id: 'guard-details' }, h('p', {}, tr('guardBody')), h('ul', {}, reasons.map((r) => h('li', {}, r)))),
        h('div', { class: 'acts' }, back, go)));
      layer.appendChild(veil);
      addEventListener('keydown', onKey, true);
      back.focus();
    }

    return {
      showGuard,
      render() { renderBoxes(); renderFab(); },
      focusFinding,
      destroy() { removeEventListener('scroll', schedule, true); removeEventListener('resize', schedule); host.remove(); boxes.clear(); },
    };
  }

  // ------------------------------------------------------------------ text extraction
  const BLOCK = new Set(['P', 'LI', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TR', 'TD', 'TH', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'DD', 'DT', 'UL', 'OL', 'TABLE', 'MAIN', 'BODY', 'PRE', 'ASIDE', 'FOOTER', 'HEADER']);
  const EXCLUDE = 'script,style,noscript,svg,nav,header,footer,aside,form,button,select,textarea,iframe,[role="navigation"],[aria-hidden="true"]';

  function blockOf(n) { let e = n.parentElement; while (e && !BLOCK.has(e.tagName)) e = e.parentElement; return e; }

  /** Flatten visible text to one string, remembering which text node covers which range. */
  function flatten(rootEl, checkVisible) {
    const w = rootEl.ownerDocument.createTreeWalker(rootEl, 4, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest(EXCLUDE)) return 2;
        return n.data.trim() ? 1 : 2;
      },
    });
    let text = '', segs = [], lastBlock = null, node, count = 0;
    const visCache = new WeakMap();
    while ((node = w.nextNode()) && count++ < 40000) {
      const p = node.parentElement;
      if (checkVisible) {
        let v = visCache.get(p);
        if (v === undefined) { v = p.checkVisibility ? p.checkVisibility() : p.offsetParent !== null; visCache.set(p, v); }
        if (!v) continue;
      }
      const b = blockOf(node);
      if (text && b !== lastBlock) text += '\n';
      else if (text && !/\s$/.test(text) && !/^\s/.test(node.data)) text += ' ';
      segs.push({ node, start: text.length, len: node.data.length });
      text += node.data;
      lastBlock = b;
    }
    return { text, segs };
  }

  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll(EXCLUDE).forEach((e) => e.remove());
    return flatten(doc.body || doc.documentElement, false).text;
  }

  // ------------------------------------------------------------------ policy discovery
  const POLICY_LINK = /\b(terms|conditions|t\s?&\s?c|privacy|policy|policies|user agreement|eula|tos|legal|loan agreement|key facts?|kfs)\b/i;
  const CONSENT_RE = /\b(?:i|we)\s+(?:hereby\s+)?(?:agree|accept|consent|authori[sz]e|allow|confirm)\b|\bby\s+(?:clicking|continuing|signing|registering|proceeding|tapping|submitting)\b/i;

  function findPolicyLinks() {
    const out = [], seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      const label = (a.textContent || '').trim().slice(0, 80);
      const href = a.getAttribute('href') || '';
      if (!/^(https?:|\/|\.|[a-z0-9_-]+(\/|\.|$))/i.test(href) || /^(mailto|tel|javascript|#)/i.test(href)) continue;
      if (!(POLICY_LINK.test(label) || /\/(terms|privacy|policy|conditions|legal|tos|kfs)\b/i.test(href))) continue;
      let u;
      try { u = new URL(href, location.href); } catch (e) { continue; }
      if (!/^https?:$/.test(u.protocol)) continue;
      u.hash = '';
      if (u.href === location.href.split('#')[0] || seen.has(u.href)) continue;
      seen.add(u.href);
      out.push({ url: u.href, label: label || u.pathname });
    }
    // keep a spread: prefer privacy + terms first
    out.sort((a, b) => score(b) - score(a));
    function score(l) { return (/privacy/i.test(l.label + l.url) ? 2 : 0) + (/terms|condition|agreement/i.test(l.label + l.url) ? 2 : 0) + (/\/(terms|privacy)/i.test(l.url) ? 1 : 0); }
    return out.slice(0, 3);
  }

  function consentText() {
    const bits = [];
    const els = document.querySelectorAll('label, p, span, small, li, div, td');
    for (const el of els) {
      if (bits.length >= 14) break;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 25 || t.length > 700 || !CONSENT_RE.test(t)) continue;
      if (Array.from(el.children).some((c) => (c.textContent || '').length > 25 && CONSENT_RE.test(c.textContent))) continue; // keep leaf-most
      if (!el.checkVisibility || el.checkVisibility()) bits.push(t);
    }
    return bits.join('\n');
  }

  function hasConsentContext() {
    if (consentText()) return true;
    if (/\/(sign-?up|register|checkout|payment|cart|loan|apply|kyc|onboard)/i.test(location.pathname)) return true;
    return !!document.querySelector('input[type="password"], input[autocomplete^="cc-"]');
  }

  function isPolicyPage(flatLen) {
    const hay = location.pathname + ' ' + document.title + ' ' + ((document.querySelector('h1') || {}).textContent || '');
    return /terms|privacy|policy|policies|conditions|agreement|eula|\btos\b|disclaimer|legal/i.test(hay) && flatLen >= 2500;
  }

  // ------------------------------------------------------------------ policy highlights (CSS Custom Highlight API)
  const hlRanges = new Map(); // key -> Range
  function clearHighlights() {
    hlRanges.clear();
    try { ['tl-high', 'tl-medium', 'tl-low'].forEach((n) => CSS.highlights.delete(n)); } catch (e) { /* unsupported */ }
    const st = document.getElementById('trustlens-hl');
    if (st) st.remove();
  }
  function applyHighlights(findings, flat) {
    clearHighlights();
    if (!settings.highlights || !window.CSS || !CSS.highlights || typeof Highlight === 'undefined') return;
    const groups = { high: [], medium: [], low: [] };
    const find = (idx) => { // binary search for the segment containing idx
      let lo = 0, hi = flat.segs.length - 1;
      while (lo <= hi) { const m = (lo + hi) >> 1, s = flat.segs[m]; if (idx < s.start) hi = m - 1; else if (idx >= s.start + s.len) lo = m + 1; else return s; }
      return flat.segs[Math.min(Math.max(lo, 0), flat.segs.length - 1)];
    };
    for (const f of findings) {
      try {
        const a = find(f.start), b = find(Math.max(f.start, f.end - 1));
        const r = new Range();
        r.setStart(a.node, Math.min(Math.max(f.start - a.start, 0), a.len));
        r.setEnd(b.node, Math.min(Math.max(f.end - b.start, 0), b.len));
        groups[f.severity].push(r);
        hlRanges.set(f.key, r);
      } catch (e) { /* node changed */ }
    }
    const style = document.createElement('style');
    style.id = 'trustlens-hl';
    style.textContent = '::highlight(tl-high){background-color:rgba(220,38,38,.28);text-decoration:underline wavy #dc2626}' +
      '::highlight(tl-medium){background-color:rgba(245,158,11,.30)}::highlight(tl-low){background-color:rgba(37,99,235,.16)}';
    (document.head || document.documentElement).appendChild(style);
    for (const sev of Object.keys(groups)) if (groups[sev].length) CSS.highlights.set('tl-' + sev, new Highlight(...groups[sev]));
  }
  function scrollToClause(key) {
    const r = hlRanges.get(key);
    if (!r) return;
    const rect = r.getBoundingClientRect();
    scrollTo({ top: rect.top + scrollY - innerHeight / 3, behavior: 'smooth' });
  }

  // ------------------------------------------------------------------ policy pipeline
  function bgFetch(url) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: 'tl:fetchText', url }, (res) => resolve(res || { ok: false, error: 'No response from extension' }));
      } catch (e) { resolve({ ok: false, error: 'Extension was reloaded — refresh the page' }); }
    });
  }

  let policyRun = 0;
  async function runPolicy(force) {
    if (!active) return;
    const run = ++policyRun;
    state.policy = { status: 'loading', sources: [], findings: [], score: null, grade: null };
    overlay && overlay.render();

    const sources = [];
    const results = [];
    let pageFlat = null;

    // 1. this page, if it is itself a policy / terms page
    const flat = flatten(document.body, true);
    if (isPolicyPage(flat.text.length)) {
      pageFlat = flat;
      results.push({ id: 'page', label: 'This page', url: location.href, res: Policy.analyze(flat.text), chars: flat.text.length });
    }
    // 2. consent text shown inline near checkboxes / buttons
    const inline = consentText();
    if (inline && !pageFlat) results.push({ id: 'consent', label: 'Consent text on this page', url: location.href, res: Policy.analyze(inline), chars: inline.length });

    // 3. linked policies (only when it looks like a consent moment, or the user asked)
    if (!pageFlat && (force || (settings.autoPolicy && hasConsentContext()))) {
      const links = findPolicyLinks();
      await Promise.all(links.map(async (l, i) => {
        const r = await bgFetch(l.url);
        if (run !== policyRun) return;
        if (!r.ok) { sources.push({ id: 'link' + i, label: l.label, url: l.url, error: r.error || 'Could not fetch' }); return; }
        const text = r.pdf ? r.text : htmlToText(r.text);
        if (!r.pdf && text.length < 400) { sources.push({ id: 'link' + i, label: l.label, url: l.url, error: 'Page text not readable (it may load dynamically). Open it and use the popup’s paste box.' }); return; }
        results.push({ id: 'link' + i, label: l.label, url: l.url, res: Policy.analyze(text), chars: text.length });
      }));
    }
    if (run !== policyRun) return;

    const findings = [];
    for (const r of results) {
      sources.push({ id: r.id, label: r.label, url: r.url, chars: r.chars, score: r.res.score, grade: r.res.grade, stats: r.res.stats });
      r.res.findings.forEach((f, i) => findings.push(Object.assign({}, f, { sourceId: r.id, sourceLabel: r.label, key: r.id + ':' + i })));
    }
    // de-duplicate identical clauses seen in several documents
    const uniq = []; const seenEx = new Set();
    for (const f of findings) { const k = f.category + '|' + f.excerpt.slice(0, 80); if (!seenEx.has(k)) { seenEx.add(k); uniq.push(f); } }
    uniq.sort((a, b) => ({ high: 3, medium: 2, low: 1 }[b.severity] - { high: 3, medium: 2, low: 1 }[a.severity]) || b.probability - a.probability);

    const score = uniq.length ? Policy.scoreFindings(uniq) : 0;
    const status = sources.some(x => x.error) ? (results.length ? 'partial' : 'failed')
      : results.length ? 'completed' : force ? 'failed' : 'unchecked';
    state.policy = { status, sources, findings: uniq, score: status === 'completed' ? score : null,
      grade: status === 'completed' ? Policy.gradeOf(score) : null };
    if (pageFlat) applyHighlights(uniq.filter((f) => f.sourceId === 'page'), pageFlat); else clearHighlights();
    overlay && overlay.render();
    updateBadge();
  }

  // ------------------------------------------------------------------ DOM scan loop
  let previousConsent = '';
  function runScan(manual) {
    if (!active) return;
    lastScan = Date.now();
    scanCount++;
    const res = analyzer.scan();
    state.domFindings = res.findings.map((f) => f); // keep `el`
    state.domScore = res.score;
    overlay.render();
    updateBadge();
    const current = JSON.stringify([consentText(), findPolicyLinks().map(l => l.url)]);
    if (manual || (previousConsent && current !== previousConsent)) runPolicy(false);
    previousConsent = current;
  }
  function scheduleScan(delay) {
    if (!active) return;
    clearTimeout(scanTimer);
    const gap = Math.min(15000, 1500 * (1 + scanCount / 5));
    const wait = Math.max(delay || 800, lastScan + gap - Date.now());
    scanTimer = setTimeout(() => runScan(false), wait);
  }

  // ------------------------------------------------------------------ pre-agree guard
  const COMMIT = /\b(i agree|agree|accept|apply|get (?:money|loan|cash)|continue|proceed|submit|pay|confirm|sign ?up|register|subscribe|borrow|check ?out|place order)\b/i;
  // Only the synthetic replay bypasses the trusted-click guard.
  function guardAll() { // every distinct high-severity reason, most important first
    const out = [], seen = new Set();
    const push = (label) => { if (label && !seen.has(label)) { seen.add(label); out.push(label); } };
    for (const f of state.domFindings) if (f.severity === 3) push(domT(f));
    for (const f of state.policy.findings) if (f.severity === 'high') push(catOf(f).label);
    return out;
  }
  function onGuardClick(e) {
    if (!active || !settings.guard || !e.isTrusted || !overlay) return;
    const el = e.target && e.target.closest && e.target.closest('button, a[href], input[type="submit"], input[type="button"], [role="button"]');
    if (!el || el.tagName === 'TRUSTLENS-ROOT') return;
    const label = (el.tagName === 'INPUT' ? el.value : el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!label || label.length > 60 || !COMMIT.test(label) || /cookie|consent preferences/i.test(label)) return;
    if (el.closest('[id*="cookie" i],[class*="cookie" i],[class*="consent" i]')) return;
    if (pageScore() < 50) return;
    const all = guardAll();
    if (!all.length) return;
    const reasons = all.slice(0, 5);
    e.preventDefault();
    e.stopImmediatePropagation();
    if (all.length > reasons.length) reasons.push(tr('guardMore').replace('{n}', String(all.length - reasons.length)));
    const signature = () => JSON.stringify([el.value, el.textContent, el.href, guardAll(),
      state.domFindings.map(f => [f.type, f.severity, f.evidence]),
      state.policy.findings.map(f => [f.category, f.excerpt])]);
    const original = signature();
    let consumed = false;
    overlay.showGuard(reasons, () => {
      if (consumed) return;
      consumed = true;
      if (el.isConnected && original === signature()) el.click();
    }, el);
  }

  // ------------------------------------------------------------------ lifecycle
  function start() {
    if (active) return;
    active = true;
    analyzer = Dom.create();
    overlay = createOverlay();
    document.addEventListener('click', onGuardClick, true);
    document.addEventListener('change', (e) => { if (e.isTrusted && e.target && e.target.type === 'checkbox') analyzer.markTouched(e.target); }, true);
    observer = new MutationObserver(() => scheduleScan(900));
    observer.observe(document.body, { childList: true, subtree: true });
    runScan(false);
    setTimeout(() => runScan(false), 2800); // lets us judge whether timers really tick
    runPolicy(false);
  }
  function stop() {
    if (!active) return;
    active = false;
    clearTimeout(scanTimer);
    if (observer) observer.disconnect();
    document.removeEventListener('click', onGuardClick, true);
    if (overlay) overlay.destroy();
    clearHighlights();
    overlay = null;
    try { chrome.runtime.sendMessage({ type: 'tl:badge', count: 0, level: 'low' }); } catch (e) { /* ignore */ }
  }
  function applySettings() { (settings.enabled && !hostDisabled()) ? start() : stop(); if (active) { overlay.render(); } }

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const k in changes) settings[k] = changes[k].newValue;
      const wasHL = settings.highlights;
      applySettings();
      if (active) { runScan(false); if (!wasHL) clearHighlights(); }
    });
    chrome.runtime.onMessage.addListener((msg, _s, send) => {
      if (!msg || typeof msg.type !== 'string' || !msg.type.startsWith('tl:')) return false;
      switch (msg.type) {
        case 'tl:getState': send(serializable()); return false;
        case 'tl:rescan': runScan(false); send(serializable()); return false;
        case 'tl:policy': runPolicy(true).then(() => send(serializable())); return true;
        case 'tl:focus':
          if (msg.kind === 'clause') scrollToClause(msg.id); else overlay && overlay.focusFinding(msg.id);
          send({ ok: true }); return false;
        default: return false;
      }
    });
  } catch (e) { /* not in extension context */ }

  loadSettings().then((s) => {
    settings = s;
    const go = () => applySettings();
    if (document.readyState === 'complete') setTimeout(go, 400);
    else addEventListener('load', () => setTimeout(go, 400), { once: true });
  });
})();
