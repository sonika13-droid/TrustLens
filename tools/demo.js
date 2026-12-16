#!/usr/bin/env node
// One-command interactive demo:  node tools/demo.js
// Local-only fictional site and self-guided practice.
const puppeteer = require('puppeteer-core');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server/server.js');

const ROOT = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const HOST = 'quickcash.example.com';
const DEMO_PORT = Number(process.env.DEMO_PORT || 8010);

(async () => {
  const db = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trustlens-demo-')), 'demo.db');
  const app = createApp({ dbPath: db, reporting: false });
  await new Promise((res, rej) => app.server.once('error', rej).listen(8787, '127.0.0.1', res));

  const demoDir = path.join(ROOT, 'demo');
  const site = http.createServer((req, res) => {
    const f = path.join(demoDir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+$/, '/loan-app.html'));
    if (!f.startsWith(demoDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(fs.readFileSync(f));
  });
  await new Promise((res, rej) => site.once('error', rej).listen(DEMO_PORT, '127.0.0.1', res));

  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: false, defaultViewport: null,
    userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'trustlens-chrome-')),
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--disable-extensions-except=' + ROOT, '--load-extension=' + ROOT, '--no-first-run', '--no-default-browser-check',
      '--disable-features=DisableLoadExtensionCommandLineSwitch,DisableDisableExtensionsExceptCommandLineSwitch',
      `--host-resolver-rules=MAP ${HOST} 127.0.0.1`, '--window-size=1280,900'],
  });
  const [first] = await browser.pages();
  await first.goto(`http://${HOST}:${DEMO_PORT}/loan-app.html`);
  const web = await browser.newPage();
  await web.goto('http://localhost:8787/#practice');
  await web.bringToFront();

  console.log('\nTrustLens demo is running.\n  Demo loan page : http://' + HOST + ':' + DEMO_PORT + '/loan-app.html\n  Community site : http://localhost:8787\n  Close the Chrome window (or Ctrl+C) to stop.\n');
  const stop = () => { try { app.close(); site.close(); } catch (e) { /* ignore */ } process.exit(0); };
  browser.on('disconnected', stop);
  process.on('SIGINT', async () => { await browser.close().catch(() => {}); stop(); });
})().catch((e) => { console.error(e.code === 'EADDRINUSE' ? 'Port 8787 (community) or DEMO_PORT is already in use — free it or set DEMO_PORT=<other>.' : e); process.exit(1); });
