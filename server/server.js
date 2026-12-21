#!/usr/bin/env node
/*
 * TrustLens Community Server — zero dependencies (Node >= 22 for node:sqlite).
 *
 * Purpose: let people OPTIONALLY contribute anonymous, aggregate signals ("this site used a fake
 * timer") so the public can see which sites use deceptive design — without anyone's browsing data
 * being collected.
 *
 * Privacy by design
 *   - No accounts, cookies, user IDs, IP storage, or access logs. IPs are only held (hashed with a
 *     per-process random salt) in memory for rate limiting.
 *   - A report contains: site hostname, pattern TYPE counts, policy-risk category ids, two 0-100 scores.
 *     Never page text, URLs/paths, form data, or personal data. Anything else is rejected.
 *   - A site is shown publicly only after K_ANON submissions and dated human review.
 *   - Takedown/right-of-reply: operators can delete a site via the admin endpoint.
 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { DOM_PATTERNS, POLICY_CATEGORIES } = require('./taxonomy');

const MIME = { '.webmanifest': 'application/manifest+json', '.wasm':'application/wasm', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.csv': 'text/csv; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const HOST_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,23}$/;
const BLOCKED_SUFFIX = ['.local', '.localhost', '.internal', '.lan', '.home', '.arpa', '.invalid'];

function createApp(opts = {}) {
  const cfg = {
    dbPath: opts.dbPath || process.env.DB_PATH || path.join(__dirname, '..', 'data', 'trustlens.db'),
    reporting: opts.reporting ?? process.env.COMMUNITY_REPORTING === '1',
    correctionContact: process.env.CORRECTION_CONTACT || '',
    responseTime: process.env.CORRECTION_RESPONSE_TIME || "We aim to acknowledge correction requests within 3 working days and resolve them within 14 calendar days. If we need longer, we will tell the requester why.",
    kAnon: Number(opts.kAnon ?? process.env.K_ANON ?? 3),
    adminToken: opts.adminToken ?? process.env.ADMIN_TOKEN ?? '',
    rateLimit: Number(opts.rateLimit ?? process.env.RATE_LIMIT ?? 20), // reports / hour / client
    trustProxy: (opts.trustProxy ?? process.env.TRUST_PROXY) === true || process.env.TRUST_PROXY === '1',
    webDir: path.join(__dirname, '..', 'web'),
    srcDir: path.join(__dirname, '..', 'src'),
  };
  for(const key of ['kAnon','rateLimit']){
    if(!Number.isSafeInteger(cfg[key])||cfg[key]<1)throw Error(key+' must be a positive integer');
  }
  if(opts.kAnon==null&&cfg.kAnon<3)throw Error('K_ANON must be at least 3');
  if (cfg.dbPath !== ':memory:') fs.mkdirSync(path.dirname(cfg.dbPath), { recursive: true });
  const db = new DatabaseSync(cfg.dbPath);
  db.exec(`CREATE TABLE IF NOT EXISTS reports(
    id INTEGER PRIMARY KEY AUTOINCREMENT, host TEXT NOT NULL, day TEXT NOT NULL,
    dom_score INTEGER NOT NULL, policy_score INTEGER NOT NULL,
    patterns TEXT NOT NULL, categories TEXT NOT NULL, ver TEXT);
    CREATE INDEX IF NOT EXISTS idx_reports_host ON reports(host);
    CREATE TABLE IF NOT EXISTS disputes(id INTEGER PRIMARY KEY AUTOINCREMENT, host TEXT NOT NULL, day TEXT NOT NULL,
      message TEXT NOT NULL, contact TEXT, status TEXT NOT NULL DEFAULT 'open');`);

  // Legacy zeros cannot distinguish unread policies. Preserve the old column for migration only.
  if (!db.prepare('PRAGMA table_info(reports)').all().some(c => c.name === 'checked_score'))
    db.exec('ALTER TABLE reports ADD COLUMN checked_score INTEGER');

  db.exec(`CREATE TABLE IF NOT EXISTS reviews(host TEXT PRIMARY KEY, reason TEXT NOT NULL, reviewed TEXT NOT NULL, last_id INTEGER NOT NULL);
    CREATE TEMP VIEW reviewed_reports AS SELECT r.*, v.reason, v.reviewed FROM reports r JOIN reviews v ON v.host=r.host
    WHERE v.last_id=(SELECT MAX(id) FROM reports WHERE host=r.host);`);

  const salt = crypto.randomBytes(16);
  const buckets = new Map(); // hash(ip) -> {n, reset}
  function limited(req,scope='submission') {
    let ip = req.socket.remoteAddress || '';
    if (cfg.trustProxy && req.headers['x-forwarded-for']) ip = String(req.headers['x-forwarded-for']).split(',')[0].trim();
    const key = scope+':'+crypto.createHash('sha256').update(salt).update(ip).digest('hex');
    const now = Date.now();
    // Fixed windows expire in insertion order. Keep memory bounded under churn.
    for(const [id,entry] of buckets){
      if(entry.reset>now)break;
      buckets.delete(id);
    }
    let b=buckets.get(key);
    if(!b){
      if(buckets.size>=50000)return true;
      b={n:0,reset:now+3600e3};
      buckets.set(key,b);
    }
    return ++b.n>cfg.rateLimit;
  }

  // ---------- helpers
  const json = (res, code, obj, extra) => {
    const body = JSON.stringify(obj);
    res.writeHead(code, Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, baseHeaders(), extra));
    res.end(body);
  };
  function baseHeaders() {
    return {
      'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type',
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'cross-origin',
      'content-security-policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    };
  }
  function readBody(req, limit = 4096) {
    return new Promise((resolve, reject) => {
      if (Number(req.headers['content-length'] || 0) > limit) { req.resume(); return reject(Object.assign(new Error('too large'), { code: 413 })); }
      let size = 0, over = false; const chunks = [];
      req.on('data', (c) => { size += c.length; if (size > limit) over = true; else chunks.push(c); });
      req.on('end', () => (over ? reject(Object.assign(new Error('too large'), { code: 413 })) : resolve(Buffer.concat(chunks).toString('utf8'))));
      req.on('error', reject);
    });
  }
  function normHost(h) {
    h = String(h || '').trim().toLowerCase().replace(/^www\./, '');
    if (h.length > 100 || !HOST_RE.test(h) || BLOCKED_SUFFIX.some((s) => h.endsWith(s))) return null;
    return h;
  }
  function validate(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return 'body must be an object';
    const allowed = new Set(['host', 'patterns', 'categories', 'domScore', 'policyScore', 'v']);
    for (const k of Object.keys(b)) if (!allowed.has(k)) return 'unexpected field: ' + k;
    const host = normHost(b.host);
    if (!host) return 'invalid host';
    const patterns = {};
    if (b.patterns !== undefined) {
      if (typeof b.patterns !== 'object' || Array.isArray(b.patterns) || b.patterns === null) return 'patterns must be an object';
      for (const [k, v] of Object.entries(b.patterns)) {
        if (!DOM_PATTERNS[k]) return 'unknown pattern: ' + k;
        if (!Number.isInteger(v) || v < 1 || v > 50) return 'bad count for ' + k;
        patterns[k] = v;
      }
    }
    const categories = [];
    if (b.categories !== undefined) {
      if (!Array.isArray(b.categories) || b.categories.length > 20) return 'categories must be a short array';
      for (const c of b.categories) { if (!POLICY_CATEGORIES[c]) return 'unknown category: ' + c; if (!categories.includes(c)) categories.push(c); }
    }
    if (!Object.keys(patterns).length && !categories.length) return 'nothing to report';
    const sc = (x) => (Number.isInteger(x) && x >= 0 && x <= 100 ? x : null);
    const domScore = sc(b.domScore ?? 0), policyScore = b.policyScore === undefined ? null : sc(b.policyScore);
    if (domScore === null || (b.policyScore !== undefined && policyScore === null)) return 'scores must be integers 0-100';
    const v = b.v === undefined ? '' : String(b.v).slice(0, 12);
    if (!/^[\w.\-]*$/.test(v)) return 'bad version';
    return { host, patterns, categories, domScore, policyScore, v };
  }

  function isAdmin(req) {
    const match=/^Bearer ([^\s]+)$/i.exec(req.headers.authorization||'');
    if(!match||!cfg.adminToken)return false;
    const supplied=Buffer.from(match[1]), expected=Buffer.from(cfg.adminToken);
    return supplied.length===expected.length && crypto.timingSafeEqual(supplied,expected);
  }
  function validateDispute(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return 'body must be an object';
    for (const k of Object.keys(b)) if (!['host', 'message', 'contact'].includes(k)) return 'unexpected field: ' + k;
    const host = normHost(b.host);
    if (!host) return 'invalid host';
    const message = String(b.message || '').trim();
    if (message.length < 10 || message.length > 600) return 'message must be 10-600 characters';
    const contact = b.contact === undefined || b.contact === '' ? null : String(b.contact).trim().slice(0, 120);
    return { host, message, contact };
  }

  // ---------- queries
  const topFrom = (rows, n = 4) => {
    const tally = {};
    for (const r of rows) for (const [k, c] of Object.entries(JSON.parse(r.patterns))) tally[k] = (tally[k] || 0) + c;
    return Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, n).map(([type]) => type);
  };
  function listSites(q, limit) {
    const like = '%' + String(q || '').toLowerCase().replace(/[\\%_]/g, (m) => '\\' + m) + '%';
    if (!cfg.reporting) return [];
    const rows = db.prepare(`SELECT host, reason, reviewed, COUNT(*) AS reports, ROUND(AVG(dom_score)) AS avgDom, COUNT(checked_score) AS completedChecks, ROUND(AVG(checked_score)) AS avgPolicy, MAX(day) AS lastReported
      FROM reviewed_reports WHERE host LIKE ? ESCAPE '\\' GROUP BY host HAVING COUNT(*) >= ? ORDER BY host LIMIT ?`).all(like, cfg.kAnon, limit);
    return rows.map((r) => {
      const rs = db.prepare('SELECT patterns FROM reports WHERE host=?').all(r.host);
      const cats = db.prepare('SELECT j.value AS c, COUNT(*) AS n FROM reports, json_each(reports.categories) j WHERE host=? GROUP BY j.value ORDER BY n DESC LIMIT 4').all(r.host);
      return { host: r.host, reviewReason: r.reason, reviewDate: r.reviewed, reports: r.reports, avgDomScore: r.avgDom, completedChecks: r.completedChecks, avgPolicyScore: r.avgPolicy, lastReported: r.lastReported, topPatterns: topFrom(rs), topPolicyRisks: cats.map((x) => x.c) };
    });
  }
  function stats() {
    if (!cfg.reporting) return {totalReports:0,publishedSites:0,patterns:[],policyRisks:[],kAnonymity:cfg.kAnon};
    const published=`WITH public_rows AS (
      SELECT * FROM reviewed_reports WHERE host IN
      (SELECT host FROM reviewed_reports GROUP BY host HAVING COUNT(*) >= ?)
    ) `;
    const totals=db.prepare(published+'SELECT COUNT(*) total, COUNT(DISTINCT host) hosts FROM public_rows').get(cfg.kAnon);
    const pat=db.prepare(published+'SELECT j.key AS k, COUNT(*) AS n FROM public_rows, json_each(public_rows.patterns) j GROUP BY j.key ORDER BY n DESC').all(cfg.kAnon);
    const cat=db.prepare(published+'SELECT j.value AS k, COUNT(*) AS n FROM public_rows, json_each(public_rows.categories) j GROUP BY j.value ORDER BY n DESC').all(cfg.kAnon);
    const days=db.prepare(published+"SELECT day, COUNT(*) AS n FROM public_rows WHERE day >= date('now','-29 day') GROUP BY day ORDER BY day").all(cfg.kAnon);
    return {totalReports:totals.total,publishedSites:totals.hosts,kAnonymity:cfg.kAnon,
      patterns: pat.map((r) => ({ type: r.k, label: DOM_PATTERNS[r.k]?.label || r.k, reports: r.n })),
      policyRisks: cat.map((r) => ({ category: r.k, label: POLICY_CATEGORIES[r.k] || r.k, reports: r.n })),
      last30Days: days };
  }
  const csvCell = (v) => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };

  // ---------- static files
  function serveStatic(req, res, pathname) {
    let file;
    if (pathname === '/') file = path.join(cfg.webDir, 'index.html');
    else if (pathname === '/shared/policy-engine.js') file = path.join(cfg.srcDir, 'policy-engine.js');
    else if (pathname === '/shared/i18n.js') file = path.join(cfg.srcDir, 'i18n.js');
    else if (pathname === '/shared/regional.js') file = path.join(cfg.srcDir, 'regional.js');
    else if (pathname === '/shared/warning-reader.js') file = path.join(cfg.srcDir, 'warning-reader.js');
    else file = path.join(cfg.webDir, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''));
    if (!file.startsWith(cfg.webDir) && !file.startsWith(cfg.srcDir)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, baseHeaders()); return res.end('Not found'); }
      res.writeHead(200, Object.assign({ 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }, baseHeaders()));
      res.end(data);
    });
  }

  // ---------- router
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      const p = url.pathname;
      if (req.method === 'OPTIONS') { res.writeHead(204, baseHeaders()); return res.end(); }

      if(p.startsWith('/api/admin/')&&!isAdmin(req)){
        if(limited(req,'admin'))return json(res,429,{error:'Too many attempts'},{'retry-after':'3600'});
        return json(res,401,{error:'unauthorized'});
      }
      if (p === '/api/health') return json(res, 200, { ok: true });
      if (p === '/api/patterns' && req.method === 'GET')
        return json(res, 200, { domPatterns: DOM_PATTERNS, policyCategories: POLICY_CATEGORIES, disclaimer: 'Guideline mappings are approximate and informational, not legal advice.' });
      if (p === '/api/stats' && req.method === 'GET') return json(res, 200, stats());
      if (p === '/api/sites' && req.method === 'GET') {
        const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '50', 10) || 50, 1), 200);
        return json(res, 200, { sample: "Registry summaries describe voluntarily submitted flagged pages. They cannot measure site-wide frequency.", reporting: cfg.reporting, correctionContact: cfg.correctionContact, responseTime: cfg.responseTime, kAnonymity: cfg.kAnon, sites: listSites((url.searchParams.get('q') || '').slice(0, 60), limit) });
      }
      let m;
      if (!cfg.reporting && ['/api/reports','/api/disputes'].includes(p))
        return json(res, 403, {error:'Reporting disabled for the pilot'});
      if ((m = /^\/api\/admin\/sites\/([^/]+)\/approve$/.exec(p)) && req.method === 'POST') {
        if (!cfg.reporting) return json(res,403,{error:'Pilot'});
        const host = normHost(m[1]);
        let reason;
        try { reason = JSON.parse(await readBody(req)).reason.trim(); } catch { reason = ''; }
        if (!host || !reason || reason.length > 300) return json(res,400,{error:'Host and review reason required'});
        const result = db.prepare("INSERT OR REPLACE INTO reviews SELECT host, ?, date('now'), MAX(id) FROM reports WHERE host=? GROUP BY host HAVING COUNT(*)>=?").run(reason,host,cfg.kAnon);
        return json(res,result.changes ? 200 : 409,{approved: !!result.changes});
      }
      if ((m = /^\/api\/sites\/([^/]+)$/.exec(p)) && req.method === 'GET') {
        const host = normHost(decodeURIComponent(m[1]));
        const s = host && listSites(host, 1).find((x) => x.host === host);
        return s ? json(res, 200, s) : json(res, 404, { error: 'No public record for this site (not enough reports yet, or none).' });
      }
      if (p === '/api/export.csv' && req.method === 'GET') {
        const rows = listSites('', 200);
        const csv = ['host,reports,avg_dark_pattern_score,avg_policy_risk_score,completed_checks,last_reported,review_date,review_reason,top_patterns,top_policy_risks,sample']
          .concat(rows.map((r) => [r.host, r.reports, r.avgDomScore, r.avgPolicyScore, r.completedChecks, r.lastReported, r.reviewDate, r.reviewReason, r.topPatterns.join('|'), r.topPolicyRisks.join('|'), "Registry summaries describe voluntarily submitted flagged pages. They cannot measure site-wide frequency."].map(csvCell).join(','))).join('\n');
        res.writeHead(200, Object.assign({ 'content-type': MIME['.csv'], 'content-disposition': 'attachment; filename="trustlens-registry.csv"' }, baseHeaders()));
        return res.end(csv + '\n');
      }
      if (p === '/api/reports' && req.method === 'POST') {
        if (!/^application\/json/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'send application/json' });
        if (limited(req)) return json(res, 429, { error: 'Too many reports from this connection. Try later.' }, { 'retry-after': '3600' });
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (e) { return json(res, e.code === 413 ? 413 : 400, { error: e.code === 413 ? 'Payload too large' : 'Invalid JSON' }); }
        const v = validate(body);
        if (typeof v === 'string') return json(res, 400, { error: v });
        db.prepare('INSERT INTO reports(host,day,dom_score,policy_score,checked_score,patterns,categories,ver) VALUES (?,?,?,-1,?,?,?,?)')
          .run(v.host, new Date().toISOString().slice(0, 10), v.domScore, v.policyScore, JSON.stringify(v.patterns), JSON.stringify(v.categories), v.v);
        return json(res, 201, { ok: true, message: 'Received for human review.' });
      }
      if (p === '/api/disputes' && req.method === 'POST') {
        if (!/^application\/json/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'send application/json' });
        if (limited(req)) return json(res, 429, { error: 'Too many requests. Try later.' }, { 'retry-after': '3600' });
        let body;
        try { body = JSON.parse(await readBody(req, 2048)); } catch (e) { return json(res, e.code === 413 ? 413 : 400, { error: e.code === 413 ? 'Payload too large' : 'Invalid JSON' }); }
        const v = validateDispute(body);
        if (typeof v === 'string') return json(res, 400, { error: v });
        db.prepare('INSERT INTO disputes(host,day,message,contact) VALUES (?,?,?,?)').run(v.host, new Date().toISOString().slice(0, 10), v.message, v.contact);
        return json(res, 201, { ok: true, message: 'Your review request has been recorded. A maintainer will look at it.' });
      }
      if (p === '/api/admin/disputes' && req.method === 'GET') {
        return json(res, 200, { disputes: db.prepare("SELECT id, host, day, message, contact, status FROM disputes ORDER BY status = 'open' DESC, id DESC LIMIT 200").all() });
      }
      if ((m = /^\/api\/admin\/disputes\/(\d+)\/resolve$/.exec(p)) && req.method === 'POST') {
        const r = db.prepare("UPDATE disputes SET status='resolved' WHERE id=?").run(Number(m[1]));
        return json(res, Number(r.changes) ? 200 : 404, { updated: Number(r.changes) });
      }
      if ((m = /^\/api\/admin\/sites\/([^/]+)$/.exec(p)) && req.method === 'DELETE') {
        const host = normHost(decodeURIComponent(m[1]));
        if (!host) return json(res, 400, { error: 'invalid host' });
        const r = db.prepare('DELETE FROM reports WHERE host=?').run(host);
        return json(res, 200, { deleted: Number(r.changes) });
      }
      if (p.startsWith('/api/')) return json(res, 404, { error: 'not found' });
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, baseHeaders()); return res.end(); }
      serveStatic(req, res, p);
    } catch (e) {
      json(res, 500, { error: 'server error' }); // never echo internals
    }
  });
  return { server, db, cfg, close: () => { server.close(); db.close(); } };
}

module.exports = { createApp };

if (require.main === module) {
  const port = Number(process.env.PORT || 8787);
  const app = createApp();
  if (!app.cfg.adminToken) console.log('[warn] ADMIN_TOKEN not set — takedown endpoint disabled');
  app.server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`TrustLens community server on http://127.0.0.1:${port}  (k-anonymity=${app.cfg.kAnon})`));
}
