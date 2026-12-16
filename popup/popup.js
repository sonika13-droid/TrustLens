/* TrustLens popup — talks to the content script in the active tab. Renders with textContent only. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const I18n = window.TrustLensI18n;
  const SEV = { 1: 'low', 2: 'medium', 3: 'high', low: 'low', medium: 'medium', high: 'high' };
  const COLOR = { high: '#dc2626', medium: '#d97706', low: '#2563eb' };
  const GRADE = { low: '#16a34a', moderate: '#d97706', high: '#dc2626', severe: '#7f1d1d' };
  const DEFAULTS = { enabled: true, highlights: true, chip: true, autoPolicy: true, disabledHosts: [], lang: '', guard: true, server: 'http://localhost:8787' };
  let tabId = null, host = '', settings = Object.assign({}, DEFAULTS), lastState = null;
  const L = () => settings.lang || I18n.detectLang();
  const t = (k) => I18n.t(L(), k);

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'style') el.style.cssText = attrs[k];
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }
  const send = (msg) => new Promise((res) => {
    if (tabId == null) return res(null);
    chrome.tabs.sendMessage(tabId, msg, (r) => { void chrome.runtime.lastError; res(r || null); });
  });

  // ---- i18n of static markup
  function applyI18n() {
    document.documentElement.lang = L();
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }

  // ---- tabs
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    for (const n of ['page', 'paste', 'settings']) $('tab-' + n).hidden = n !== b.dataset.tab;
  }));

  // ---- rendering
  function setGauge(score, key, sub) {
    const ring = $('ring');
    ring.style.setProperty('--p', score);
    ring.style.setProperty('--c', GRADE[key]);
    $('score').textContent = score;
    $('gradeLabel').textContent = I18n.grade(L(), key);
    $('gradeLabel').style.color = GRADE[key];
    $('gradeSub').textContent = sub || '';
  }
  function domItem(f) {
    return h('div', { class: 'item' }, h('span', { class: 'dot', style: 'background:' + COLOR[SEV[f.severity]] }),
      h('div', {}, h('strong', {}, I18n.domTitle(L(), f.type, f.title)), h('p', {}, f.detail),
        f.snippet ? h('q', {}, f.snippet) : null,
        h('button', { onclick: () => send({ type: 'tl:focus', id: f.id }) }, t('showOnPage'))));
  }
  function clauseItem(f, canShow) {
    const c = I18n.category(L(), f.category, { label: f.label, plain: f.plain });
    return h('div', { class: 'item' }, h('span', { class: 'dot', style: 'background:' + COLOR[f.severity] }),
      h('div', {}, h('strong', {}, c.label + ' '), h('span', { class: 'sub' }, '(' + f.severity + ')'),
        h('p', {}, c.plain), h('q', {}, f.matched), h('p', {}, f.excerpt), h('div', { class: 'tipline' }, '→ ' + f.tip),
        canShow ? h('button', { onclick: () => send({ type: 'tl:focus', kind: 'clause', id: f.key }) }, t('showInText')) : null));
  }
  function fill(el, nodes, emptyText) {
    el.textContent = '';
    if (!nodes.length) el.append(h('div', { class: 'empty' }, emptyText));
    else nodes.forEach((n) => el.append(n));
  }

  function render(s) {
    lastState = s;
    if (!s) {
      $('gauge').hidden = true; $('notice').hidden = false;
      $('notice').textContent = 'TrustLens cannot run on this page (browser pages, the Web Store, or tabs opened before install — try reloading the tab). You can still use "Paste text".';
      updateShare(); return;
    }
    $('gauge').hidden = false; $('notice').hidden = true;
    if (!s.active) {
      setGauge(0, 'low', 'TrustLens is switched off for this site.');
      fill($('domList'), [], '—'); fill($('polList'), [], '—');
      $('domCount').textContent = '0'; $('polCount').textContent = '0'; $('polSources').textContent = '';
      updateShare(); return;
    }
    const total = s.domFindings.length + s.policy.findings.length;
    setGauge(s.pageScore, s.grade.key, total ? total + ' ' + t('worthLook') : t('nothingFound'));
    $('domCount').textContent = s.domFindings.length;
    fill($('domList'), s.domFindings.map(domItem), t('noDom'));
    $('polCount').textContent = s.policy.findings.length;
    const src = $('polSources'); src.textContent = '';
    if (s.policy.status === 'loading') src.append(h('div', {}, t('reading')));
    else src.append(h('div', {}, ({ unchecked: 'Policy unchecked', failed: 'Policy unavailable', partial: 'Policy unavailable in part', completed: 'Policy check completed' })[s.policy.status]));
    for (const x of s.policy.sources) {
      src.append(h('div', {}, x.error ? '⚠ ' + x.label + ': ' + x.error
        : '✓ ' + x.label + ' — ' + x.stats.words.toLocaleString() + ' words (~' + x.stats.readingMinutes + ' min), ' + x.score + '/100'));
    }
    if (s.policy.sources.some((x) => !x.error)) src.append(h('div', { class: 'notice' }, t('caveat')));
    fill($('polList'), s.policy.findings.map((f) => clauseItem(f, f.sourceId === 'page')),
      s.policy.status === 'completed' ? t('noPol') : s.policy.status !== 'unchecked' ? '' : 'On sign-up/checkout pages policies are read automatically; otherwise press "' + t('readPolicy') + '".');
    updateShare();
  }
  async function refresh() { render(await send({ type: 'tl:getState' })); }

  // ---- anonymous report (opt-in, previewed) --------------------------------------------------
  const HOST_OK = /^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+$/;
  function buildPayload(s) {
    if (!s || !s.active) return null;
    const bare = (s.host || '').toLowerCase().replace(/^www\./, '');
    if (!HOST_OK.test(bare)) return null;
    const patterns = {};
    for (const f of s.domFindings) patterns[f.type] = Math.min(50, (patterns[f.type] || 0) + 1);
    const categories = [...new Set(s.policy.findings.map((f) => f.category))];
    if (!Object.keys(patterns).length && !categories.length) return null;
    return { host: bare, patterns, categories, domScore: s.domScore, ...(s.policy.status === 'completed' && Number.isFinite(s.policy.score) ? { policyScore: s.policy.score } : {}), v: chrome.runtime.getManifest().version };
  }
  function updateShare() { /* Reporting disabled throughout the workshop. */ }

  // ---- complaint drafting (local only) ---------------------------------------------------------
  function buildComplaint(s) {
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const lines = ['To,', 'The Officer, National Consumer Helpline / Concerned Authority', '',
      'Subject: Complaint about deceptive design and unfair terms on ' + (s ? s.host : '[website/app]'), '',
      'Respectfully,', '',
      'On ' + date + ' I visited ' + (s ? s.url : '[link]') + ' and observed the following. They were detected with an automated tool (TrustLens) and I have checked them on the page myself.', ''];
    if (s && s.domFindings.length) {
      lines.push('A. Deceptive interface practices:');
      const seen = new Set();
      for (const f of s.domFindings) { const k = f.type + f.snippet; if (seen.has(k)) continue; seen.add(k); lines.push('  - ' + f.title + (f.snippet ? ': "' + f.snippet + '"' : '')); }
      lines.push('');
    }
    if (s && s.policy.findings.length) {
      lines.push('B. Terms / privacy clauses that appear unfair or risky:');
      for (const f of s.policy.findings.slice(0, 8)) lines.push('  - ' + f.label + ': "' + f.excerpt + '"');
      lines.push('');
    }
    lines.push('I request you to examine these practices under the applicable consumer-protection and data-protection rules (including the Guidelines for Prevention and Regulation of Dark Patterns, 2023) and take appropriate action.', '',
      'Name: [your name]', 'Contact: [your phone / email]', 'Date: ' + date);
    return lines.join('\n');
  }
  $('draft').addEventListener('click', () => { $('draftText').value = buildComplaint(lastState); $('draftBox').hidden = false; });
  $('copyDraft').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('draftText').value); } catch (e) { $('draftText').select(); document.execCommand('copy'); }
    $('copyDraft').textContent = t('copied'); setTimeout(() => { $('copyDraft').textContent = t('copy'); }, 1500);
  });

  // ---- paste analysis
  $('analyzePaste').addEventListener('click', () => {
    const text = $('pasteBox').value;
    const out = $('pasteResult'); out.textContent = '';
    if (text.trim().length < 40) { out.append(h('div', { class: 'empty' }, '…')); return; }
    const r = window.TrustLensPolicy.analyze(text);
    out.append(h('div', { class: 'gauge', style: 'margin-top:10px' },
      h('div', { class: 'ring', style: '--p:' + r.score + ';--c:' + GRADE[r.grade.key] }, h('b', {}, r.score)),
      h('div', {}, h('div', { class: 'grade', style: 'color:' + GRADE[r.grade.key] }, I18n.grade(L(), r.grade.key)),
        h('div', { class: 'sub' }, r.stats.words.toLocaleString() + ' words • ' + r.findings.length))));
    const list = h('div');
    r.findings.forEach((f) => list.append(clauseItem(f, false)));
    out.append(h('div', { class: 'notice' }, t('caveat')), h('h3', {}, t('polHeading')), r.findings.length ? list : h('div', { class: 'empty' }, t('noPol')));
  });
  $('clearPaste').addEventListener('click', () => { $('pasteBox').value = ''; $('pasteResult').textContent = ''; });

  // ---- actions
  $('rescan').addEventListener('click', async () => render(await send({ type: 'tl:rescan' })));
  $('readPolicy').addEventListener('click', async () => {
    $('readPolicy').textContent = t('reading');
    render(await send({ type: 'tl:policy' }));
    $('readPolicy').textContent = t('readPolicy');
  });

  // ---- settings
  function saveSettings(patch) { Object.assign(settings, patch); chrome.storage.local.set(patch); }
  function bindSetting(id, key) {
    $(id).checked = !!settings[key];
    $(id).addEventListener('change', () => { saveSettings({ [key]: $(id).checked }); setTimeout(refresh, 400); });
  }
  $('siteOn').addEventListener('change', () => {
    const list = new Set(settings.disabledHosts || []);
    $('siteOn').checked ? list.delete(host) : list.add(host);
    saveSettings({ disabledHosts: [...list] });
    setTimeout(refresh, 500);
  });

  const langSel = $('lang');
  Object.entries(I18n.LANGS).forEach(([k, name]) => langSel.append(h('option', { value: k }, name)));
  langSel.addEventListener('change', () => { saveSettings({ lang: langSel.value }); applyI18n(); render(lastState); });

  (async function init() {
    settings = Object.assign({}, DEFAULTS, await new Promise((r) => chrome.storage.local.get(DEFAULTS, r)));
    langSel.value = L();
    applyI18n();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tab ? tab.id : null;
    try { host = new URL(tab.url).hostname; } catch (e) { host = ''; }
    $('host').textContent = host || 'this tab';
    $('siteOn').checked = !(settings.disabledHosts || []).includes(host);

    bindSetting('optEnabled', 'enabled'); bindSetting('optHighlights', 'highlights');
    bindSetting('optChip', 'chip'); bindSetting('optAuto', 'autoPolicy'); bindSetting('optGuard', 'guard');
    await refresh();
    let n = 0; // policy fetch can take a few seconds — poll lightly while it loads
    const timer = setInterval(async () => {
      const s = await send({ type: 'tl:getState' });
      render(s);
      if (++n > 12 || !s || s.policy.status !== 'loading') clearInterval(timer);
    }, 1200);
  })();
})();
