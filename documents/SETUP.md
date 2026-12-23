# 🛡️ TrustLens — Dark-pattern & fine-print auditor

[TrustLens 1.3 downloads, checksums and test limits](guides/README.md#chapter-releases) · [Ten public pages tested](guides/README.md#chapter-public-pages) · [Android browser setup](guides/README.md#chapter-android-extension)

First-time borrowers and shoppers can practise six financial choices without an account or extension, then print a four-question card. The extension and policy checker show which terms need a closer read. SDG 12.8 motivates consumer education. Inclusion remains a question to test.

## Review II · self-guided route

[Accessible edition instructions](guides/README.md#chapter-accessible-edition) and [ML methods and results](research/README.md#chapter-ml-notes). The generated files are already included. To rerun the offline OCR test set CHROME to your browser executable and run node tests/ocr-e2e.js.

[Money and Spot tricks](guides/README.md#chapter-simulators) work offline and at /#money and /#traps on the local server.

Open [TrustLens offline](research/TrustLens-offline.html) directly in a browser for the no-install version. Rebuild with **node tools/offline.js** after changing the app or generated results. External help links require connectivity.

Start the server with **node server/server.js** from the trustlens project root. Open http://127.0.0.1:8787/#practice for the exercise and http://127.0.0.1:8787/#research for results. Leave COMMUNITY_REPORTING unset. For the desktop extension demo in PowerShell use the two lines below.

    $env:CHROME='C:\Program Files\Google\Chrome\Application\chrome.exe'
    node tools/demo.js

Stop the standalone server first if port 8787 is occupied. For the paper and the evaluation procedure see [Review II](research/README.md#chapter-review-ii), [protocol](research/README.md#chapter-protocol), [paper](research/TrustLens.tex) and [decision cards](research/Decision-cards.pdf).

## What's in the box

| Part | Where | What it does |
|---|---|---|
| **Browser extension** (Chrome/Edge, Manifest V3) | `manifest.json`, `src/`, `popup/` | DOM analyzer highlights dark patterns live on the page; local NLP engine scores Terms/Privacy clauses; popup with risk score, Hindi/Kannada/English, complaint drafter, reporting disabled |
| **Community backend** | `server/` | Zero-dependency Node + SQLite API: anonymous reports, moderated, stats, open-data CSV, takedown endpoint |
| **Community frontend** | `web/` | Self-guided practice, printable checklist, regression dashboard, *Check a policy* tool (runs in-browser), Learn & act guide, SDG/ethics page |
| **Demo pages** | `demo/` | A deliberately predatory loan page + T&C to try everything |
| **Tests & benchmark** | `tests/` | Unit and integration tests, a labelled policy benchmark, and a real-Chrome end-to-end test |

## Quick start

```bash
cd ~/trustlens
npm ci --ignore-scripts  # locked OCR runtime, English, Hindi and Kannada data and test tools
node tools/bundle-ocr.js
node tools/train.js
node tools/offline.js

# 1) Community server + website  (http://localhost:8787)
ADMIN_TOKEN=change-me K_ANON=3 node server/server.js

# 2) Load the extension
#    chrome://extensions → Developer mode → Load unpacked → select this folder

# 3) Try it: serve the demo and open it
python3 -m http.server 8000 --directory demo      # then visit http://localhost:8000/loan-app.html
```

Open the popup on the demo page: you'll see fake timers, pre-ticked boxes, the hidden "no", a cookie banner without Reject,
and a ~99/100 policy score (the page links to `terms.html`, which is fetched and analysed locally and highlighted clause-by-clause).
Community reporting is disabled by default. Use fictional pages only.

> Pages opened from `file://` need "Allow access to file URLs" for the extension; serving over `http://localhost` avoids that.

## How the detection works

**DOM analyzer (`src/dom-analyzer.js`)** — heuristics over visible text, computed styles and layout:
fake/frozen/reload-resetting countdown timers (it re-reads the timer after a few seconds and compares across reloads),
urgency & scarcity & social-pressure wording, pre-ticked add-ons/consent (ignores boxes you touched), bundled consent,
confirmshaming, hidden or low-contrast opt-outs, lopsided button sizes, cookie banners without Reject, tiny-print fees,
auto-debit/free-trial traps, contact/SMS/call-log permission requests. Highlights are drawn in a closed Shadow DOM so the page can't tamper with them.

**Policy engine (`src/policy-engine.js`)** — a small, transparent, *local* weighted-feature model:
clause segmentation with offsets → per-category anchor phrases + boosters/mitigators + negation ("we do **not** sell…") →
uncalibrated logistic transform → 0–100 score. Interest rates are annualised (0.1 %/day ≈ 36.5 %/yr). 15 categories including contact access,
harassment-based recovery, data sale, auto-debit, high cost, non-refundable, arbitration waiver. It is deliberately simple and auditable;
it is **not** a trained neural network and hasn't been validated on a large labelled corpus (see limitations).

## Pre-agree guard

On a checked page with a medium or high warning, clicking a commit button such as **"I Agree"**, **"Get Money Now"**
or **"Pay"** first shows a short dialog with the top reasons. The user can **Go back** (or press Esc) or **continue** — it never blocks permanently, it
ignores cookie banners, and each qualifying action is checked separately. It can be turned off in Settings.

## How good is the policy checker? (measured, not assumed)

`npm run eval` scores the engine against hand-labelled clauses (`tests/fixtures/labelled-*.json`, clause-level, multi-label).

| Set | n | Precision | Recall | Note |
|---|---|---|---|---|
| dev + held-out + test | 129 | 1.00 | 1.00 | **Tuned on** — regression guard only, not a quality claim |
| final | 30 | 1.00 | 0.63 | Regression only after tuning |

See [counts and sampling plan](guides/README.md#chapter-policy-regression). No independent performance estimate is available.

## Privacy model

* Scanning and scoring happen in the browser. There is no telemetry, no account, no cloud model.
* The extension requests same-origin policies only. Links with credentials or query strings and all redirects are blocked (no cookies/referrer; private IPs blocked).
* No pilot report uploads.
* Three submissions can come from one person. Each publication requires human approval with a reason and date.

## API (community server)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/reports` | Submit anonymous report (strict schema, 4 KB limit, rate-limited) |
| GET | `/api/stats` | Aggregate counts, top tricks/risks, last-30-days |
| GET | `/api/sites?q=&limit=` · `/api/sites/:host` | Public registry (moderated) |
| GET | `/api/patterns` | Taxonomy with plain explanations and closest CCPA guideline |
| GET | `/api/export.csv` | Open data |
| POST | `/api/disputes` | Site operator's right of reply / review request (strict schema, rate-limited, never public) |
| GET · POST | `/api/admin/disputes` · `/api/admin/disputes/:id/resolve` | Maintainers read and resolve review requests (Bearer `ADMIN_TOKEN`) |
| DELETE | `/api/admin/sites/:host` | Takedown (Bearer `ADMIN_TOKEN`) |

Env: `PORT`, `HOST`, `DB_PATH`, `K_ANON`, `RATE_LIMIT`, `ADMIN_TOKEN`, `TRUST_PROXY=1` (behind a reverse proxy; set a real TLS front-end for production).

## Tests

```bash
node tools/research.js   # regenerate regression dashboard
node tools/checkout-audit.js # run 24 constructed checkout states
node tests/web-e2e.js    # requires CHROME
npm test                 # unit + server + i18n + benchmark tests (node:test)
npm run eval             # precision/recall of the policy engine (add --verbose for per-category)
node tests/e2e.js shot.png   # real Chrome: loads the extension, scans the demo, checks highlights/timer/policy
```

## Limitations & next steps

* Heuristics → false positives/negatives; always read important terms yourself.
* Policy rules miss unfamiliar wording. Collect new provider-separated examples before estimating performance.
* Analysis targets English-language policies; Hindi/Kannada **explanations** exist but were AI-drafted — get native-speaker review before release.
* Sites that render policies via JavaScript may not be readable by the fetcher (use the paste box).
* Production hosting needs TLS, moderation, backups and a published takedown contact. Firefox/Safari builds are not included.
* Not legal advice; guideline mappings are approximate.

MIT licensed · open data CC BY 4.0

Leave COMMUNITY_REPORTING unset for demonstrations. Outside the pilot only, enabling it with 1 opens intake. Configure CORRECTION_CONTACT and CORRECTION_RESPONSE_TIME before launch. An authenticated maintainer reviews submissions and posts a JSON reason to POST /api/admin/sites/:host/approve using the admin bearer token. The server dates approval and hides the listing after any further submission.

Registry summaries describe voluntarily submitted flagged pages. They cannot measure site-wide frequency. Listings are alphabetical. Use fictional sites for all public demonstrations.

We aim to acknowledge correction requests within 3 working days and resolve them within 14 calendar days. If we need longer, we will tell the requester why.

[Manual checks](guides/README.md#chapter-manual-checks)

## Automatic checks in Chrome

The extension checks for combinations of English payment, signup, consent and borrowing signals on ordinary HTTP and HTTPS pages. A single keyword does not trigger the full analyzer. It runs locally and can read linked policy pages without cookies when automatic policy reading is enabled. This creates requests to the linked sites. Community reporting stays disabled.

Chrome site access allows automatic checks and background policy requests. Switching to activeTab alone would require a user gesture. Storage keeps preferences, including only sites you explicitly set to Always or Never. Offscreen supports local PDF parsing. No site risk list is maintained.

Choose Settings and the site mode to override Automatic. Never stops automatic scans. Scan this page requests a check for this page only. Dismiss hides the current warnings. A new risk can bring back the card. Silence is not a safety assessment. The bounded check may miss embedded frames, unusual labels, unsupported languages or late controls on very long pages.

## Quick check on a phone

The installed web app opens the checker. On the website choose Check text or image. Paste English text or choose **Screenshot language** before selecting a cropped PNG, JPEG or WebP. Remove private details first. Compare the editable text against the image, including amounts and dates. For Hindi or Kannada text, correct errors, confirm any screenshot text and choose the experimental button. It covers selected recurring payment, processing fee and cancellation phrases. See the [scope and audit](research/README.md#chapter-phase-4). For English, correct any OCR errors, tick the comparison box, select Analyse text and check the action. View details contains all supporting excerpts. The suggested next step cannot establish that a product is safe.

If Windows PowerShell blocks npm.ps1, use `npm.cmd test` and `npm.cmd run eval`. There is no need to change execution policy.

### Android checker and share receiver

From the repository root on Windows, run node tools/offline.js and then ./android/build.ps1 in PowerShell with Android SDK platform 35, build tools 36.0.0 and the Android Studio JDK installed. Override -Sdk and -Jdk if needed. This creates TrustLens-share.apk locally with a temporary test signing identity. A fresh signature is generated per build, so it is unsuitable for production updates. The APK and signing key stay outside Git.

Use a dedicated test device with current Android System WebView. If Android rejects a signature change, uninstall only the old TrustLens test build before installing the new APK. This removes its local app data.

1. Launch TrustLens from the app drawer. Paste fictional text or select Screenshot language and choose a cropped PNG, JPEG or WebP up to 8 MiB. Alternatively use Share → TrustLens for one image or up to 50,000 characters. Shared images start in English. If reading fails, change Screenshot language to retry. For a partial read, select the correct language and choose the file again.
2. Compare every amount and date with the original, edit mistakes and tick the confirmation. Tap Analyse text. The warning and Read aloud appear inside TrustLens. Full analysis covers English. Hindi and Kannada check selected recurring payment, fee and cancellation phrases only. Native review pending.
3. Set the interface language for the explanation. Open Aa · Accessibility → Install offline voices in the APK. Choose the matching language if the Android speech engine offers it. The system may need connectivity for installation. Return and check the voice list. Test Read aloud and Stop in airplane mode. Browser users can follow the operating system instructions under Accessibility.
4. Screenshots are enabled inside TrustLens. Use fictional material only. If another app blocks capture, use permitted text sharing or type a fictional example. TrustLens does not monitor or draw over other Android apps. No Android internet or broad storage permission is requested.

**Android 1.3 photo import** — The native picker and Share target also accept JPEG camera photos, HEIC, HEIF and AVIF when Android can decode them. The picker requests local files only. The original file stays untouched. The app checks the source against 40 MiB and 120 megapixel limits. Supported screenshots within the web limits pass through. Other supported images are sampled, oriented using available EXIF data and converted to JPEG locally. The converted image must fit within 8 MiB. The web checker itself still accepts PNG, JPEG and WebP up to 8 MiB, 16 megapixels and 12,000 pixels tall.

For a device check, use a fictional printed monthly charge with a decimal amount. Try both the picker and Share with the same image, then repeat with a rotated large JPEG and an HEIC on a compatible phone. Check orientation and the exact amount against the original. Verify that a corrupt image never produces a clean result, and that a readable screenshot still works afterward. Stop if the device runs low on memory. A successful conversion does not guarantee correct transcription.

Pending device checks include share-sheet discovery, text and PNG/JPEG/WebP forwarding in airplane mode, missing URI access, oversized input, cropped or mixed-language OCR, TalkBack, low-memory startup and actual time to a decision. A desktop browser test of the input bridge alone cannot certify Android behavior.

### Community server safeguards

Reporting stays disabled by default. The minimum configured submission count is three. This counts submissions only and gives no assurance of anonymity or independent authorship. Raising the threshold alone would not prevent duplicates. Publication still requires a dated human decision with a reason. Public totals, pattern counts and daily history use only currently approved groups. A new submission removes that group from public results until reviewed again.

Rate limits apply per running process, with separate windows for invalid administrator requests and public submissions. Memory is capped at 50,000 active buckets. These controls do not provide a shared quota across serverless instances. Require trusted proxy configuration and a deployment-level shared limiter before enabling public submissions. Keep secrets outside the repository. Administrator routes require a Bearer authorization header.
