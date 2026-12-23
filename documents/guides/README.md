# User and demonstration guide

## Five-minute demonstration

Start with [Paperbird](https://trustlens-taupe.vercel.app/practice/basket.html). Ask what the notebook costs. Reveal the preselected ₹79 extra and remove it. Show the change from ₹578 to ₹499. Then open [Orbit Lessons](https://trustlens-taupe.vercel.app/practice/trial.html). Ask what happens after the free week. Pause at the agreement and remove renewal. Both checkouts are fictional. No payment occurs.

Switch to the phone. Use the saved public examples and show how to confirm the wording. Demonstrate an uncertain price before presenting the technical results. Ask the judges which detail they would check first. The goal is a better decision. Human benefit remains unmeasured.

## Contents

- [TrustLens • Review II audit and rehearsal](#chapter-review-ii-walkthrough)
- [TrustLens · Independent learning guide](#chapter-accessible-edition)
- [TrustLens — Android Chromium Extension (Experimental)](#chapter-android-extension)
- [Human checks before facilitation](#chapter-manual-checks)
- [Phase 1 integration review](#chapter-phase-1-integration)
- [Policy regression only](#chapter-policy-regression)
- [Self-guided practice, privacy and corrections](#chapter-privacy-and-ethics)
- [Ten public terms pages checked on 2026-12-22](#chapter-public-pages)
- [TrustLens 1.3 release record](#chapter-releases)
- [Intended contributions to sustainable development](#chapter-sdg)
- [TrustLens · Two activities to try on your own](#chapter-simulators)
- [TrustLens consumer and technical threat model](#chapter-threat-model)

---

<a id="chapter-review-ii-walkthrough"></a>

# TrustLens • Review II audit and rehearsal

BMSIT&M · 1BSOP308 · 60 marks. Use the [college diary](../college/BMSIT-Project-Diary.docx) for assessment criteria. The [release record](#chapter-releases) covers 1.3. The refreshed web, offline and Android app builds include crop controls. Previously installed apps require an update.

## What to finish first

| Marks | Show the committee | Work still open |
|---|---|---|
| Design · 10 | Trace a checkbox from the DOM analyser to the warning. Trace a photo from local OCR to editable text to policy rules. | Prepare a one-slide diagram. Explain the trade-off between silence and missed warnings. |
| Data and validation · 10 | Show the 30 English regression examples, the missed clauses, and the [OCR comparison](../research/README.md#chapter-ocr-evaluation). | New provider-separated evaluation with two independent readers remains pending. Record disagreements and resolve them before scoring. |
| Implementation · 15 | Demonstrate the fictional checkout, local checker, a refusal, mobile layout and offline handout. | Rehearse on the actual presentation laptop. Retest the exact phone build before presenting it as tested. |
| Ethics · 5 | Fictional screens, reporting off, editable text, consent and no public participant records. | Fill the private study contact and retention fields. Verify a working correction contact before public recruitment. |
| Viva · 5 | Explain one correct detection, one missed risk and a harmless choice. | Rehearse a timed talk and concise answers. |
| Documentation · 10 | Paper draft, reproducible data, study kit and diary template. | Finalise the separate Word or LaTeX report, authors, guide, references, weekly evidence, contributions and signatures. Check both report and paper in Turnitin. The diary specifies below 15% each. Confirm submission dates with the guide. |
| Societal contribution · 5 | Show what a first-time shopper can learn without installing software or keeping an account. | Obtain guide approval for the self-guided study. Document real use if approved, maintenance ownership and review dates. |

No completed departmental report, slide deck, signed diary, similarity results or independent human outcomes were verified in the repository. Keep private records outside Git and cloud sync.

## Photo check

Use a fictional image for the demonstration. In offline Chrome at 360 CSS pixels, one illustrated document gave 23 review rows. Selecting the body text reduced that to two. Five of six manually selected phrases matched on the whole page and six matched inside the selected area. This measures a hand-selected area on one document, with no independent labels. It does not establish overall OCR accuracy. The same test read a two-line Hindi fixture and a three-line English, Hindi and Kannada fixture with both 249 values in each. Repeated copies were identical and counted once. No private images or transcriptions are included.

If the crop button is disabled, move the boundaries apart. A selected area must fit within four million pixels and encode to at most 8 MiB. The button replaces the current draft. Always compare again after a retry.

## Before the panel

1. Open [the offline build](../research/TrustLens-offline.html) in Chrome. Bookmark [the live backup](https://trustlens-taupe.vercel.app/). Open [the decision cards](../research/Decision-cards.pdf), [paper draft](../research/TrustLens.pdf) and [blank study kit](../Study-Kit/README.md).
2. Use a fictional text image and a blank image. Avoid certificates, customer data and real transactions. Charge the phone and check its language and local voice selections.
3. From the trustlens folder in PowerShell with the existing dependencies installed, run the following. Leave the window open. Close any previous copy of the demo first.

```powershell
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node tools/demo.js
```

The demo opens practice and a fictional loan in a separate Chrome profile. If the extension fails to load, use chrome://extensions in that profile, enable Developer mode, choose Load unpacked and select the folder containing manifest.json. Refresh the loan tab. If time is short, start with the offline page. Stop the demo with Ctrl+C afterward.

## Seven-minute walkthrough

| Time | Action and talking point |
|---|---|
| 0:00 | Ask “Would you pay ₹690 for a ₹600 bag?” Explain that a shopper can learn to check preselected extras, renewal, fees and cancellation. SDG 12.8 is the main intended contribution. Inclusion under 10.2 is a question to evaluate. |
| 0:30 | **Spot tricks** → rain cover. Compare the total before and after removing the ₹90 extra. Show the restarting timer and explain why to pause and check. |
| 1:15 | **Money** → compare ₹10,000 offered with ₹8,301 received. Untick ₹499 insurance. The borrower gets ₹8,800. ₹12,000 repayment stays fixed in this fictional example. Only ₹499 is optional. |
| 2:00 | **Check text or image** → paste “Your music plan is billed monthly until you cancel.” Select **Analyse text**. Point to the evidence, consequence and action. Then try “At every new moon we take another fifty rupees from your saved wallet until you write to us.” Check the repeat payment yourself even if no warning appears. |
| 2:50 | Select the correct screenshot language before importing. For mixed text choose Mixed. Compare both 249 values with the image. Expand remaining lines if shown. Choose **Show region** to inspect a line. If artwork interferes, use **Crop and read again**, frame only the text, then replace the draft. Check dates, currency and decimals. Edit, confirm and analyse. Try the blank image and explain why an unreadable result cannot establish safety. |
| 4:00 | Switch to the desktop fictional loan. Identify the ₹499 insurance, open the warning, click **Get Money Now** and go back from the pause. Remove the extra. Mobile Edge is advisory only. If available show the phone warning on the separate fictional ₹49 checkout. |
| 5:00 | **Aa · Accessibility** → larger text. Try the language menu and local speech if installed. Show the printable card. Select the preferred language before starting the learning check. |
| 5:40 | **Practise → Compare my skills before and after practice**. Show the first decision and a reason. Explain six unaided choices, six guided practice examples and six new unaided choices. The scored questions are English. Use a separate tab for the rest of the demo. |
| 6:20 | **Evidence** → show missed clauses and export options. Give the limits below. End with “Can a learner spot the next unwanted charge independently?” |

## Evidence and viva

- The frozen policy set contains 30 passages. The engine detected 12 of 19 positive labels and missed seven. Precision 1.00, recall 0.63, F1 0.77. Multiple labels can occur in one passage. These are familiar regression cases. A warning-free result does not prove safety.
- The recorded adaptive OCR comparison reduced character error from 19.1% to 4.0% on synthetic text. Exact financial amounts stayed at 6/10. This is why the reader must verify amounts. The new crop controls have no population-level accuracy estimate.
- OCR uses trained local Tesseract models. Rules explain matches. A separate statistical comparison addresses wording variation. Explain the layers separately. Offline file checks stay local. Opening linked policies can cause network requests.
- [Ten public terms pages](#chapter-public-pages) completed selected desktop compatibility checks. Five required a manual scan at observation. Use fictional pages in the panel.
- For a shorter demo use Spot tricks, Money, the text checker and Evidence. Leave the extension and OCR ready for questions.

## Independent validation

Obtain approval first. Follow the [study protocol](../research/study/README.md#chapter-protocol) and print the [fieldbook](../Study-Kit/TrustLens-Fieldbook.pdf). Invite 10–15 consenting adults individually. Alternate AB and BA, avoid coaching, record correct action plus reason, track false alarms on harmless choices and retain incomplete counts. Enter anonymous returns in a private copy of Human-Study.xlsx. Leave the public templates blank. Report limits of a small voluntary sample.

Separately use the [independent evaluation plan](../research/README.md#chapter-phase-3) for 40–50 concern/benign pairs across five areas, two blinded readers and reconciled labels. Keep provider families separate. Use Detector-Validation.xlsx for aggregates. Arrange native Hindi and Kannada review, actual audio, TalkBack and 200% zoom. Never claim reduced losses or improved learning before collecting appropriate evidence.

---

<a id="chapter-accessible-edition"></a>

# TrustLens · Independent learning guide

Open [the standalone edition](../research/TrustLens-offline.html) in a current browser. Choose Home to start with the receipt, or Practise to complete the six questions. You do not need an account, an instructor or an internet connection. External help websites require a connection.

## Try this in five minutes

1. Choose **Accessibility**. Switch on senior mode or high contrast, adjust the text size and test Read aloud on the Money page. Stop ends speech. Only locally installed voices matching the content language are used. If unavailable, install a device voice or use your screen reader. Controls reset on reload.
2. In **Spot tricks**, untick the cover. Compare the bill. In **Money**, try removing insurance. Repeat in Hindi or Kannada if helpful. Changing the language resets the current exercise. Translations await native review.
3. Choose **Check text or image**. Set **Screenshot language** to English, हिन्दी or ಕನ್ನಡ before choosing the file. Use a clear, cropped screenshot of a fictional checkout in one language. PNG, JPEG and WebP files up to 8 MB and 16 million pixels are supported. Do not select a real statement, ID or other private file.
4. Compare the editable text with the image, particularly amounts, dates and words like “not”. For English, check the currency, decimals and dates, correct errors and tick the confirmation before selecting **Analyse text**. Each edit resets confirmation. A skipped-line message means you should compare against the original. OCR can silently omit words or digits even without that message. With Hindi or Kannada text, verify the transcription and select the experimental check for recurring payments, processing fees or cancellation restrictions. The limited rules and translations await native review. Words or lines can be missed even when some text is readable. A failed read leaves the field empty. Crop more tightly or type the passage manually. OCR may still make mistakes. It reads words only and cannot infer whether a checkbox was selected. The extension separately inspects live page controls.
5. The rule engine highlights known patterns. A separate experimental notice appears when both local classifiers flag the text. Neither silence nor an alert establishes that an offer is safe or unlawful.
6. In **Practise**, answer all six questions. The learning plan groups the results by optional extras, repeat payments, loan costs and privacy. Print it or save it as PDF before navigating away. The links suggest skills to practise. Scores are limited to those six examples. They do not measure financial vulnerability or personal ability.

## Offline web application

The standalone HTML file works directly. To use the installable PWA instead, start **node server/server.js** from the trustlens project root, then open http://127.0.0.1:8787/ in Chrome on that computer. Wait for the first load and choose **Install or use offline** at the bottom. Use the browser's installation command where available. For a phone on a different device the site needs an accessible HTTPS deployment. Localhost points to the device itself. The [hosted release](https://trustlens-taupe.vercel.app/) can differ from local development branches. Check the build before recording results.

The service worker caches the public app, bundled English, Hindi and Kannada OCR, classifier, public comparison tables and pattern descriptions. It excludes registry queries and form submissions. Changing offline assets requires updating the cache version in web/sw.js before deploying. The single-file edition has no service worker.

## Privacy and limits

Processing runs on the device. The application does not send screenshots to an OCR service or save them to browser storage. The language selection may be saved. The input and results clear on navigation. A downloaded or printed report stays wherever you choose to save it. Local speech skips the pasted source and quoted excerpts. The scored literacy rounds and full policy checker use English. The experimental regional check covers only three topics. The two simulators and decision cards include Hindi and Kannada drafts.

See [the technical supplement](../research/README.md#chapter-ml-notes) for the limits of model evaluation.

---

<a id="chapter-android-extension"></a>

# TrustLens — Android Chromium Extension (Experimental)

This guide documents the experimental Android Manifest V3 build of **TrustLens**, initially targeting **Microsoft Edge Canary for Android**. It reuses the desktop detection engines and multilingual UI while adapting manifest permissions, packaging, and warning placement for mobile screens.

> **Status:** Verified in desktop Chrome touch emulation (`320px`–`768px`) and automated unit/CRX tests. Phase 5 also verified selected flows on one physical Samsung phone in Edge Canary. See section 6 for limits.

---

### Read a warning aloud

On a fictional checkout, tap **Read aloud** directly on the card or beside a warning in the popup. Open the speed and voice settings to adjust playback. Pause, resume or stop as needed. If the card cannot fit around payment controls, open the popup.

The reader requests a matching local English, Hindi or Kannada voice. If none is offered, use the written guidance or check offline voices in device speech settings. Browser support varies. There is no online fallback. Hindi and Kannada wording awaits native review.

**Physical Edge checks still required** — With a fictional fee, test each installed voice offline on both surfaces. Confirm that only the warning title, explanation and action are spoken. Verify that the quoted fee and page text are omitted. Check missing voices, TalkBack navigation, 200% zoom, stop on dismissal and access to Pay and Cancel. Record actual results separately from simulated speech.

### Check linked terms on demand

Open the extension popup on a fictional checkout and tap **Check linked terms**. Automatic checks and **Scan this page** stay on the page. Only the linked check requests documents from the site. It needs connectivity and the site can observe the request, including the IP address. The extension asks the browser to omit credentials and referrers. Requests do not send the checkout text to a TrustLens service.

The Android content script checks up to two visible links with standard terms or privacy paths on the same scheme, host and port. Examples include /terms, /legal/terms-of-service and /privacy-policy. Fragments share one request. Query strings, embedded credentials, redirects and other origins are excluded. No background worker, additional permissions or PDF reader are required.

Open details to see which checks completed. Only UTF-8 English HTML or plain text of at least 400 trimmed characters and at most 512 KiB per response is considered. The request deadline is 10 seconds. Short, translated or script-rendered policies may be missed. A response passing these checks can still omit content. If a check is incomplete, read the original terms yourself. Results are temporary and may clear when the page changes.

On physical Edge, verify a standard link, a redirect, offline mode, a disabled site and a checkout with no eligible link. Confirm that no automatic request occurs and that failed checks never receive a score.

## 1. Architecture & Shared Codebase

Instead of maintaining a separate browser or duplicating the detection engines, [tools/extension-build.js](../../tools/extension-build.js) generates isolated `desktop` and `android` extension directories from the same source files under `data/extensions/` (gitignored):

- **Shared without modification:**
  - `src/policy-engine.js` — local weighted-feature policy clause scorer
  - `src/i18n.js` — English, Hindi (`hi`), and Kannada (`kn`) translations (Hindi/Kannada pending native review)
- **Shared with Android-aware adaptation:**
  - `src/dom-analyzer.js` — dark-pattern DOM heuristics (`prechecked`, `urgency`, `scarcity`, `countdown`, `fake_timer`, `confirmshaming`, `hidden_optout`, `lopsided_choice`, `bundled_consent`, `fine_print`, `auto_debit`, `trial_trap`, `permission_request`)
  - `src/content.js` — closed Shadow DOM warning card, SPA/DOM mutation observer, per-site mode (`auto` / `always` / `never`), manual rescan
  - `popup/popup.html`, `popup/popup.css`, `popup/popup.js` — mobile viewport (`width=device-width,initial-scale=1`), ≥44px touch targets, page-only controls
- **Android-only adapter (`src/android.js`):**
  - Detects explicit positive-amount `extra_fee` (e.g., processing/convenience/platform/handling fees) and `basket_extra` ("automatically added to your basket/cart/order") on visible non-editable nodes while ignoring zero fees, negated wording, and separate order totals.
  - Excludes `[contenteditable]`, `textarea`, `[role=textbox]`, `[hidden]`, `[inert]`, and `[aria-hidden=true]` from evidence.
  - Implements `place(card, details)` using `window.visualViewport` and bounding boxes of interactive controls (`nav`, `header`, `footer`, `button`, `input`, `a[href]`, `select`, `textarea`, `iframe`, `video`, etc.) so the warning card only appears in an unobstructed band (≥180px height, `width >= 240`, `height >= 280`, no open `<dialog>` modal).

---

## 2. Desktop vs. Android Compatibility Matrix

Microsoft lists Android API families in its [Edge API matrix](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support). These entries describe platform capabilities. We have only run this extension in desktop Chrome.

| Capability | Desktop Chrome | Android target and remaining check |
|---|---|---|
| MV3, top-level content scripts | Automatic at document idle | Confirm injection and site grants on HTTP and HTTPS in Canary |
| Action popup | Toolbar | Android action API listed. Check actual menu, sizing and focus |
| Local storage | Preferences | Android API listed. Verify persistence after restart |
| Runtime and tabs | Popup messaging | Both listed. Test active-tab selection and recovery after suspension |
| Background worker | Badge and policy fetching | Omitted. No mobile worker lifecycle dependency |
| Host permissions | Limited same-origin policy requests | No explicit fetch grants. Static match patterns still request access to HTTP and HTTPS pages |
| Offscreen documents | Local PDF extraction | Listed for Android but intentionally omitted along with PDF files |
| Private browsing | Browser settings | Manifest requests exclusion. Verify on the device |

The broad [content-script match warning](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) reflects automatic page inspection. Only explicit site preferences and settings persist in extension storage. Timer state is in memory. The popup receives the current host and matched excerpts locally. Do not use sensitive pages during testing.

---

## 3. Mobile Detection Methodology & Privacy Guarantees

- **On-device only:** All DOM and clause analysis runs locally in the content script; no page data is sent to a TrustLens server.
- **Advisory, never blocking:** Warnings never intercept payment clicks, disable checkout buttons, or prevent dismissal. When insufficient screen space is available (e.g., narrow viewports with open modals or crowded sticky bars), the in-page card stays hidden and findings remain accessible via the toolbar popup.
- **No false certainty:** Absence of warnings never implies a site is safe; TrustLens highlights matched evidence, plain-language consequences, and a single next step.
- **Per-site control & private browsing:** Users can set a site to `Auto`, `Always` or `Never` in the popup. Manual scans respect `Never` and storage failures (`fail closed`). Community reporting remains disabled.

---

## 4. Packaging & Experimental Sideloading (Edge Canary Android)

> **Experimental vs. Public Distribution:** Sideloading a `.crx` via Edge Canary Developer Options is strictly for **local developer testing**. Public distribution requires store review and verified publisher signing.

### Build & Pack Locally

1. Set `CHROME` to a local Chromium/Chrome/Edge executable (used only as the CRX3 packer):
   ```powershell
   $env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
   node tools/pack-android.js
   ```
2. Outputs:
   - Unpacked Android extension directory: `data/extensions/android-<id>/`
   - Packed CRX3 file: `data/extensions/android-<id>.crx`
3. **Signing key security:** `tools/pack-android.js` stores the RSA-2048 signing key at `%LOCALAPPDATA%\.trustlens-signing\canary.pem` (outside the Git repository) and throws an error if pointed inside the repo. Never commit `.pem`, `.crx`, or `data/extensions/`.

### Verify before installation

Packing now requires the original signing key and verifies the generated file before reporting success. To check an existing CRX independently, use a trusted checkout of this branch. No private key or network connection is required for verification.

```powershell
node tools/pack-android.js --verify .\data\extensions\android-rlEB7u.crx
```

Substitute your own file path. Stop on any error. The verifier supports the single RSA-2048 proof layout generated by this project’s Chrome packer. It checks the public key fingerprint, extension ID and signature over the signed header and archive using [Chromium’s CRX3 format](https://github.com/chromium/chromium/blob/main/components/crx_file/crx3.proto). A different packing format needs review. A valid signature alone cannot establish that the package is current or its contents are safe.

Compare the complete SHA-256 with a trusted build record before installation. The Phase 5 test build is local only. Its SHA-256 is `ad9e81f052e4dcea08e6bbb39ae94afac9edf5643ed65f709673c46425bdc7b5`. A new build can have a different digest.

### Install on Microsoft Edge Canary (Android)

1. Install the official Edge Canary app on a test device. Record its build. Use a profile without personal accounts.
2. Copy the experimental CRX to Downloads. Compare its SHA-256 on the device with the verified local build or corresponding trusted release.
3. In Settings → About Microsoft Edge, tap the build number five times. Look in Developer options for **Extension install by crx**. This experimental route is described in [Microsoft’s project runbook](https://github.com/microsoft/amplifier-browser-bridge/blob/main/docs/ANDROID.md). Availability varies. If missing, blocked or disabled, stop. Do not bypass browser protections.
4. Select the file, read the access prompt, and confirm only if acceptable. Check that the extension remains enabled after restart.
5. Serve the fictional page over HTTP. With an authorized USB test device, run the following from the project root in PowerShell. Open http://127.0.0.1:8765/mobile-checkout.html on the phone. Stop the server with Ctrl+C and remove the USB mapping with `adb reverse --remove tcp:8765` when finished.

```powershell
adb reverse tcp:8765 tcp:8765
python -m http.server 8765 --bind 127.0.0.1 --directory demo
```

### Uninstall & Revoke Permissions

1. Open Edge Canary **Extensions** menu (or **Settings → Developer options / Extensions**), locate **TrustLens · Android experiment**, and tap **Remove / Uninstall**.
2. **Never** stops TrustLens scans on that host. It does not revoke a browser permission. Use browser site-access controls if available, or disable or remove this extension. Do not clear all browser data.

---

## 5. Verification Results (Desktop Chrome Touch Emulation)

- **Unit & integration suite (`node --test tests/*.test.js`):** **215 passed, 0 failed** (includes `tests/android-extension.test.js` and `tests/crx.test.js`).
- **Frozen English policy regression (`node tests/eval.js fixtures/labelled-final.json`):** `30 examples, micro P=1.00, R=0.63, F1=0.77` (unchanged).
- **Desktop extension E2E (`node tests/e2e.js`):** Passed.
- **Android touch-emulation E2E (`node tests/android-extension-e2e.js` on Chrome `159.0.8154.108`):**
  - Viewports tested: `320px`, `360px`, `390px`, `412px`, `768px` (dark and light color schemes, `isMobile: true`, `hasTouch: true`).
  - In the Phase 5 run, the page clock at warning-host discovery was 75–213 ms and at state retrieval was 80–222 ms. These single desktop observations include automation overhead and do not measure first paint or Android latency. The card was 248–320 CSS pixels tall. Dismiss met the 44-pixel target. No tested control overlap was observed.

  - Offline fictional state matrix (15 cases covering preselected extras, basket sneaking, extra fees, auto-debit, confirmshaming, cancellation obstruction, data sharing, permission requests, hidden opt-out, fake timer, and 5 benign controls): `missed: 0, alarms: 0, visible: 10`.
  - Verified SPA navigation, dynamic DOM updates, modal `<dialog>` suppression, scroll-to-bottom fee detection, `hi`/`kn`/`en` switching, and no unexpected requests to the loopback fixture server. This test does not monitor every browser process.

![Desktop Chrome at 390 CSS pixels showing a preselected insurance option with the Pay button clear](../research/screens/android-extension-emulation.png)

Desktop Chrome touch emulation of a fictional checkout. CPU, memory, TalkBack and physical Android performance remain unmeasured.

---

## 6. Physical Android Edge Canary testing

**1.3.0 follow-up, 22 December 2026.** After replacing 1.0.0, a fresh fictional checkout reported the running manifest as 1.3.0 in Edge Canary 162.0.4477.0 on the Samsung SM-M356B. At 384 CSS pixels wide, the ₹49 preselection warning ended at y=510.08 and Pay began at y=609.19. Read aloud was visible. Audio, TalkBack and zoom still need checks. The [published prerelease](#chapter-releases) is a separately signed rebuild of the same version. Use its release checksum.

### Historical Phase 5 run

Phase 5 used a Samsung SM-M356B, Android 17, Edge Canary 162.0.4477.0, English UI and a 384 × 671 CSS pixel viewport. USB debugging connected the physical browser to a temporary loopback fixture. The 78,951-byte CRX in Downloads matched the build digest above. Installation was user-reported. The extension menu, warning and popup were independently observed. The installed bytes were not extracted for comparison.

| Check | Observed result |
| --- | --- |
| Fictional checkout | The ₹49 insurance warning appeared. Its bottom was at 460 CSS px and Pay started at 609. One automated touch triggered one practice action. |
| Dismiss and changing content | One touch removed the warning. Adding a ₹59 processing fee produced a new warning. Removing both risks cleared the card. |
| Popup and terms | The Edge menu opened TrustLens and showed the preselected option. Check linked terms returned a completed check and the registered-post cancellation warning from a temporary fictional /terms response. The static server in section 4 alone does not supply this response. |
| Page zoom | A debugging command set the physical browser page scale to 2. The card hid at the narrower visual viewport and returned at scale 1. Browser text scaling and popup access while zoomed remain unverified. |
| Speech limitation | Read aloud reported no local English voice. Audible speech was not verified. |

These are device checks, not participant results. The temporary server and debugging port mappings were stopped. The extension and test CRX were left on the phone.

### Remaining checks

Perform on a test phone using fictional checkout/lending pages only. Record device model, Android version, Edge Canary build, language, and pass/fail without recording personal data.

- [ ] Sideload `android-*.crx` in Edge Canary via Developer options; confirm installation succeeds and `incognito` tabs remain excluded.
- [x] Open `demo/mobile-checkout.html` (served locally or over test HTTPS) at portrait width (`~360dp`–`412dp`). Confirm the warning card appears without covering payment/navigation controls and dismisses on a single tap.
- [ ] Verify popup opens from Edge Canary's extension menu, displays page findings, switches between `Auto` and `Never`, and persists across tab reload and browser restart.
- [ ] Switch language to Hindi (`hi`) and Kannada (`kn`) in the popup; check for text clipping, readability, and TalkBack announcement order.
- [ ] Test at 200% browser text/zoom scale and with on-screen keyboard open; confirm the card hides when insufficient space remains and findings stay reachable in the popup.
- [ ] Measure cold page-to-warning latency on-device and confirm zero unexpected battery/process crashes during normal scrolling and SPA navigation.
- [ ] Uninstall the extension and verify all local extension storage is removed.

---

## 7. Future Compatibility

- **Microsoft Edge Stable for Android** — After Canary validation, verify extension eligibility, distribution rules and installation separately. No stable release is promised.

- **Other maintained Chromium Android browsers:** Browsers that actively maintain MV3 `content_scripts` and `chrome.storage.local` support can reuse the same `android` build target after per-browser testing. **Discontinued browsers (such as Kiwi Browser) are explicitly excluded** and must not be targeted.
- **Firefox for Android (GeckoView):** Requires a separate compatibility target (using `browser.*` promises / `browser_specific_settings.gecko.android`, adapted `manifest.json` background/scripting configuration, and AMO signing) rather than the Chromium CRX3 pipeline.

---

## 8. Societal Relevance, Known Limitations & Future Scope

- **Reducing screenshot OCR dependence:** On mobile, taking screenshots, switching apps, and running OCR introduces friction and transcription errors (especially on small rupee amounts or mixed scripts). Inspecting live mobile DOM text directly lets consumers see warnings in place before tapping "Pay" or "I Agree".
- **Intended benefit vs. measured outcomes:** All current results reflect automated unit tests and desktop Chrome touch emulation on fictional pages. Real-world comprehension, usability for first-time borrowers, and physical Android performance remain **intended benefits** until verified with consented participants and real devices.
- **Known limitations:** Full English policy detection with limited regional page cues (`hi`/`kn` UI translations await native review); no cross-origin linked policy fetching in the Android build (`host_permissions` omitted); dependence on build-specific developer options for local installation.

---

<a id="chapter-manual-checks"></a>

# Human checks before facilitation

Automated Chrome tests inspect the accessibility tree and a 320 × 360 CSS pixel viewport at device scale 2. Actual speech, browser zoom and touch remain unverified.

- With NVDA or another screen reader, activate Get Money Now. Check title, reasons, Back and Continue are announced once in logical order. Test Escape, Tab, Shift+Tab, Enter and Space. Verify visible focus returns and the next agreement warns again.
- At actual Chrome zoom 200% and 400%, scroll the warning, reach both buttons, then check the popup, paste results and web navigation for clipping. Repeat at 320px width and on a physical phone with the facilitator.
- Ask native speakers to verify Hindi and Kannada warnings and explain-back meaning. Check comprehension independently of the English facilitator.
- Use fictional data only. Record browser, zoom, language, expected and observed behaviour without identifying participants. Recheck after fixes.

## Automatic scanning and popup · Chrome checklist (pending)

Use a fresh profile and fictional pages only. Load the unpacked project root in chrome://extensions and reload existing demo tabs.

- Open ordinary news, search, blog and bank help examples. Confirm no new policy requests, badge or card. Open the popup and verify Not checked. Try Scan this page. Change Settings to Always, then Never. Restart Chrome and confirm the preference persists. Return to Automatic.
- Tab to a checkout control before a delayed preselected extra appears. Listen with NVDA. Expect a single polite warning, no automatic focus change, clear evidence and a next step. Check View details, close, Dismiss and keyboard navigation. Changing only a timer must not repeat a dismissed warning. Adding a different fee should warn again.
- Try Pay and I Agree with the card dismissed. Check that the pause dialog still interrupts each risky action, Escape restores focus, and confirming once performs exactly one action. Change risks while the dialog is open and verify stale confirmation is rejected.
- Scroll and resize a crowded checkout with sticky buttons at 200% and 400% Chrome zoom. Verify the warning avoids the controls, remains readable and can be dismissed. Check reduced motion, high contrast and visible focus in both themes. When no free space remains, verify the toolbar popup still exposes the findings.
- Review English, Hindi and Kannada for all six statuses, error recovery, long words, clipping, spoken language and the setting labels. Hindi and Kannada are pending native review.

## Mobile, keyboard and offline follow-up · pending human checks

- On a narrow display, enter a fictional clause, use Skip to content, then verify focus is on the main area and the draft remains. Open reading settings and press Escape. Check that focus returns to the control that opened it.
- Try an incomplete phrase. With TalkBack or NVDA, check that the field and its error are read clearly, and that editing clears the error. Verify the file picker describes the size and format limits.
- On a low-end phone, time a first launch, a repeat launch and a first image check separately. Record the device class, network condition and elapsed time without personal details. The startup benchmark measures initial scripts, not total data downloaded. Wait for the initial offline installation before disconnecting.
- After installation, enable airplane mode and reopen the app. Check a fictional sentence, read a lesson and try a fictional screenshot. Test a bookmarked home URL with a harmless query and the /index.html path. A fresh visit still requires connectivity unless using the standalone HTML.

## Phase 1 • Physical Android checklist — untested

Use a test phone and fictional screenshots only. Test a build made from this branch. Record version, Android and WebView versions, approximate screen width, network state, language and pass/fail. Leave unperformed checks marked pending. Keep no user screenshots or device identifiers.

- [ ] Install the PWA from a secure test origin. Wait for offline assets. Reopen in airplane mode. Separately install the test share APK. A changed test signature may prevent an upgrade. Record installation failures.
- [ ] Share fictional text and a cropped PNG from another app. Confirm the receiver opens, allows edits and does not submit automatically. Test cancellation, an oversized file and unreadable content. Android sharing defaults to English. Retry a failed image by changing Screenshot language.
- [ ] Open the APK from its launcher. Paste a fictional clause, then choose a saved image in each language. Check the keyboard and system bars do not cover actions. Take a screenshot of a fictional result inside TrustLens.
- [ ] Check the in-app warning, action and Read aloud. Switch interface languages and verify the wording stays editable. Try a missing voice, open Install offline voices, return and test installed voices and Stop offline. Confirm the spoken explanation omits the private quote.
- [ ] In each screenshot language compare a monthly charge with the source. Try ₹1,249.50 on its own line, a split symbol, local digits, blurred decimals and mixed scripts. Record exact matches, substitutions, omissions and refusals separately. Never assume the absence of an alert establishes safety.
- [ ] Before English analysis, try skipping confirmation. Check focus and the explanation. Confirm, edit the amount and verify confirmation resets. Replace the image, then clear during loading. Check for stale text. For Hindi and Kannada, confirm screenshot text before choosing the experimental check. Verify the exact quote and action. Check that a price alone does not imply automatic payment.
- [ ] With TalkBack and enlarged text, follow the reading order from file picker to status, text, confirmation and result. Check rotation, touch targets, contrast, focus and clipping. Ask fluent readers to check the translated prompts.
- [ ] Time cold launch to usable picker, selection to editable text and start to an explained choice separately. Record elapsed seconds, retries, errors and assistance. Include failed attempts. The 30-second decision goal is unverified.

| Build and device class | Check | Network and language | Seconds | Observed result or error | Status |
|---|---|---|---|---|---|
| | | | | | Pending |

## Phase 4 • Pending human inclusion review

- [ ] Two fluent readers independently explain each [draft example](../research/README.md#chapter-phase-4) and propose benign lookalikes. Record unclear words, incorrect suggestions, omissions and corrections. Do not use the development probes as independent accuracy evidence.
- [ ] Check keyboard order from the skip link through language, reading tools, navigation, text and results. Confirm focus is visible throughout at 200% and 400% zoom. Repeat with high contrast and a virtual keyboard.
- [ ] With NVDA and TalkBack, review announced language, confirmation errors, field labels, evidence and actions. Compare local speech with no voice installed and with each language installed offline. Verify the app's read-aloud feature never speaks the original quote.
- [ ] In airplane mode on a physical phone, compare an edited screenshot and a pasted sentence in each language. Record the device class, browser, branch revision, pass or failure and any assistance. Do not store private wording.

---

<a id="chapter-phase-1-integration"></a>

# Phase 1 integration review

This branch combines the Android MV3 work at e97cacb with the locked OCR files at ce8701f and selected source changes from the supplied archive (SHA-256 e9f34ebdd0907b43f4b189574c5cff5e1320ec786f60ebb66c34e3d80cb3d793). The existing public downloads are earlier builds. Do not use them to demonstrate this branch.

## What to try

1. Open the [offline checker](../research/TrustLens-offline.html) locally. Choose Check text or image. Try the cookie notice, choose a section and inspect the original words. No cookie state is read or changed.
2. Try a fictional subscription with a separate refund paragraph. Change review section and language. Choose a local voice, start reading, pause, adjust speed, resume and stop. Highlighting may be estimated without engine boundary events. Missing voices need local installation. Hindi and Kannada wording awaits native review.
3. Try a mixed screenshot. Inspect uncertain regions, edit the draft and confirm it before checking. The [OCR evaluation](../research/README.md#chapter-ocr-evaluation) describes prior measurements on the locked reader. Amounts still need manual verification.
4. Run `node tools/extension-build.js desktop` or `node tools/extension-build.js android`. Load the printed directory in a separate desktop Chrome test profile. Try [the fictional checkout](../../demo/mobile-checkout.html) through HTTP, then open Read aloud or View details. Multiple findings can be filtered by source and topic. Desktop keeps its original action confirmation. Android is advisory and omits linked fetching. The [Canary guide](#chapter-android-extension) covers device checks. The earlier CRX does not contain this reader.
5. Build a separate test APK with `./android/build.ps1 -OutputApk "$PWD/data/TrustLens-phase1.apk"` in PowerShell after creating data if needed. The script uses a disposable signing key. Test in an isolated profile or emulator. An installed package signed with another key cannot be updated in place. Keep the current installation until its owner approves replacement.

## Evidence boundaries

- The repository's native bridge, screenshot access, file limits, keyboard insets and local-only speech checks remain. Word progress, selected-text sharing, a launcher icon, system Back and user-invoked printing were adapted to this bridge. Select a local destination for fictional print tests. The supplied APK, alternate bridge, screenshot restriction and debug installer were not imported.
- The extension retains the original consent guard on desktop and the stricter Android site rules. No tracking-query rewrite, additional host grant or automatic mobile link request was added. Only the reviewed public shop description fields are taken from linked HTML. Private page quotes are excluded from warning narration.
- Run `npm.cmd test` and `npm.cmd run eval`. Compare with `node tests/eval.js fixtures/labelled-final.json --claude --verbose`. The default matches 12 of 19 labels with zero false positives. The supplied candidate matches 19 with zero false positives on the same 30 previously inspected examples. The two scores answer a regression question only. The candidate and its separate plain-language cases stay in tests until new provider-separated, independently labelled data are available. The historical paper, classifier hash and evidence assertions were retained.
- Set CHROME to the installed executable and run each tests/*e2e.js with Node. Chrome emulation cannot establish Android installation, speech quality, TalkBack usability, hardware performance or learning outcomes. Use fictional examples only. The local APK and extension builds have not been released.

## Integration verification

205 Node tests passed with zero skips. Eleven Chrome suites passed across the run and targeted reruns. Inclusion initially failed on voice-picker overflow and passed after wrapping. Both extension targets passed again after the final review control changes. Five mobile widths ran in desktop Chrome. Ten scripted risks displayed, five controls stayed quiet. The test records warning-host discovery at 184–386 ms and state retrieval at 201–396 ms during concurrent tests. These ranges are desktop observations only. Real Tesseract ran on the standalone and cached web apps. Native speech in the browser suite used mocks.

The separately generated local test APK passed Android SDK v2 and v3 signature verification. The manifest declared no permissions. The embedded HTML and receiver matched their source files byte for byte. No device was connected. Physical speech, printing, Back, text selection, Edge Canary, TalkBack and pronunciation remain unverified. No production deployment, release or merge is included.

---

<a id="chapter-policy-regression"></a>

# Policy regression only

30 examples. 12 of 19 expected labels found, 0 false alarms. This set informed tuning and cannot estimate field performance.

| Category | Correct | False alarms | Missed |
|---|---:|---:|---:|
| contact_access | 2 | 0 | 0 |
| harassment_recovery | 1 | 0 | 0 |
| data_sale | 0 | 0 | 1 |
| auto_debit | 2 | 0 | 0 |
| high_cost | 1 | 0 | 0 |
| non_refundable | 1 | 0 | 1 |
| data_sharing | 1 | 0 | 1 |
| sensitive_data | 0 | 0 | 1 |
| perpetual_license | 1 | 0 | 0 |
| unilateral_changes | 0 | 0 | 1 |
| cancellation_obstruction | 1 | 0 | 0 |
| arbitration_waiver | 1 | 0 | 0 |
| tracking_retention | 1 | 0 | 0 |
| liability_waiver | 0 | 0 | 1 |
| consent_override | 0 | 0 | 1 |

## New sample collection

Use public provider terms only. Save source URL, retrieval date and effective date where available. Exclude personal details and private links. Pair each risk with benign wording on the same topic. Assign each provider group to one split before tuning. Keep near-duplicate templates together. Give two human labellers separate blank copies of the label columns. Use engine category IDs or [] for benign. Reconcile disagreements and record why. Keep the test providers hidden until rules are frozen. Export adjudicated rows as {"t":"clause","l":["category"]} in a JSON array per split for tests/eval.js. Report per-category counts and benign false alarms separately.

---

<a id="chapter-privacy-and-ethics"></a>

# Self-guided practice, privacy and corrections
Practice answers are discarded when the activity closes. Print summaries omit the input and quoted excerpts. Use fictional pages and an isolated browser profile. Local analysis can request linked policy pages without cookies. The pilot disables report uploads and dispute intake. Never collect browsing histories, real account details, phone numbers or financial documents.

Outside the pilot, the reporting API accepts a hostname, pattern counts, categories, interface score, optional completed policy score and version. A hostname may identify sensitive activity. Rate limiting cannot establish unique people. Three submissions may be from one person. Publication requires a maintainer to review the current batch and record a public reason and date. Do not include personal details. New submissions suspend publication pending another review.

Configure CORRECTION_CONTACT and CORRECTION_RESPONSE_TIME before enabling publication. The project inbox is pending. We aim to acknowledge correction requests within 3 working days and resolve them within 14 calendar days. If we need longer, we will tell the requester why. Maintainers can resolve disputes and remove records via authenticated admin routes. Findings are fallible automated signals.

---

<a id="chapter-public-pages"></a>

# Ten public terms pages checked on 2026-12-22

Open a link with TrustLens enabled. If no scan starts, open the extension and select **Scan this page**. Check the policy status and compare any matched words with the original clause. No login, purchase or account details are needed.

| Public page | Scan observed | Page words processed |
|---|---|---:|
| [Google](https://policies.google.com/terms?hl=en) | Manual | 4,146 |
| [Microsoft](https://www.microsoft.com/en-us/servicesagreement) | Manual | 17,709 |
| [Apple Media Services](https://www.apple.com/legal/internet-services/itunes/us/terms.html) | Manual | 8,654 |
| [Shopify](https://www.shopify.com/legal/terms) | Automatic | 12,027 |
| [Dropbox](https://www.dropbox.com/terms) | Manual | 4,156 |
| [Spotify](https://www.spotify.com/us/legal/end-user-agreement/) | Automatic | 8,802 |
| [Grammarly](https://www.grammarly.com/terms) | Automatic | 9,138 |
| [Mozilla](https://www.mozilla.org/en-US/about/legal/terms/mozilla/) | Automatic | 1,675 |
| [DigitalOcean](https://www.digitalocean.com/legal/terms-of-service-agreement) | Manual | 9,296 |
| [Cloudflare](https://www.cloudflare.com/terms/) | Automatic | 6,341 |

All ten selected pages completed a current-page policy scan using the Android extension build in desktop Chrome. The test checked for an active scan 2.2 seconds after DOMContentLoaded and requested a manual scan otherwise. A later automatic scan is possible. Word counts are engine diagnostics.

This is a selected compatibility sample. It excludes unsuccessful attempts such as Notion (unchecked). It does not establish accuracy, site safety, future compatibility or physical Edge support. Different regions, consent screens and updates can change results. Linked documents, logged-in screens and checkout flows were outside this test. Use fictional pages for demonstrations.

---

<a id="chapter-releases"></a>

# TrustLens 1.3 release record

[Live checker](https://trustlens-taupe.vercel.app/#check) · [Original build at 82c41b9](https://github.com/sonika13-droid/TrustLens/tree/82c41b9) · [APK and ZIPs](https://github.com/sonika13-droid/TrustLens/releases/tag/v1.3.0) · [Experimental Android extension](https://github.com/sonika13-droid/TrustLens/releases/tag/android-extension-v1.3.0-alpha.1)

The refreshed downloads include the OCR crop controls and updated Review II guidance. See the release notes for the exact revision. The original Git tag is unchanged. The 22 December 2026 release includes a blue interface, directional page transitions, reduced-motion support and a fix for horizontal scrolling at 320 pixels. Vercel reported success. The production app.js, styles.css and sw.js matched the local files.

## Choose a download

| File | Contents |
|---|---|
| TrustLens-Review-II.zip | Source, tests, checkout examples and documentation |
| TrustLens-Documents.zip | Study kit, evidence and college material |
| TrustLens-Community.zip | Offline app, practice pages and self-guided materials |
| TrustLens-share.apk | Android 1.3 test app for shared photos and text |
| TrustLens-Android-1.3.1.crx | Experimental 1.3.1 Edge Canary extension for visible pages |

Use the community package for demonstrations. Keep completed forms and personal data out of GitHub. The APK has a new test key. Replacing an older installation may clear local app data. The extension requires website access and provides advisory warnings only. [Installation and limitations](#chapter-android-extension).

## Evidence and limits

- 242 unit tests passed. Frozen policy precision was 1.00, recall 0.63 and F1 0.77 on 30 examples. These figures do not measure OCR accuracy.
- The compact APK was installed and verified on a Samsung SM-M356B. All five selected images triggered expected warnings with unedited drafts. The initial build missed the JustFab price. The [decimal retest](../research/README.md#shopping-decimal-retest) recovered $29.95 and kept the conflict visible for review. See [phone evidence](../research/README.md#chapter-android-shopping-checks).
- The experimental extension shows advisory warnings. On Android, check the version after installation. Edge can keep the old build active. Do not remove a prior installation unless you accept losing its local settings.
- [Ten selected public pages](#chapter-public-pages) completed desktop checks using the Android extension build. Five required manual scans at the observation point. No guarantee applies to a whole website.
- Native language review, TalkBack, audible speech, zoom and independent human evaluation remain open. No societal outcome has been measured.

## Verify downloads

Run `Get-FileHash -Algorithm SHA256 .\TrustLens-share.apk` in PowerShell, substituting the downloaded filename. Compare the result with the matching filename in the [ZIP and APK checksums](https://github.com/sonika13-droid/TrustLens/releases/download/v1.3.0/SHA256SUMS.txt) or [experimental CRX checksums](https://github.com/sonika13-droid/TrustLens/releases/download/android-extension-v1.3.0-alpha.1/SHA256SUMS.txt).

---

<a id="chapter-sdg"></a>

# Intended contributions to sustainable development

TrustLens offers self-guided consumer education. The [UN targets](https://sdgs.un.org/2030agenda) are broader than these exercises. The evidence below describes implementation. There are no participant outcomes or demonstrated changes in SDG indicators.

| Target | Feature | Evidence available | How an optional pilot would measure it | Status |
|---|---|---|---|---|
| 12.8 Consumer awareness for responsible consumption | Practise spotting unwanted extras and recurring costs, including a missed warning | Fictional scenarios, financial simulator and printable checklist | Compare unaided scores before and after practice. Award one point per correct action with explanation. Track false alarms on the harmless choice separately. | Primary intended contribution, untested |
| 4.4 Practical digital skills | Self-guided exercise on inspecting defaults, finding renewal terms and cancelling | Interactive checkout and practice materials | Count independent completion of each step on a fresh fictional checkout before and after practice. Report each count over attempts and a 0–3 skills score separately from awareness. | Proposed, untested |
| 10.2 Inclusion | English, Hindi and Kannada explanations, local speech, phone and assisted routes | Voice-list tests and responsive interface. Full English checks plus [limited Hindi, Kannada and Hinglish cues](../research/README.md#chapter-phase-2-regional). Hindi and Kannada pending native review. | For each route, tally attempts, independent completions, assisted completions and unavailable voices. Ask whether instructions were understandable, with an option to skip. | Goal to test, device and accessibility checks pending |
| 1.4 Access to financial services | Read a fictional loan fee table and compare repayment costs | Local PDF fee-table test and simulator | Ask learners to identify one charge before choosing whether to proceed. This cannot establish improved access to credit. | Aim only, informed borrowing |
| 16.10 Public access to information | Plain-language terms and original matched words | Popup explanations and editable local text review | Ask learners to locate a renewal clause and explain its consequence. This covers a narrow reading skill. | Aim only, clearer terms |

## Optional pilot

After guide approval, follow the [self-guided study](../research/study/README.md#chapter-protocol). Alternate AB and BA orders for 10–15 consenting adults. Score each round out of six and report harmless-choice errors and incomplete attempts separately.

Use anonymous paper sheets for paired scores and a separate aggregate tally by route. Record no names, demographics, disabilities, preferred languages linked to individuals, device identifiers, browsing history, account details, screenshots or financial records. Use fictional tasks. Permit skipping or withdrawal. Combine small groups before sharing. Route counts cannot establish population inclusion.

Community reporting is disabled. The self-guided technical study can report implementation and limitations without running this pilot.

## Additional targets considered

Keep 12.8 primary. The [UN target wording](https://sdgs.un.org/2030agenda) determines what evidence would support a wider contribution. None of these six targets has a measured outcome here.

| Target | Connection and decision | What could be measured |
| --- | --- | --- |
| 16.3 Equal access to justice | Possible secondary contribution. The popup helps draft a complaint locally. | With fictional facts, count accurate drafts that identify the charge and requested correction without private details. Do not submit them. This measures drafting skill only. |
| 5.b Technology for women's empowerment | Future co-design opportunity with a willing women's group. | Invite voluntary feedback on shared-phone privacy and independently completing a fictional task. Avoid demographic profiles and assumptions about vulnerability. |
| 8.10 Financial institution capacity | Context only. Comparing loan costs teaches a borrower skill. | Measure fee comprehension under 1.4. Institutional capacity would require separate evidence from a provider. |
| 9.c ICT and affordable internet access in least developed countries | Offline use reduces dependence on connectivity after setup. Exclude from current targets. | Test disconnected task completion under 10.2. This cannot establish internet affordability or coverage. |
| 16.6 Effective, accountable institutions | A complaint draft gives no evidence of institutional response. | A future partner would need to document aggregate handling and resolution separately. |
| 12.6 Corporate sustainability practices and reporting | Exclude. The disabled registry cannot demonstrate corporate sustainability reporting. | Reconsider only with documented changes to corporate practices and reporting. |

## Self-guided review

Demonstrate a preselected extra, a harmless choice and a missed warning on fictional screens. Show how to verify each manually using the [consumer and technical threat model](#chapter-threat-model). Record software behaviour separately from any future learner results. A presenter completing the exercise provides no evidence of participant learning.

---

<a id="chapter-simulators"></a>

# TrustLens · Two activities to try on your own

Open [the offline file](../research/TrustLens-offline.html) in a browser. Choose **Money** or **Spot tricks** from the top menu. No account or extension is required. Once the file is on your device the activities work without internet. The language menu offers English, Hindi and Kannada. Hindi and Kannada are drafts awaiting native review. Changing language restarts the current activity.

## Money · What reaches your account?

Before touching the sliders, predict how much reaches the borrower. Then compare your answer with the breakdown.

| Fictional loan | With cover | Without cover |
|---|---:|---:|
| Offered | ₹10,000 | ₹10,000 |
| Fee withheld | ₹1,200 | ₹1,200 |
| Optional insurance withheld | ₹499 | ₹0 |
| Cash received | ₹8,301 | ₹8,800 |
| Interest for the whole term | ₹2,000 | ₹2,000 |
| Total repayment | ₹12,000 | ₹12,000 |
| Repayment minus cash received | ₹3,699 | ₹3,200 |

Remove the tick for insurance. The cash received increases by ₹499. The ₹3,699 difference includes the stated interest and fee. Only ₹499 represents the optional charge in this example. The numbers describe an invented contract with fixed total interest and charges deducted upfront. There is no annual rate, instalment schedule or prediction of real losses.

In the subscription example set the monthly charge to ₹149. Compare 12 paid months (₹1,788), three (₹447) and zero (₹0). The model assumes identical monthly payments and no other costs.

## Spot tricks · Try each decision twice

| Screen | Experiment |
|---|---|
| Bag checkout | Place the fictional order, retry and remove the cover. Compare ₹690 and ₹600. |
| Countdown | Advance by eight seconds and refresh the offer. Notice that the price stays the same and the simulated timer restarts. This is a cue to check the terms. |
| Trial | Try the free start and compare skipping it. Which action can lead to a later charge? |
| Discount | Add delivery to the advertised half-price item. The ₹590 alternative costs ₹60 less. |
| Cancellation | Stop after the first click and check the status. Finish cancellation to see a zero next payment. |
| Contacts | Compare allowing and declining. No real permission is requested. |

Use **Try this again** before moving on. The recap shows your most recent choice for each screen. No choices are submitted. Leaving the activity clears them. Print the four-question checklist to keep beside you when shopping. The printed checklist omits the session and amounts.

## For a library or community resource desk

Share just the offline HTML and [cut-out cards](../research/Decision-cards.pdf) through an approved distribution channel. No attendance list or personal records are needed. The activity demonstrates how to inspect fictional bills. Distribution and measurable changes in behaviour are separate questions. Record actual use only if it occurs.

---

<a id="chapter-threat-model"></a>

# TrustLens consumer and technical threat model

Scope includes the Phase 4 Android linked terms changes. This is a source review and a proposed checklist, not a security certification. Use fictional data throughout. A warning identifies a cue. It cannot establish intent, legality or site authenticity.

## What a learner should do

| Example | Observable cue and limit | Independent action |
| --- | --- | --- |
| Optional cover already selected | A checked box may reflect an earlier choice. | Untick unwanted cover and compare totals. |
| Fee appears at checkout | Visible fee wording can be detected. A single view cannot prove when it appeared. | Compare the advertised and payable totals. |
| Trial becomes a subscription | Renewal terms may omit the first charge date. | Find the amount, frequency, first debit and cancellation route before agreeing. |
| Countdown, scarcity or guilt wording | A timer restart is observable. Inventory and visitor counts cannot be verified. | Pause and locate the decline option. |
| Loan mentions daily rates or deductions | Rate wording alone cannot establish total borrowing cost. | Compare cash received, dated repayments and all fees. |
| Contact access or recovery calls | A clause describes possible use. TrustLens cannot observe another app's permissions or conduct. | Question the need for access and review device permissions. |
| Data sale, liability exclusions or changed terms | Paraphrases and line breaks can defeat clause rules. | Read the original section and ask for clarification. |
| Imitation checkout with no flags | No identity check. An image can hide terms from live text checks. | Open the provider independently through a known channel before paying. |

Evidence resides in src/dom-analyzer.js, src/policy-engine.js and src/regional.js. See the [comparison and language limits](../research/README.md#chapter-phase-2-regional). For each demonstration record the expected action, actual warning or silence, and any missed or unnecessary warning. Never count silence as proof of safety.

## Technical boundaries and proposed verification

| Boundary | Existing safeguard | Remaining risk and acceptance check |
| --- | --- | --- |
| Host page and advisory | src/content.js uses a closed shadow root. src/android.js considers controls when placing the card. | Pages can remove or imitate a card. At 200% zoom ensure Pay and Cancel remain reachable and check findings independently in the extension popup. |
| Untrusted quotes | Treat every quote as data across the popup, card, offline view and draft. | Verify fictional text containing angle brackets and quotes remains literal on every surface. Shadow isolation alone cannot guarantee safe rendering. |
| Linked terms | src/background.js checks origin, rejects query strings and redirects, and omits credentials and referrers. tools/extension-build.js removes Android background fetching. | Android uses an [explicit same-origin check](#chapter-android-extension) without new permissions. Both platforms reveal a request to the origin. The private-host check permits the same hostname. Verify unavailable links remain visibly unchecked and Android performs no automatic terms request. |
| Form contents | src/android.js excludes several editable and hidden areas from its text collection. | Exclusions do not cover every custom widget. Verify fictional input markers stay out of evidence, drafts and stored state on both platforms. |
| Android package | tools/pack-android.js keeps the signing key outside Git. The packer verifies the signature and pinned publisher. tests/crx.test.js covers modified bytes and an unexpected signing key. | Before distribution verify the package signature against a trusted publisher key and compare the release digest independently. Record physical Edge and TalkBack results separately. |
| Images and PDFs | web/ocr.js sets decode and recognition timers. src/background.js limits download size to 3 MiB and sets a fetch timeout. | These limits do not bound peak memory. Check cancellation, unreadable files and recovery on a low-memory phone. Compare decimals and currencies against the original before analysis. |
| Optional server | server/server.js defaults reporting off and escapes selected spreadsheet prefixes in csvCell. | Keep reporting off. Before enabling, verify privacy filtering, spreadsheet handling, admin access and human review. Repeated reports establish neither unique people nor wrongdoing. |

No new device tests, participant outcomes or independent security audit are claimed here.
