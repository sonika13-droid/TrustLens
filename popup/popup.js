/* TrustLens popup — talks to the content script in the active tab. Renders with textContent only. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const I18n = window.TrustLensI18n;
  const mobile=window.TrustLensAndroid;
  const SEV = { 1: 'low', 2: 'medium', 3: 'high', low: 'low', medium: 'medium', high: 'high' };
  const COLOR = { high: '#dc2626', medium: '#d97706', low: '#2563eb' };
  const GRADE = { low: '#16a34a', moderate: '#d97706', high: '#dc2626', severe: '#7f1d1d' };
  const DEFAULTS = { enabled: true, highlights: true, chip: true, autoPolicy: true, alwaysHosts: [], disabledHosts: [], lang: '', guard: true, server: 'http://localhost:8787' };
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
    $('pending').hidden=L()==='en';
    $('lang').title=t('language');$('lang').setAttribute('aria-label',t('language'));
    $('siteOn').parentElement.title=t('site');$('siteOn').setAttribute('aria-label',t('site'));
    $('draftText').setAttribute('aria-label',t('draftComplaint'));
    $('pasteBox').setAttribute('aria-label',t('tabPaste'));
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }

  // ---- tabs
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    window.TrustLensReader?.stop();
    document.querySelectorAll('.tabs button').forEach((x) => {x.classList.toggle('on', x === b);x.setAttribute('aria-pressed',String(x===b));});
    for (const n of ['page', 'paste', 'settings']) $('tab-' + n).hidden = n !== b.dataset.tab;
  }));

  // ---- rendering
  const reader=lines=>mobile?mobile.reader(L(),lines):window.TrustLensReader?.control(L(),lines);
  function domItem(f,compact=false) {
    const [title,why,step]=window.TrustLensRegional?.explain(L(),f)||[
      I18n.domTitle(L(),f.type,f.title),I18n.domText(L(),f.type,f.detail),
      t(mobile?mobile.action(f.type):f.type==='prechecked'?'uncheck':'checkChoice')
    ];
    return h('div', { class: 'item' }, h('span', { class: 'dot', style: 'background:' + COLOR[SEV[f.severity]] }),
      h('div', {}, h('strong', {}, title), h('b',{class:'severity'},t(SEV[f.severity])), h('p', {}, why),
        f.snippet ? h('q', {}, f.snippet) : null, h('p',{class:'tipline'},step),
        reader([title,why,step]),
        !compact ? h('button', { onclick: () => send({ type: 'tl:focus', id: f.id }) }, t('showOnPage')) : null));
  }
  function clauseItem(f, canShow) {
    const c = I18n.category(L(), f.category, { label: f.label, plain: f.plain });
    return h('div', { class: 'item' }, h('span', { class: 'dot', style: 'background:' + COLOR[f.severity] }),
      h('div', {}, h('strong', {}, c.label + ' '), h('span', { class: 'sub' }, '(' + t(f.severity) + ')'),
        h('p', {}, c.plain), h('q', {}, f.matched), h('p', {}, f.excerpt), h('div', { class: 'tipline' }, '→ ' + I18n.action(L(),f.category,f.tip)),
        reader([c.label,c.plain,I18n.action(L(),f.category,f.tip)]),
        canShow ? h('button', { onclick: () => send({ type: 'tl:focus', kind: 'clause', id: f.key }) }, t('showInText')) : null));
  }
  function fill(el, nodes, emptyText) {
    el.textContent = '';
    if (!nodes.length) el.append(h('div', { class: 'empty' }, emptyText));
    else nodes.forEach((n) => el.append(n));
  }

  function grouped(items, renderItem) {
    const groups = new Map();
    for (const item of items) {
      const key = item.category || item.type;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return Array.from(groups.values(), ([first, ...more]) => {
      const primary = renderItem(first);
      if (!more.length) return primary;
      return h('div',{}, primary, h('details',{},
        h('summary',{style:'cursor:pointer;padding:8px;font-weight:600'},t('viewDetails')+' (+'+more.length+')'),
        more.map(renderItem)));
    });
  }

  let refreshTimer;
  function render(s) {
    window.TrustLensReader?.stop();
    lastState=s;
    clearTimeout(refreshTimer);
    if(mobile){
      host=s?.host||'';
      $('host').textContent=host||t('tabPage');
      $('siteOn').disabled=!host;
      $('siteOn').value=settings.disabledHosts.includes(host)?'never':settings.alwaysHosts.includes(host)?'always':'auto';
      $('mobileScope').textContent=[settings.enabled?$('siteOn').selectedOptions[0].textContent:t('disabled'),t('localPage')].join(' · ');
    }
    const policy=s?.policy.status;
    const warnings=s?.active?[...s.domFindings,...s.policy.findings]:[];
    const status=!s?'scanFailed':!s.active?'notChecked':policy==='loading'?'checkingPage':
      policy==='partial'||(policy==='failed'&&warnings.length)?'partChecked':
      policy==='failed'?'scanFailed':warnings.length?'hasWarnings':'noneFound';
    $('gradeLabel').textContent=t(status);
    $('gradeSub').textContent=!s?t('unavailable'):!s.active?(settings.enabled?'':t('disabled')):
      ['failed','partial'].includes(policy)?t('failed'):policy==='loading'?t('reading'):
      [policy==='unchecked'?t('pageOnly'):'',warnings.length?'':t('checkOwn')].join(' ').trim();
    const rank=f=>({low:1,medium:2,high:3}[SEV[f.severity]]||0);
    $('topWarnings').replaceChildren(...warnings.sort((a,b)=>rank(b)-rank(a)).slice(0,2)
      .map(f=>f.category?clauseItem(f,false):domItem(f,true)));
    $('rescan').disabled=tabId==null||!settings.enabled||!!mobile&&(!host||settings.disabledHosts.includes(host));
    if(mobile){
      $('checkLinked').disabled=$('rescan').disabled||policy==='loading';
      $('checkLinked').textContent=t(policy==='loading'?'reading':'checkLinked');
    }
    $('readPolicy').disabled=!s||$('rescan').disabled||policy==='loading';
    $('rescan').classList.toggle('primary',!warnings.length);
    $('scanDetails').classList.toggle('priority',!!warnings.length);
    if(policy==='loading')refreshTimer=setTimeout(refresh,900);
    if(!s?.active){
      for(const id of ['domList','polList','polSources'])$(id).replaceChildren();
      $('polCount').textContent=$('domCount').textContent='0';
      $('draft').disabled=true;
      return;
    }
    $('draft').disabled=!warnings.length;
    $('domCount').textContent = s.domFindings.length;
    fill($('domList'), grouped(s.domFindings,f=>domItem(f)), t('noDom'));
    $('polCount').textContent = s.policy.findings.length;
    const src = $('polSources'); src.textContent = '';
    if (s.policy.status === 'loading') src.append(h('div', {}, t('reading')));
    else src.append(h('div', {}, t(s.policy.status))); // failed maps to Policy unavailable
    for (const x of s.policy.sources) {
      const label=x.id==='page'?t('pageSource'):x.id==='consent'?t('consentSource'):x.label;
      src.append(h('div',{},x.error?'⚠ '+label+' · '+t('failed'):
        '✓ '+label+' · '+x.stats.words+' '+t('words')+' (~'+x.stats.readingMinutes+' '+t('minutes')+'), '+t('completed')));
    }
    if (s.policy.sources.some((x) => !x.error)) src.append(h('div', { class: 'notice' }, t('caveat')));
    fill($('polList'), s.policy.findings.map((f) => clauseItem(f, f.sourceId === 'page')),
      s.policy.status === 'completed' ? t('noPol') : s.policy.status !== 'unchecked' ? '' : t(mobile?'localPage':'readPolicy'));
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
    function section(lang){
      const tr=k=>I18n.t(lang,k);
      const lines=[I18n.LANGS[lang],tr('request')+' — '+(s?.host||'…')];
      if(s?.domFindings.length) lines.push(tr('domHeading'),...new Set(s.domFindings.map(f=>
        '• '+I18n.domTitle(lang,f.type,f.title)+(f.snippet?' — '+f.snippet:''))));
      if(s?.policy.findings.length) lines.push(tr('polHeading'),...s.policy.findings.slice(0,8).map(f=>
        '• '+I18n.category(lang,f.category,f).label+' — '+f.excerpt));
      return [...lines,tr('reply')].join('\n');
    }
    return L()==='en'?section('en'):section('en')+'\n\n'+section(L());
  }
  $('draft').addEventListener('click', () => { $('draftText').value = buildComplaint(lastState); $('draftBox').hidden = false; });
  $('copyDraft').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('draftText').value); } catch (e) { $('draftText').select(); document.execCommand('copy'); }
    $('copyDraft').textContent = t('copied'); setTimeout(() => { $('copyDraft').textContent = t('copy'); }, 1500);
  });

  // ---- paste analysis
  $('pasteBox').addEventListener('input',()=>{$('pasteResult').replaceChildren();});
  $('analyzePaste').addEventListener('click', () => {
    const text = $('pasteBox').value;
    const out = $('pasteResult'); out.textContent = '';
    const regional=window.TrustLensRegional;
    if(regional?.isRegional(text)){
      const hits=regional.findings(text);
      const english=text.split(/(?<=[.!?।])\s+|[\r\n]+/u).filter(s=>I18n.readableEnglish(s)).join('\n');
      const clauses=english?window.TrustLensPolicy.analyze(english).findings:[];
      const note={en:'Experimental Hindi, Kannada and Hinglish checks. Full analysis needs English text. Native review pending.',
        hi:'हिन्दी, कन्नड़ और हिंग्लिश की सीमित जाँच। पूरी जाँच अंग्रेज़ी में है। मातृभाषी समीक्षा बाकी है।',
        kn:'ಹಿಂದಿ, ಕನ್ನಡ ಮತ್ತು ಹಿಂಗ್ಲಿಷ್ ಸೀಮಿತ ಪರಿಶೀಲನೆ. ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ. ಸ್ಥಳೀಯ ಭಾಷಾ ವಿಮರ್ಶೆ ಬಾಕಿ ಇದೆ.'};
      out.append(h('strong',{},hits.length||clauses.length?t('hasWarnings'):t('checkOwn')),h('p',{},note[L()]),
        ...hits.map(f=>domItem(f,true)),...clauses.map(f=>clauseItem(f,false)));
      return;
    }
    if(!I18n.readableEnglish(text)){out.textContent=t('pasteError');return;}
    const r = window.TrustLensPolicy.analyze(text);
    out.append(h('strong',{},t(r.findings.length?'hasWarnings':'noneFound')),h('p',{},t('pasteScope')));
    const list = h('div');
    r.findings.forEach((f) => list.append(clauseItem(f, false)));
    out.append(h('div', { class: 'notice' }, t('caveat')), h('h3', {}, t('polHeading')), r.findings.length ? list : h('div', { class: 'empty' }, t('checkOwn')));
  });
  $('clearPaste').addEventListener('click', () => { $('pasteBox').value = ''; $('pasteResult').textContent = ''; });

  // ---- actions
  $('rescan').addEventListener('click', async () => {
    $('gradeLabel').textContent=t('checkingPage');
    render(await send({type:lastState?.policy.status==='loading'?'tl:getState':'tl:rescan'}));
  });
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
    const hosts=(key,mode)=>[...settings[key].filter(h=>h!==host),...($('siteOn').value===mode?[host]:[])];
    saveSettings({disabledHosts:hosts('disabledHosts','never'),alwaysHosts:hosts('alwaysHosts','always')});
    setTimeout(refresh, 500);
  });

  const langSel = $('lang');
  Object.entries(I18n.LANGS).forEach(([k, name]) => langSel.append(h('option', { value: k }, name)));
  langSel.addEventListener('change', () => { saveSettings({ lang: langSel.value }); applyI18n(); render(lastState); });

  (async function init() {
    if(mobile){
      document.documentElement.classList.add('android');
      $('optAuto').closest('label').hidden=$('optGuard').closest('label').hidden=$('readPolicy').hidden=true;
      $('gauge').append(h('p',{id:'mobileScope'}));
      const check=h('button',{id:'checkLinked','data-i18n':'checkLinked','aria-describedby':'mobileScope'});
      check.disabled=true;
      check.onclick=async()=>{
        check.disabled=true;
        check.textContent=t('reading');
        $('gradeLabel').textContent=t('reading');
        render(await send({type:'tl:linked'}));
        $('scanDetails').open=true;
      };
      $('rescan').after(check);
      $('siteOn').disabled=$('rescan').disabled=true;
    }
    settings = Object.assign({}, DEFAULTS, await new Promise((r) => chrome.storage.local.get(DEFAULTS, r)));
    document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));
    langSel.value = L();
    applyI18n();
    let tab;
    try { [tab] = await chrome.tabs.query({ active: true, currentWindow: true }); }
    catch { render(null);return; }
    tabId = tab ? tab.id : null;
    try { host = new URL(tab.url).hostname; } catch (e) { host = ''; }
    $('host').textContent = host || t('tabPage');
    $('siteOn').value=settings.disabledHosts.includes(host)?'never':settings.alwaysHosts.includes(host)?'always':'auto';

    bindSetting('optEnabled', 'enabled'); bindSetting('optHighlights', 'highlights');
    bindSetting('optChip', 'chip'); bindSetting('optAuto', 'autoPolicy'); bindSetting('optGuard', 'guard');
    await refresh();

  })();
})();
