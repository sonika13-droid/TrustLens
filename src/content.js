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

  const mobile = window.TrustLensAndroid;
  if (mobile && chrome.extension?.inIncognitoContext) return;
  let ready = !mobile;
  const Policy = window.TrustLensPolicy;
  const Dom = window.TrustLensDom;
  if (!Policy || !Dom) return;

  const I18n = window.TrustLensI18n;
  const regional=window.TrustLensRegional;
  const explain=f=>regional?.explain(L(),f);
  const DEFAULTS = { enabled: true, highlights: true, chip: true, autoPolicy: true, alwaysHosts: [], disabledHosts: [], lang: '', guard: true };
  const L = () => (I18n ? (settings.lang || I18n.detectLang()) : 'en');
  const tr = (k) => (I18n ? I18n.t(L(), k) : k);
  const domT = (f) => explain(f)?.[0] || (I18n ? I18n.domTitle(L(), f.type, f.title) : f.title);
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
  let badgeCount=0;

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
      const unavailable=()=>resolve({...DEFAULTS,enabled:false});
      try {
        chrome.storage.local.get(DEFAULTS,v=>{
          if(mobile && (chrome.runtime.lastError||!v))return unavailable();
          ready=true;
          resolve({...DEFAULTS,...v});
        });
      } catch (e) { if(mobile)unavailable();else resolve({...DEFAULTS}); }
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
      active, host: HOST, url: mobile ? undefined : location.href, settings: mobile ? undefined : settings,
      domFindings: state.domFindings.map(({ el, ...rest }) => rest),
      domScore: state.domScore,
      policy: state.policy,
      pageScore: pageScore(),
      grade: currentGrade(),
    };
  }

  function updateBadge() {
    if(mobile)return;
    if (!active) return;
    const count = state.domFindings.length + state.policy.findings.length;
    if(!count&&!badgeCount)return;
    badgeCount=count;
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
      .warning-card{position:fixed;width:min(340px,calc(100vw - 16px));background:white;color:#16253a;pointer-events:auto;padding:12px;border:2px solid #965000;border-radius:14px;box-shadow:0 6px 24px #10203433;font:15px/1.45 system-ui;overflow:auto;overflow-wrap:anywhere}
      .warning-card p{margin:6px 0}.warning-card button{padding:9px;border:0;border-radius:7px;background:#123c60;color:white;cursor:pointer;font-size:14px;margin:3px}
      .panel .item[hidden]{display:none}.warning-card .panel{position:static;width:auto;max-height:none;box-shadow:none;margin:0}
      button:focus-visible{outline:3px solid #e28100;outline-offset:2px}
      @media(prefers-reduced-motion:reduce){*{animation:none!important;scroll-behavior:auto!important}}
    `;
    if(mobile)style.textContent+=`
      .warning-card{font-size:16px;line-height:1.35;overscroll-behavior:contain}
      .warning-card button{min-height:44px;min-width:44px;font-size:16px}
      .warning-card .panel,.warning-card .panel p{font-size:16px}
      .panel header{position:sticky;top:0;z-index:1}
      @media(prefers-color-scheme:dark){.warning-card{background:#152337;color:white;border-color:#ffcd78}.warning-card>button{color:#122235;background:#c7e5ff}}
      @media(forced-colors:active){button{border:2px solid ButtonText!important}}
    `;
    const layer = h('div');
    const fabHolder = h('div');
    shadow.append(style, layer, fabHolder);


    const boxes = new Map(); // id -> {box, chip, el, finding}
    let raf = 0;
    let panelOpen = false;
    let panelEl = null;

    function position() {
      raf = 0; place();
      const vw = innerWidth, vh = innerHeight;
      for (const b of boxes.values()) {
        const r = b.el.isConnected ? b.el.getBoundingClientRect() : null;
        if (!r || (r.width < 2 && r.height < 2) || r.bottom < -40 || r.top > vh + 40 || r.right < -40 || r.left > vw + 40) { b.box.style.display = 'none'; continue; }
        b.box.style.display = 'block';
        b.box.style.left = r.left - 2 + 'px';
        b.box.style.top = r.top - 2 + 'px';
        b.box.style.width = r.width + 4 + 'px';
        b.box.style.height = r.height + 4 + 'px';
      }
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(position); }
    addEventListener('scroll', schedule, { capture: true, passive: true });
    addEventListener('resize', schedule, { passive: true });

    if(mobile)for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,schedule);
    function renderBoxes() {
      const want = new Set();
      if (settings.highlights) {
        for (const f of state.domFindings) {
          want.add(f.id);
          let b = boxes.get(f.id);
          const sev = SEV_NAME[f.severity];
          if (!b) {
            const box = h('div', { class: 'box' });
            layer.appendChild(box);
            b = { box, el: f.el, finding: f };
            boxes.set(f.id, b);
          }
          b.el = f.el;
          b.box.style.setProperty('--c', SEV_COLOR[sev]);
        }
      }
      for (const [id, b] of boxes) if (!want.has(id)) { b.box.remove(); boxes.delete(id); }
      schedule();
    }

    function focusFinding(id) {
      const f = state.domFindings.find((x) => x.id === id);
      if (!f || !f.el || !f.el.isConnected) return false;
      f.el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth', block: 'center' });
      const b = boxes.get(id);
      if (b) { b.box.classList.remove('pulse'); void b.box.offsetWidth; b.box.classList.add('pulse'); }
      setTimeout(schedule, 400); setTimeout(schedule, 900);
      return true;
    }

    style.textContent+=".warning-card select{max-width:100%;min-height:44px}.warning-card summary{min-height:44px}";
    const live=h('div',{role:'status','aria-live':'polite','aria-atomic':'true',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'});
    shadow.append(live);
    let shown='',card;
    function place(){
      if(!card||!card.isConnected)return;
      if(mobile){
        const expanded=card.querySelector('details[open], [data-read-warning] [role=status]:not(:empty), [data-read-warning] button:nth-child(2):not([hidden])');
        return mobile.place(card,panelOpen||!!expanded);
      }
      const controls=[...document.querySelectorAll('button,input,select,textarea,[role=button],[role=checkbox],label,a[href]')]
        .filter(el=>!el.matches('a')||COMMIT.test(el.textContent))
        .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight);
      // Try a narrower column before hiding a warning beside tall controls.
      let best={height:0};
      for(const w of [Math.min(340,innerWidth-16),224,176]){
        if(w>innerWidth-16||best.height>=140)continue;
        for(const left of [8,Math.max(8,innerWidth-w-8)]){
          let top=8;
          for(const r of [...controls.filter(r=>r.right>left&&r.left<left+w).sort((a,b)=>a.top-b.top),{top:innerHeight,bottom:innerHeight}]){
            const height=r.top-top-8;
            if(height>best.height)best={top,left,height,w};
            top=Math.max(top,r.bottom+8);
          }
        }
      }
      if(best.w)card.style.width=best.w+'px';
      card.style.visibility=best.height<48?'hidden':'visible';
      if(best.height>=48)Object.assign(card.style,{left:best.left+'px',top:best.top+'px',maxHeight:Math.min(best.height,innerHeight*.6)+'px'});
    }
    function renderFab(){
      const risks=[...state.domFindings,...state.policy.findings].sort((a,b)=>rank(b)-rank(a));
      function rank(f){return Number(f.severity)||({high:3,medium:2,low:1}[f.severity]||0);}
      const key=f=>JSON.stringify([f.type||f.category,['countdown','fake_timer'].includes(f.type)?f.type:f.excerpt||f.snippet||f.title]);
      const f=risks.find(r=>!dismissed.has(key(r)));
      const signature=JSON.stringify([L(),risks.map(key),!!f,settings.chip,panelOpen,panelOpen&&state.policy.status]);
      if(shown===signature){schedule();return;}
      window.TrustLensReader?.stop();
      shown=signature;fabHolder.replaceChildren();card=null;live.textContent='';
      if(!risks.length){host.remove();panelOpen=false;return;}
      if(!host.isConnected)document.documentElement.appendChild(host);
      host.lang=L();
      if(!settings.chip||!f)return;
      const title=f.category?catOf(f).label:domT(f);
      const why=f.category?catOf(f).plain:(explain(f)?.[1]||I18n.domText(L(),f.type,f.detail));
      const action=f.category?I18n.action(L(),f.category,f.tip):(explain(f)?.[2]||tr(mobile?mobile.action(f.type):f.type==='prechecked'?'uncheck':'checkChoice'));
      const view=h('button',{onclick:()=>{panelOpen=true;renderFab();panelEl?.querySelector('button')?.focus();}},tr('viewDetails'));
      const dismiss=h('button',{'data-dismiss':'',onclick:()=>{risks.forEach(r=>dismissed.add(key(r)));panelOpen=false;renderFab();}},tr('dismiss'));
      card=h('section',{class:'warning-card','aria-label':'TrustLens'},h('strong',{},title),h('q', {style:'display:block'},(f.matched||f.snippet||'').slice(0,100)),h('p',{},why),h('p',{},action),view,dismiss);
      if(mobile && window.TrustLensReader){
        card.append(mobile.reader(L(),[title,why,action],schedule));
      }else if(window.TrustLensReader){
        const audio=window.TrustLensReader?.control(L(),[title,why,action]);
        const details=h('details',{},h('summary',{style:'padding:10px;cursor:pointer'},tr('listen')),audio);
        details.ontoggle=()=>{if(!details.open)window.TrustLensReader.stop();schedule();};
        card.append(details);
      }
      if(panelOpen){panelEl=buildPanel(currentGrade());card.replaceChildren(panelEl);}
      fabHolder.append(card);place();
      if(!panelOpen)requestAnimationFrame(()=>{if(shown===signature)live.textContent='TrustLens. '+title+'. '+why+' '+action;});
    }

    function reviewFilter(rows,all,sources,topics) {
      const select=document.createElement('select');
      select.setAttribute('aria-label',all);
      select.style.cssText='max-width:100%;min-height:44px;font-size:16px';
      const first=document.createElement('option');
      first.textContent=all;first.value='';select.append(first);
      for(const key of ['source','topic']){
        const group=document.createElement('optgroup');
        group.label=key==='source'?sources:topics;
        for(const name of new Set(rows.map(row=>row[key]))){
          const option=document.createElement('option');
          option.textContent=name;option.value=name;option.dataset.key=key;group.append(option);
        }
        select.append(group);
      }
      select.addEventListener('change',()=>{
        const key=select.selectedOptions[0]?.dataset.key;
        for(const row of rows)row.el.hidden=!!key&&row[key]!==select.value;
      });
      return select;
    }

    function buildPanel(g) {
      const rows=[];
      const head = h('header', {}, h('strong', {}, tr('hasWarnings')),
        h('button', { 'aria-label':tr('closeDetails'), onclick: () => { panelOpen = false; renderFab();card?.querySelector('button')?.focus(); }, style: 'background:transparent;color:#fff;border:0;font-size:18px;cursor:pointer' }, '×'));
      head.style.background = '#123c60';
      const panel = h('div', { class: 'panel' }, head);

      panel.appendChild(h('h4', {}, tr('domHeading') + ' (' + state.domFindings.length + ')'));
      if (!state.domFindings.length) panel.appendChild(h('div', { class: 'muted' }, tr('noDom')));
      for (const f of state.domFindings) {
        panel.appendChild(h('div', { class: 'item' },
          h('span', { class: 'dot', style: 'background:' + SEV_COLOR[SEV_NAME[f.severity]] }),
          h('div', {}, h('strong', {}, domT(f)), h('q',{},f.snippet), h('p', {}, (explain(f)?.[1]||I18n.domText(L(),f.type,f.detail))), h('p',{},(explain(f)?.[2]||tr(mobile?mobile.action(f.type):f.type==='prechecked'?'uncheck':'checkChoice'))),
            h('button', { onclick: () => focusFinding(f.id) }, tr('showOnPage')))));
        rows.push({el:panel.lastElementChild,source:tr('domHeading'),topic:domT(f)});
      }

      const ps = state.policy;
      const cookies=[...document.querySelectorAll('p,[role=dialog],aside')].slice(0,120)
        .filter(el=>el.checkVisibility?.()&&!el.closest('[contenteditable],textarea,[role=textbox]')&&!el.querySelector('[contenteditable],textarea,[role=textbox]'))
        .flatMap(el=>cookieEvidence(el.innerText.slice(0,1200))).slice(0,6);
      if(cookies.length)panel.append(h('details',{},h('summary',{},tr('viewDetails')+({en:' · Cookies',hi:' · कुकी',kn:' · ಕುಕೀ'}[L()])),...cookies.map(x=>h('p',{},x))));
      panel.appendChild(h('h4', {}, tr('polHeading') + ' (' + ps.findings.length + ')'));
      if (ps.status === 'loading') panel.appendChild(h('div', { class: 'muted' }, tr('reading')));
      else if (ps.status === 'failed' || ps.status === 'partial') panel.appendChild(h('div', {}, tr('failed')));
      else if (!ps.sources.length) panel.appendChild(h('div', { class: 'muted' }, tr('unchecked')));
      if (ps.sources.some((x) => !x.error)) panel.appendChild(h('div', { class: 'muted' }, tr('caveat')));
      if (ps.status === 'completed' && !ps.findings.length) panel.appendChild(h('p', {}, tr('noPol')));
      for (const s of ps.sources) if (s.error) panel.appendChild(h('div', { class: 'muted' }, s.label + ' · ' + tr('failed')));
      for (const f of ps.findings.slice(0, 12)) {
        const btn = f.sourceId === 'page' && hlRanges.has(f.key)
          ? h('button', { onclick: () => scrollToClause(f.key) }, tr('showInText')) : null;
        panel.appendChild(h('div', { class: 'item' },
          h('span', { class: 'dot', style: 'background:' + SEV_COLOR[f.severity] }),
          h('div', {}, h('strong', {}, catOf(f).label), h('p', {}, catOf(f).plain), h('q', {}, f.matched), h('p', {}, f.excerpt),
            h('p', {}, h('em', {}, '→ ' + I18n.action(L(),f.category,f.tip))), btn)));
        rows.push({el:panel.lastElementChild,source:f.sourceId==='page'?tr('pageSource'):f.sourceId==='consent'?tr('consentSource'):f.sourceLabel,topic:catOf(f).label});
      }
      if(rows.length>1){
        head.after(reviewFilter(rows,tr('hasWarnings'),tr('polHeading'),tr('viewDetails')));
      }
      if (ps.findings.length > 12) panel.appendChild(h('div', { class: 'muted' }, '+' + (ps.findings.length - 12) + ' '+tr('morePopup')));

      panel.appendChild(h('div', { class: 'foot' },
        h('button', { onclick: () => runScan(true) }, tr('rescan')),
        mobile ? null : h('button', { onclick: () => runPolicy(true) }, tr('readPolicy'))));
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
      destroy() {
        window.TrustLensReader?.stop();
        if(mobile)for(const event of ['resize','scroll'])window.visualViewport?.removeEventListener(event,schedule);
        removeEventListener('scroll', schedule, true); removeEventListener('resize', schedule); host.remove(); boxes.clear(); },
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
        if (!p || p.closest(EXCLUDE) || mobile && p.closest(mobile.privateArea)) return 2;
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

  function policyParts(label,text) {
    // A shared URL may have distinct terms and privacy anchors.
    if (/privacy/i.test(label) && /terms|conditions/i.test(label)) {
      const heading=/^(?:\d+[.)]?\s*)?privacy(?: policy| notice| and tracking| statement)?\s*$/im.exec(text);
      if(heading && heading.index>20){
        const before=text.slice(0,heading.index);
        if(before.trim().length>20)return [
          {label:'Terms & Conditions',text:before},
          {label:'Privacy Policy',text:text.slice(heading.index)}
        ];
      }
    }
    return [{label,text}];
  }
  function cookieEvidence(text){
    return [...new Set(text.split(/\n|(?<=[.!?])\s+/).map(x=>x.trim())
      .filter(x=>x.length>16 && /\bcookies?\b/i.test(x)).map(x=>x.slice(0,450)))].slice(0,6);
  }

  function shopDescriptions(json) {
    if (!json) return '';
    const lines = new Set();
    function readRich(node, depth = 0) {
      if (depth > 24 || !node) return;
      if (node.nodeType === 'text' && typeof node.value === 'string') return node.value;
      if (!Array.isArray(node.content)) return '';
      const text = node.content.map(child => readRich(child, depth+1)).join('');
      return text + (node.nodeType === 'paragraph' ? '\n' : '');
    }
    try {
      const initial = JSON.parse(json)?.props?.initialState;
      const state = typeof initial === 'string' ? JSON.parse(initial) : initial;
      const entries = state?.reducer?.shopPage?.shopPage?.entries;
      if (!Array.isArray(entries)) return '';
      for (const entry of entries) {
        for (const description of entry?.data?.description || []) {
          for (const part of description?.fields?.categoryDescriptionText || []) {
            const fields = part?.fields;
            for (const value of [fields?.descriptionText, readRich(fields?.richDescription)]) {
              if (typeof value === 'string' && value.trim()) lines.add(value.trim());
            }
          }
        }
      }
      return [...lines].join('\n');
    } catch { return ''; }
  }

  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const descriptions=shopDescriptions(doc.querySelector('script#__NEXT_DATA__[type="application/json"]')?.textContent);
    doc.querySelectorAll(EXCLUDE).forEach((e) => e.remove());
    const visible=flatten(doc.body || doc.documentElement, false).text;
    return descriptions&&!visible.includes(descriptions)?visible+'\n'+descriptions:visible;
  }

  // ------------------------------------------------------------------ policy discovery
  const POLICY_LINK = /\b(terms|conditions|t\s?&\s?c|privacy|policy|policies|user agreement|eula|tos|legal|loan agreement|key facts?|kfs)\b/i;
  const CONSENT_RE = /\b(?:billed|charged|debited)\s+(?:monthly|annually|weekly)|\b(?:automatic(?:ally)?\s+(?:renew|charge|debit)|recurring (?:fee|charge|payment))|\b(?:i|we)\s+(?:hereby\s+)?(?:agree|accept|consent|authori[sz]e|allow|confirm)\b|\bby\s+(?:clicking|continuing|signing|registering|proceeding|tapping|submitting)\b/i;

  function findPolicyLinks(skipped,mobile) {
    const out = [], seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      if(mobile&&!mobile.visible(a))continue;
      const label = (a.textContent || '').trim().slice(0, 80);
      const href = a.getAttribute('href') || '';
      if (!/^(https?:|\/|\.|[a-z0-9_-]+(\/|\.|$))/i.test(href) || /^(mailto|tel|javascript|#)/i.test(href)) continue;
      if (!(POLICY_LINK.test(label) || /\/(terms|privacy|policy|conditions|legal|tos|kfs)\b/i.test(href))) continue;
      let u;
      try { u = new URL(href, mobile?document.baseURI:location.href); } catch (e) { continue; }
      if (!/^https?:$/.test(u.protocol)) continue;
      if(u.origin!==location.origin || u.username || u.password || u.search){
        if(!mobile||!skipped.length)skipped?.push({label:tr('polHeading'),error:tr('failed')});
        continue;
      }
      u.hash = '';
      if (u.href === location.href.split('#')[0] || seen.has(u.href)) continue;
      seen.add(u.href);
      if(mobile&&!mobile.allowed(u)){
        if(!skipped.length)skipped.push({label:tr('polHeading'),error:tr('failed')});
        continue;
      }
      out.push({ url: u.href, label: mobile?(/privacy/i.test(u.pathname)?"Privacy":"Terms"):label || u.pathname });
    }
    // keep a spread: prefer privacy + terms first
    out.sort((a, b) => score(b) - score(a));
    function score(l) { return (/privacy/i.test(l.label + l.url) ? 2 : 0) + (/terms|condition|agreement/i.test(l.label + l.url) ? 2 : 0) + (/\/(terms|privacy)/i.test(l.url) ? 1 : 0); }
    if(mobile&&out.length>2)skipped.push({label:tr('polHeading'),error:tr('failed')});
    return out.slice(0, mobile?2:3);
  }

  function consentText() {
    const bits = [];
    const els = document.querySelectorAll('label, p, span, small, li, div, td');
    for (const el of els) {
      if (bits.length >= 14) break;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 25 || t.length > 700 || !(CONSENT_RE.test(t)||mobile?.clause.test(t))) continue;
      if(mobile && !mobile.visible(el))continue;
      if (Array.from(el.children).some((c) => (c.textContent || '').length > 25 && (CONSENT_RE.test(c.textContent)||mobile?.clause.test(c.textContent)))) continue; // keep leaf-most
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
    scrollTo({ top: rect.top + scrollY - innerHeight / 3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth' });
  }

  // ------------------------------------------------------------------ policy pipeline
  function bgFetch(url) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: 'tl:fetchText', url }, (res) => resolve(res || { ok: false, error: 'No response from extension' }));
      } catch (e) { resolve({ ok: false, error: 'Extension was reloaded — refresh the page' }); }
    });
  }

  let policyRun = 0, linkedRequest;
  async function runPolicy(force) {
    if (!active) return;
    linkedRequest?.abort();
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
    if (mobile ? force : !pageFlat && (force || (settings.autoPolicy && hasConsentContext()))) {
      const links = findPolicyLinks(sources,mobile);
      const controller=mobile?(linkedRequest=new AbortController()):null;
      const deadline=mobile?setTimeout(()=>controller.abort(),10000):null;
      if(mobile&&!links.length&&!sources.length)sources.push({label:tr('polHeading'),error:tr('failed')});
      await Promise.all(links.map(async (l, i) => {
        const r = mobile?await mobile.fetchTerms(l.url,controller.signal):await bgFetch(l.url);
        if (run !== policyRun) return;
        if(mobile){
          let text='';
          try{if(r.ok)text=r.plain?r.text:htmlToText(r.text)}catch{}
          const label=l.label,id='link'+i;
          if(text.trim().length<400||!I18n.readableEnglish(text))sources.push({id,label,error:tr('failed')});
          else results.push({id,label,res:Policy.analyze(text),chars:text.length});
          return;
        }
        if (!r.ok) { sources.push({ id: 'link' + i, label: l.label, url: l.url, error: r.error || 'Could not fetch' }); return; }
        const text = r.pdf ? r.text : htmlToText(r.text);
        if (!r.pdf && text.length < 400) { sources.push({ id: 'link' + i, label: l.label, url: l.url, error: 'Page text not readable (it may load dynamically). Open it and use the popup’s paste box.' }); return; }
        policyParts(l.label,text).forEach((part,j)=>results.push({id:'link'+i+'-'+j,
          label:part.label,url:l.url,res:Policy.analyze(part.text),chars:part.text.length}));
      }));
      if(mobile)clearTimeout(deadline);
    }
    if (run !== policyRun) return;
    if(mobile&&route!==location.href){scheduleScan();return;}

    const findings = [];
    for (const r of results) {
      sources.push({ id: r.id, label: r.label, url: mobile ? undefined : r.url, chars: r.chars, score: r.res.score, grade: r.res.grade, stats: r.res.stats });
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
  function evidenceFor(f){
    return f.snippet || (f.el?.textContent||'').trim().replace(/\s+/g,' ').slice(0,140);
  }
  function runScan(manual) {
    if (!active) return;

    const res = analyzer.scan();
    if(mobile)res.findings.push(...mobile.extras());
    state.domFindings = res.findings.map(f=>({...f,snippet:evidenceFor(f)}));
    state.domScore = res.score;
    overlay.render();
    updateBadge();
    const current = JSON.stringify([consentText(), mobile ? null : findPolicyLinks().map(l => l.url)]);
    if (manual || (previousConsent && current !== previousConsent)) runPolicy(false);
    previousConsent = current;
  }
  // Bounded, local preflight. Never read field values or fetch links here.
  function relevant() {
    const topic=/\b(?:loans?|checkout|check out|payment|subscribe|subscription|sign[ -]?up|register|free trial|membership|borrow|order summary)\b/i;
    let context=false, action=false, consent=false, payment=false, terms=false, clause=false;
    const candidates=document.querySelectorAll('h1,h2,legend,button,[role=button],input,select,label,[role=checkbox],form,[aria-label][role=heading]');
    for(let i=0;i<Math.min(candidates.length,160);i++){
      const el=candidates[i];
      if(el.closest('[hidden],[inert],[aria-hidden=true]') || el.checkVisibility?.()===false)continue;
      if(el.matches('input,select')){
        if(/^cc-|^transaction-/.test(el.autocomplete)||/card.?number|cvv|expiry/i.test(el.name))payment=true;
        if(el.type==='password')context=true;
        if(!['checkbox','submit','button'].includes(el.type))continue;
      }
      const label=(el.getAttribute('aria-label')||el.matches('input[type=submit],input[type=button]')&&el.getAttribute('value')||el.labels?.[0]?.textContent|| (el.tagName==='FORM'?'':el.textContent)||'').trim().slice(0,220);
      if(el.matches('button,[role=button],input[type=submit],input[type=button]')){
        if(regional?.action.test(label)||COMMIT.test(label)||/\bstart (?:free )?trial\b/i.test(label))action=true;
      }else if(el.matches('input[type=checkbox],[role=checkbox]')){
        if(regional?.addon.test(label)||/\b(agree|consent|accept|terms|privacy|authori[sz]e|insurance|add|subscribe|renew|fee|trial|protection|marketing)\b|[₹$£€]/i.test(label)){
          consent=true;
          if(el.checked && (regional?.addon.test(label)||/insurance|add.on|protection|[₹$£€]/i.test(label)))context=true;
        }
      }else if(el.matches('h1,h2,legend,[role=heading],form')){
        if((topic.test(label)||regional?.context.test(label))&&!/समाचार|मदद|सहायता|ಸುದ್ದಿ|ಸಹಾಯ/.test(label)&&!/\b(help|news|guide|how to|search|faq|blog)\b/i.test(label))context=true;
        if(el.matches('h1')&&/शर्तें|नियम और शर्त|ಷರತ್ತುಗಳು|ನಿಯಮಗಳು|niyam aur sharte/i.test(label))terms=true;
        if(el.matches('h1')&&/\b(terms|agreement|key facts?|privacy policy)\b/i.test(label))terms=true;
      }
      if((context||payment||consent)&&action || consent&&(context||payment)||context&&payment)return true;
    }
    if(terms || action || consent){
      const lines=document.getElementsByTagName('p');
      for(let i=0;i<Math.min(lines.length,24);i++){
        const line=lines[i].textContent.slice(0,500);
        if(regional?.likely.test(line)&&regional.check(line).length)clause=true;
        if(CONSENT_RE.test(line)||/renew|recurring|billed|debit|charge|fees?|automatically|interest rate/i.test(line))clause=true;
        if(terms&&topic.test(line))context=true;
      }
    }
    return (terms&&context)||(clause&&(action||consent||terms));
  }

  let route=location.href, manualPage=false, timerCheck;
  const dismissed=new Set();
  function evaluatePage(force=false){
    if(route!==location.href){
      route=location.href;manualPage=false;dismissed.clear();stop();
    }
    if(mobile && (!ready||hostDisabled())){stop();return;}
    if(force)manualPage=true;
    if(!settings.enabled||(!manualPage&&(hostDisabled()||(!(settings.alwaysHosts||[]).includes(HOST)&&!relevant())))){
      stop();return;
    }
    if(!active)start();
    else runScan(force);
  }
  function scheduleScan(){
    if(scanTimer)return;
    scanTimer=setTimeout(()=>{scanTimer=null;evaluatePage();},300);
  }
  // ------------------------------------------------------------------ pre-agree guard
  const COMMIT = /\b(i agree|agree|accept|apply|get (?:money|loan|cash)|continue|proceed|submit|pay|confirm|sign ?up|register|subscribe|borrow|check ?out|place order)\b/i;
  // Only the synthetic replay bypasses the trusted-click guard.
  function guardAll() { // every distinct high-severity reason, most important first
    const out = [], seen = new Set();
    const push = (label) => { if (label && !seen.has(label)) { seen.add(label); out.push(label); } };
    for (const f of state.domFindings) if (f.severity >= 2) push(domT(f));
    for (const f of state.policy.findings) if (['high','medium'].includes(f.severity)) push(catOf(f).label);
    return out;
  }
  function onGuardClick(e) {
    if (!active || !settings.guard || !e.isTrusted || !overlay) return;
    const el = e.target && e.target.closest && e.target.closest('button, a[href], input[type="submit"], input[type="button"], [role="button"]');
    if (!el || el.tagName === 'TRUSTLENS-ROOT') return;
    const label = (el.tagName === 'INPUT' ? el.value : el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!label || label.length > 60 || !COMMIT.test(label) || /cookie|consent preferences/i.test(label)) return;
    if (el.closest('[id*="cookie" i],[class*="cookie" i],[class*="consent" i]')) return;

    const all = guardAll();
    if (!all.length) return;
    const reasons = all.slice(0, 5);
    e.preventDefault();
    e.stopImmediatePropagation();
    if (all.length > reasons.length) reasons.push(tr('guardMore').replace('{n}', String(all.length - reasons.length)));
    const signature = () => JSON.stringify([el.value, el.textContent, el.href, guardAll(),
      state.domFindings.map(f => [f.type, f.severity, f.type==='countdown'?'':f.snippet, f.evidence]),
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
    analyzer = Dom.create(mobile ? {storage:new Map(),exclude:mobile.privateArea} : undefined);
    overlay = createOverlay();
    if(!mobile)document.addEventListener('click', onGuardClick, true);

    runScan(true);
    timerCheck=setTimeout(()=>evaluatePage(),2800);
  }
  function stop() {
    if (!active) return;
    active = false;
    linkedRequest?.abort();clearTimeout(timerCheck); policyRun++; previousConsent='';
    state.domFindings=[];state.domScore=0;
    state.policy={status:'unchecked',sources:[],findings:[],score:null,grade:null};
    document.removeEventListener('click', onGuardClick, true);
    if (overlay) overlay.destroy();
    clearHighlights();
    overlay = null;
    if(!badgeCount)return;
    badgeCount=0;
    try { chrome.runtime.sendMessage({ type: 'tl:badge', count: 0, level: 'low' }); } catch (e) { /* ignore */ }
  }
  function applySettings(){
    if(observer)observer.disconnect();
    if(settings.enabled&&!hostDisabled()){
      observer ||= new MutationObserver(scheduleScan);
      observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['checked','hidden','aria-checked','aria-hidden','type','disabled','class','style','aria-label','autocomplete',...(mobile?['open','inert','aria-expanded']:[])]});
    }
    evaluatePage();
  }

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const k in changes) settings[k] = changes[k].newValue;
      if(changes.disabledHosts||changes.alwaysHosts||changes.enabled)manualPage=false;
      if(!settings.highlights)clearHighlights();
      applySettings();

    });
    chrome.runtime.onMessage.addListener((msg, _s, send) => {
      if (!msg || typeof msg.type !== 'string' || !msg.type.startsWith('tl:')) return false;
      switch (msg.type) {
        case 'tl:getState': send(serializable()); return false;
        case 'tl:rescan': evaluatePage(true); send(serializable()); return false;
        case 'tl:linked':
          if(!mobile||!ready||!settings.enabled||hostDisabled()||state.policy.status==='loading'){send(serializable());return false;}
          if(!active)evaluatePage(true);
          runPolicy(true).then(()=>send(serializable()));
          return true;
        case 'tl:policy': if(mobile){send(serializable());return false;} if(!active)evaluatePage(true); runPolicy(true).then(() => send(serializable())); return true;
        case 'tl:focus':
          if (msg.kind === 'clause') scrollToClause(msg.id); else overlay && overlay.focusFinding(msg.id);
          send({ ok: true }); return false;
        default: return false;
      }
    });
  } catch (e) { /* not in extension context */ }

  loadSettings().then((s) => {
    settings = s;
    document.addEventListener('change',e=>{
      if(active&&e.isTrusted&&e.target.type==='checkbox')analyzer.markTouched(e.target);
      scheduleScan();
    },true);
    addEventListener('popstate',scheduleScan);
    addEventListener('hashchange',scheduleScan);
    window.navigation?.addEventListener('currententrychange',scheduleScan);
    applySettings();
  });
})();
