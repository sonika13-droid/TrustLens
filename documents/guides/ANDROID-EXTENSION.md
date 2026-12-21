# TrustLens — Android Chromium Extension (Experimental)

This guide documents the experimental Android Manifest V3 build of **TrustLens**, initially targeting **Microsoft Edge Canary for Android**. It reuses the desktop detection engines and multilingual UI while adapting manifest permissions, packaging, and warning placement for mobile screens.

> **Status:** Verified in desktop Chrome touch emulation (`320px`–`768px`) and automated unit/CRX tests. **Physical Android device testing on Microsoft Edge Canary is pending** and has not yet been executed on hardware.

---

## 1. Architecture & Shared Codebase

Instead of maintaining a separate browser or duplicating the detection engines, [tools/extension-build.js](../../tools/extension-build.js) generates isolated `desktop` and `android` extension directories from the same source files under `data/extensions/` (gitignored):

- **Shared without modification:**
  - `src/policy-engine.js` — local weighted-feature policy clause scorer
  - `src/i18n.js` — English, Hindi (`hi`), and Kannada (`kn`) translations (Hindi/Kannada pending native review)
- **Shared with Android-aware adaptation:**
  - `src/dom-analyzer.js` — dark-pattern DOM heuristics (`prechecked`, `urgency`, `scarcity`, `countdown`, `fake_timer`, `confirmshaming`, `hidden_optout`, `lopsided_choice`, `bundled_consent`, `fine_print`, `auto_debit`, `trial_trap`, `permission_request`)
  - `src/content.js` — closed Shadow DOM warning card, SPA/DOM mutation observer, per-site mode (`auto` / `never`), manual rescan
  - `popup/popup.html`, `popup/popup.css`, `popup/popup.js` — mobile viewport (`width=device-width,initial-scale=1`), ≥44px touch targets, page-only controls
- **Android-only adapter (`src/android.js`):**
  - Detects explicit positive-amount `extra_fee` (e.g., processing/convenience/platform/handling fees) and `basket_extra` ("automatically added to your basket/cart/order") on visible non-editable nodes while ignoring zero fees, negated wording, and separate order totals.
  - Excludes `[contenteditable]`, `textarea`, `[role=textbox]`, `[hidden]`, `[inert]`, and `[aria-hidden=true]` from evidence.
  - Implements `place(card, details)` using `window.visualViewport` and bounding boxes of interactive controls (`nav`, `header`, `footer`, `button`, `input`, `a[href]`, `select`, `textarea`, `iframe`, `video`, etc.) so the warning card only appears in an unobstructed band (≥180px height, `width >= 240`, `height >= 280`, no open `<dialog>` modal).

---

## 2. Desktop vs. Android Compatibility Matrix

| API / Capability | Desktop Chrome / Edge | Edge Canary (Android) | Android Build (`tools/extension-build.js`) |
|---|---|---|---|
| **Manifest Version** | MV3 | MV3 (experimental flags + Developer options) | `manifest_version: 3` |
| **Content Scripts (`document_idle`, `all_frames: false`)** | Supported | Supported | Enabled (`http://*/*`, `https://*/*`) |
| **Action Popup (`popup/popup.html`)** | Supported | Supported | Enabled with mobile viewport & ≥44px targets |
| **`chrome.storage.local`** | Supported | Supported | Enabled (`permissions: ["storage"]`) |
| **`chrome.runtime` / `chrome.tabs` messaging** | Supported | Supported | Enabled (`tl:getState`, `tl:rescan`) |
| **Background Service Worker** | Supported | Constrained by Android OS lifecycle | **Omitted** (`delete manifest.background`) |
| **`host_permissions` (linked policy fetch)** | Supported | Restricted / unnecessary offline-first | **Omitted** (analyzes current visible page only) |
| **`chrome.offscreen` (PDF reader)** | Supported | Unsupported / unreliable on mobile | **Omitted** (`src/pdf/` excluded) |
| **`incognito`** | Spanning | Mobile private-tab isolation | Set to `"not_allowed"` |
| **`chrome.commands`** | Supported | Unsupported on touch UI | Not used |

---

## 3. Mobile Detection Methodology & Privacy Guarantees

- **On-device only:** All DOM and clause analysis runs locally in the content script; no browsing history, URLs, form inputs, or page contents are transmitted.
- **Advisory, never blocking:** Warnings never intercept payment clicks, disable checkout buttons, or prevent dismissal. When insufficient screen space is available (e.g., narrow viewports with open modals or crowded sticky bars), the in-page card stays hidden and findings remain accessible via the toolbar popup.
- **No false certainty:** Absence of warnings never implies a site is safe; TrustLens highlights matched evidence, plain-language consequences, and a single next step.
- **Per-site control & private browsing:** Users can set a site to `Auto` or `Never` in the popup. Manual scans respect `Never` and storage failures (`fail closed`). Community reporting remains disabled.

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

### Install on Microsoft Edge Canary (Android)

1. Install **Microsoft Edge Canary** on the Android test device.
2. Open `edge://flags`, search for Android extension flags (e.g., **Android extensions v3**), set to **Enabled**, and restart Edge Canary.
3. Open **Settings → About Microsoft Edge**, tap the **Build number** 5–7 times until **Developer options** unlocks.
4. Copy the generated `android-*.crx` file to the device's Downloads folder.
5. Open **Settings → Developer options → Extension install by crx** and select the `.crx` file.
6. *(Optional debugging)* Connect via USB with ADB debugging enabled and inspect from desktop Edge at `edge://inspect`.

### Uninstall & Revoke Permissions

1. Open Edge Canary **Extensions** menu (or **Settings → Developer options / Extensions**), locate **TrustLens · Android experiment**, and tap **Remove / Uninstall**.
2. To revoke site access without uninstalling, open the TrustLens popup on any site and switch the site mode to **Never** (or clear browser site/extension data in Android **Settings → Apps → Edge Canary → Storage**).

---

## 5. Verification Results (Desktop Chrome Touch Emulation)

- **Unit & integration suite (`node --test tests/*.test.js`):** **163 passed, 0 failed, 0 skipped** (includes `tests/android-extension.test.js` and `tests/crx.test.js`).
- **Frozen English policy regression (`node tests/eval.js fixtures/labelled-final.json`):** `30 examples, micro P=1.00, R=0.63, F1=0.77` (unchanged).
- **Desktop extension E2E (`node tests/e2e.js`):** Passed.
- **Android touch-emulation E2E (`node tests/android-extension-e2e.js` on Chrome `159.0.8154.108`):**
  - Viewports tested: `320px`, `360px`, `390px`, `412px`, `768px` (dark and light color schemes, `isMobile: true`, `hasTouch: true`).
  - Measured completion timings on `demo/mobile-checkout.html`: `46 ms – 116 ms` across the five viewports; warning card height `204 px – 226 px`; dismiss button target `≥ 44 px`; zero overlap with interactive controls.
  - Offline fictional state matrix (15 cases covering preselected extras, basket sneaking, extra fees, auto-debit, confirmshaming, cancellation obstruction, data sharing, permission requests, hidden opt-out, fake timer, and 5 benign controls): `missed: 0, alarms: 0, visible: 10`.
  - Verified SPA navigation, dynamic DOM updates, modal `<dialog>` suppression, scroll-to-bottom fee detection, `hi`/`kn`/`en` switching, and zero network requests beyond `/` and `/favicon.ico`.

---

## 6. Physical Android Edge Canary Testing Checklist (Pending)

Perform on a test phone using fictional checkout/lending pages only. Record device model, Android version, Edge Canary build, language, and pass/fail without recording personal data.

- [ ] Sideload `android-*.crx` in Edge Canary via Developer options; confirm installation succeeds and `incognito` tabs remain excluded.
- [ ] Open `demo/mobile-checkout.html` (served locally or over test HTTPS) at portrait width (`~360dp`–`412dp`). Confirm the warning card appears without covering payment/navigation controls and dismisses on a single tap.
- [ ] Verify popup opens from Edge Canary's extension menu, displays page findings, switches between `Auto` and `Never`, and persists across tab reload and browser restart.
- [ ] Switch language to Hindi (`hi`) and Kannada (`kn`) in the popup; check for text clipping, readability, and TalkBack announcement order.
- [ ] Test at 200% browser text/zoom scale and with on-screen keyboard open; confirm the card hides when insufficient space remains and findings stay reachable in the popup.
- [ ] Measure cold page-to-warning latency on-device and confirm zero unexpected battery/process crashes during normal scrolling and SPA navigation.
- [ ] Uninstall the extension and verify all local extension storage is removed.

---

## 7. Future Compatibility

- **Microsoft Edge Stable for Android:** Once Microsoft promotes MV3 extension support from Canary/Dev flags to Stable with public store distribution, the `android` build target can be submitted without changing the core detection architecture.
- **Other maintained Chromium Android browsers:** Browsers that actively maintain MV3 `content_scripts` and `chrome.storage.local` support can reuse the same `android` build target after per-browser testing. **Discontinued browsers (such as Kiwi Browser) are explicitly excluded** and must not be targeted.
- **Firefox for Android (GeckoView):** Requires a separate compatibility target (using `browser.*` promises / `browser_specific_settings.gecko.android`, adapted `manifest.json` background/scripting configuration, and AMO signing) rather than the Chromium CRX3 pipeline.

---

## 8. Societal Relevance, Known Limitations & Future Scope

- **Reducing screenshot OCR dependence:** On mobile, taking screenshots, switching apps, and running OCR introduces friction and transcription errors (especially on small rupee amounts or mixed scripts). Inspecting live mobile DOM text directly lets consumers see warnings in place before tapping "Pay" or "I Agree".
- **Intended benefit vs. measured outcomes:** All current results reflect automated unit tests and desktop Chrome touch emulation on fictional pages. Real-world comprehension, usability for first-time borrowers, and physical Android performance remain **intended benefits** until verified with consented participants and real devices.
- **Known limitations:** English-only detection rules (`hi`/`kn` UI translations await native review); no cross-origin linked policy fetching in the Android build (`host_permissions` omitted); reliance on experimental Edge Canary flags for sideloading.
